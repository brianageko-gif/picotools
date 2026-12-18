"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { Download, Printer, QrCode, ShieldCheck, Copy, Check } from "lucide-react";

/**
 * Compact, self-contained client-side QR Code matrix generator (Versions 1-6, Byte mode, Error Correction L).
 * Produces standard QR finder patterns, timing patterns, dark module, format info, and Reed-Solomon ECC.
 */
function buildQrMatrix(rawText) {
  const text = rawText || "https://pickotools.com";
  const bytes = new TextEncoder().encode(text);

  // Version capacities for Byte mode, ECC Level L (data codewords)
  const CAPACITIES = [
    { version: 1, size: 21, dataBytes: 17, ecBytes: 7 },
    { version: 2, size: 25, dataBytes: 32, ecBytes: 10 },
    { version: 3, size: 29, dataBytes: 53, ecBytes: 15 },
    { version: 4, size: 33, dataBytes: 78, ecBytes: 20 },
    { version: 5, size: 37, dataBytes: 106, ecBytes: 26 },
    { version: 6, size: 41, dataBytes: 134, ecBytes: 18 }, // 2 blocks of 67 data, 18 ec each for v6-L
  ];

  // For simplicity & rock-solid reliability on short/medium business payloads, support up to v5 single-block cleanly
  let spec = CAPACITIES.find((c) => c.version <= 5 && bytes.length <= c.dataBytes - 3);
  let payloadBytes = bytes;
  if (!spec) {
    spec = CAPACITIES[4]; // v5
    payloadBytes = bytes.slice(0, spec.dataBytes - 3);
  }

  // Build bit stream: Mode (0100 = 4 bits) + CharCount (8 bits for v1-9) + data + terminator + padding
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4);
  pushBits(payloadBytes.length, 8);
  for (const b of payloadBytes) {
    pushBits(b, 8);
  }

  const maxDataBits = spec.dataBytes * 8;
  const termLen = Math.min(4, maxDataBits - bits.length);
  if (termLen > 0) pushBits(0, termLen);
  while (bits.length % 8 !== 0) bits.push(0);

  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (bits.length < maxDataBits) {
    pushBits(padBytes[padIdx % 2], 8);
    padIdx++;
  }

  const dataCodewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j++) {
      byte = (byte << 1) | bits[i + j];
    }
    dataCodewords.push(byte);
  }

  // GF(256) arithmetic with primitive polynomial 0x11d
  const exp = new Array(512);
  const log = new Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    exp[i] = x;
    log[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) {
    exp[i] = exp[i - 255];
  }

  const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : exp[(log[a] + log[b]) % 255]);

  // Generator polynomial of degree ecBytes
  let gen = [1];
  for (let i = 0; i < spec.ecBytes; i++) {
    const nextGen = new Array(gen.length + 1).fill(0);
    for (let j = 0; j < gen.length; j++) {
      nextGen[j] ^= gen[j];
      nextGen[j + 1] ^= gfMul(gen[j], exp[i]);
    }
    gen = nextGen;
  }

  // Reed-Solomon remainder
  const msg = [...dataCodewords, ...new Array(spec.ecBytes).fill(0)];
  for (let i = 0; i < dataCodewords.length; i++) {
    const factor = msg[i];
    if (factor !== 0) {
      for (let j = 1; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], factor);
      }
    }
  }
  const ecCodewords = msg.slice(dataCodewords.length);
  const fullCodewords = [...dataCodewords, ...ecCodewords];

  // Matrix setup
  const n = spec.size;
  const grid = Array.from({ length: n }, () => Array(n).fill(null));
  const reserved = Array.from({ length: n }, () => Array(n).fill(false));

  const placeFinder = (r0, c0) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= n || cc < 0 || cc >= n) continue;
        const inBorder = r === -1 || r === 7 || c === -1 || c === 7;
        const inOuter = r === 0 || r === 6 || c === 0 || c === 6;
        const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        grid[rr][cc] = !inBorder && (inOuter || inInner);
        reserved[rr][cc] = true;
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Alignment pattern for version >= 2 (center at 18 for v2-v5)
  if (spec.version >= 2) {
    const alignCenter = spec.version === 2 ? 18 : spec.version === 3 ? 22 : spec.version === 4 ? 26 : 30;
    for (let r = -2; r <= 2; r++) {
      for (let c = -2; c <= 2; c++) {
        const rr = alignCenter + r;
        const cc = alignCenter + c;
        if (reserved[rr]?.[cc]) continue;
        const isDark = Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
        grid[rr][cc] = isDark;
        reserved[rr][cc] = true;
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    if (!reserved[6][i]) {
      grid[6][i] = i % 2 === 0;
      reserved[6][i] = true;
    }
    if (!reserved[i][6]) {
      grid[i][6] = i % 2 === 0;
      reserved[i][6] = true;
    }
  }

  // Dark module
  grid[n - 8][8] = true;
  reserved[n - 8][8] = true;

  // Reserve format info cells (ECC L = 01, mask 0 = 000 -> format bits 111011111000100)
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][n - 1 - i] = true;
    reserved[n - 1 - i][8] = true;
  }

  // Data placement zigzag (mask 0: (r + c) % 2 === 0)
  const allBits = [];
  for (const cw of fullCodewords) {
    for (let b = 7; b >= 0; b--) {
      allBits.push((cw >> b) & 1);
    }
  }

  let bitPtr = 0;
  let dirUp = true;
  for (let col = n - 1; col > 0; col -= 2) {
    if (col === 6) col = 5; // skip timing col
    for (let step = 0; step < n; step++) {
      const r = dirUp ? n - 1 - step : step;
      for (let dCol = 0; dCol <= 1; dCol++) {
        const c = col - dCol;
        if (reserved[r][c]) continue;
        const rawBit = bitPtr < allBits.length ? allBits[bitPtr++] : 0;
        const masked = ((r + c) % 2 === 0) ? (rawBit ^ 1) : rawBit;
        grid[r][c] = masked === 1;
      }
    }
    dirUp = !dirUp;
  }

  // Write format bits for ECC Level L (01) and Mask 0 (000) -> 0x77c0 shifted left 10 = 111011111000100
  const fmtBits = [1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 0, 0];
  const topLeftCoords = [
    [0, 8], [1, 8], [2, 8], [3, 8], [4, 8], [5, 8], [7, 8], [8, 8],
    [8, 7], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [8, 0],
  ];
  topLeftCoords.forEach(([r, c], idx) => {
    grid[r][c] = fmtBits[idx] === 1;
  });
  for (let i = 0; i < 7; i++) {
    grid[n - 1 - i][8] = fmtBits[i] === 1;
  }
  for (let i = 0; i < 8; i++) {
    grid[8][n - 8 + i] = fmtBits[7 + i] === 1;
  }

  return grid;
}

const MODES = [
  { id: "link", label: "Website / Link" },
  { id: "whatsapp", label: "WhatsApp Chat" },
  { id: "payment", label: "Payment Details" },
];

const COLORS = [
  { name: "Jet Black", value: "#0F172A" },
  { name: "Royal Purple", value: "#6B21A8" },
  { name: "M-Pesa Green", value: "#008A43" },
  { name: "Deep Navy", value: "#1E3A8A" },
  { name: "Crimson", value: "#B91C1C" },
];

export default function QrCodeMaker() {
  const [mode, setMode] = useState("whatsapp");
  const [businessLabel, setBusinessLabel] = useState("SCAN TO ORDER / PAY");
  const [subLabel, setSubLabel] = useState("Pickotools Business Print Studio");
  const [urlValue, setUrlValue] = useState("https://pickotools.com/store");
  const [waPhone, setWaPhone] = useState("254712345678");
  const [waMessage, setWaMessage] = useState("Hello! I would like to place an order.");
  const [payType, setPayType] = useState("M-Pesa Till");
  const [payNumber, setPayNumber] = useState("543210");
  const [payAccount, setPayAccount] = useState("Order / Table");
  const [qrColor, setQrColor] = useState("#0F172A");
  const [copied, setCopied] = useState(false);

  const canvasRef = useRef(null);

  const encodedValue = useMemo(() => {
    if (mode === "link") {
      return urlValue.trim() || "https://pickotools.com";
    }
    if (mode === "whatsapp") {
      const cleanPhone = waPhone.replace(/[^0-9]/g, "") || "254712345678";
      const msg = encodeURIComponent(waMessage.trim() || "Hello!");
      return `https://wa.me/${cleanPhone}?text=${msg}`;
    }
    const parts = [
      payType,
      `No: ${payNumber.trim() || "123456"}`,
      payAccount.trim() ? `Acct: ${payAccount.trim()}` : "",
    ].filter(Boolean);
    return parts.join(" | ");
  }, [mode, urlValue, waPhone, waMessage, payType, payNumber, payAccount]);

  const matrix = useMemo(() => buildQrMatrix(encodedValue), [encodedValue]);

  const drawQrCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const W = 1000;
    const H = 1240;
    canvas.width = W;
    canvas.height = H;

    // Card background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Outer frame
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 10;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    // Header
    ctx.fillStyle = "#0F172A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 44px Inter, system-ui, sans-serif";
    ctx.fillText((businessLabel || "SCAN QR CODE").toUpperCase(), W / 2, 130, W - 120);

    ctx.fillStyle = "#64748B";
    ctx.font = "600 28px Inter, system-ui, sans-serif";
    ctx.fillText(subLabel || "", W / 2, 188, W - 120);

    // QR Matrix area
    const n = matrix.length;
    const quietZone = 4;
    const totalCells = n + quietZone * 2;
    const qrBoxSize = 660;
    const cellSize = Math.floor(qrBoxSize / totalCells);
    const actualQrSize = cellSize * totalCells;
    const startX = Math.floor((W - actualQrSize) / 2);
    const startY = 245;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(startX, startY, actualQrSize, actualQrSize);

    ctx.fillStyle = qrColor;
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) {
          ctx.fillRect(
            startX + (c + quietZone) * cellSize,
            startY + (r + quietZone) * cellSize,
            cellSize,
            cellSize
          );
        }
      }
    }

    // Payload summary caption
    ctx.fillStyle = "#334155";
    ctx.font = "600 24px Inter, system-ui, monospace";
    ctx.fillText(encodedValue, W / 2, startY + actualQrSize + 68, W - 120);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText("Point phone camera to scan", W / 2, H - 85);
  };

  useEffect(() => {
    drawQrCard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [matrix, encodedValue, businessLabel, subLabel, qrColor]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `qr-${mode}-pickotools.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  const handlePrint = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const win = window.open("", "_blank");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>QR Code Card</title>
          <style>
            @page { margin: 10mm; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; }
            img { max-height: 95vh; max-width: 95vw; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print();window.close();" />
        </body>
      </html>
    `);
    win.document.close();
  };

  const handleCopyPayload = async () => {
    try {
      await navigator.clipboard.writeText(encodedValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard errors in restricted contexts
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Controls */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            QR Content Type
          </label>
          <div className="grid grid-cols-3 gap-2">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  mode === m.id
                    ? "border-purple-600 bg-purple-50 text-purple-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Card Title
            </label>
            <input
              type="text"
              value={businessLabel}
              onChange={(e) => setBusinessLabel(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Subtitle / Business Name
            </label>
            <input
              type="text"
              value={subLabel}
              onChange={(e) => setSubLabel(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
            />
          </div>
        </div>

        {mode === "link" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Website / Catalog / Menu URL
            </label>
            <input
              type="url"
              value={urlValue}
              onChange={(e) => setUrlValue(e.target.value)}
              placeholder="https://example.com"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
            />
          </div>
        )}

        {mode === "whatsapp" && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                WhatsApp Number (with country code, e.g. 2547...)
              </label>
              <input
                type="text"
                value={waPhone}
                onChange={(e) => setWaPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Pre-filled Customer Message
              </label>
              <input
                type="text"
                value={waMessage}
                onChange={(e) => setWaMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {mode === "payment" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Method
              </label>
              <input
                type="text"
                value={payType}
                onChange={(e) => setPayType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Till / Paybill / Phone
              </label>
              <input
                type="text"
                value={payNumber}
                onChange={(e) => setPayNumber(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-bold text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Account (Optional)
              </label>
              <input
                type="text"
                value={payAccount}
                onChange={(e) => setPayAccount(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Encoded content readout */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              <QrCode className="h-3.5 w-3.5" />
              Encoded Payload
            </span>
            <button
              type="button"
              onClick={handleCopyPayload}
              className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs hover:bg-slate-100"
            >
              {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mt-1 break-all font-mono text-xs text-slate-800">{encodedValue}</p>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            QR Ink Color (keep dark for reliable scanning)
          </label>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.name}
                onClick={() => setQrColor(c.value)}
                style={{ backgroundColor: c.value }}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  qrColor === c.value ? "scale-110 border-purple-600" : "border-white shadow-xs"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-purple-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-800"
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            <Printer className="h-4 w-4" />
            Print Card
          </button>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
          <span>
            Generated 100% in your browser. Test-scan with your phone camera before printing counter cards.
          </span>
        </div>
      </div>

      {/* Live Preview */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-4 lg:col-span-6">
        <canvas
          ref={canvasRef}
          className="h-auto max-h-[680px] w-full rounded-xl bg-white object-contain shadow-md"
        />
        <p className="mt-3 text-xs text-slate-500">
          Printable counter card • 1000 × 1240 px high-contrast PNG
        </p>
      </div>
    </div>
  );
}
