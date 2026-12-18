"use client";

import { useState, useRef, useEffect } from "react";
import { Download, Printer, RotateCcw, ShieldCheck } from "lucide-react";

const PAYMENT_TYPES = [
  {
    id: "till",
    label: "Buy Goods Till",
    heading: "BUY GOODS TILL NUMBER",
    numberLabel: "TILL NUMBER",
    defaultNumber: "5372903",
    defaultColor: "#009A44",
    defaultFooter: "Please confirm details before entering your PIN",
  },
  {
    id: "paybill",
    label: "Paybill",
    heading: "PAYBILL BUSINESS NUMBER",
    numberLabel: "BUSINESS NUMBER",
    defaultNumber: "522522",
    defaultColor: "#009A44",
    defaultFooter: "Enter your Business Number and Account Number on M-Pesa",
  },
  {
    id: "pochi",
    label: "Pochi la Biashara",
    heading: "POCHI LA BIASHARA NUMBER",
    numberLabel: "PHONE NUMBER",
    defaultNumber: "0712345678",
    defaultColor: "#008A43",
    defaultFooter: "Send payments directly to Pochi la Biashara",
  },
  {
    id: "send",
    label: "Send Money",
    heading: "M-PESA SEND MONEY NUMBER",
    numberLabel: "PHONE NUMBER",
    defaultNumber: "0712345678",
    defaultColor: "#008A43",
    defaultFooter: "Please confirm recipient name before entering your PIN",
  },
];

const THEMES = [
  { name: "M-Pesa Green", value: "#009A44" },
  { name: "Deep Emerald", value: "#047857" },
  { name: "Royal Purple", value: "#7E22CE" },
  { name: "Midnight Blue", value: "#1E3A8A" },
  { name: "Crimson Red", value: "#B91C1C" },
  { name: "Charcoal", value: "#18181B" },
];

const SIZES = [
  { id: "a4", label: "A4 Landscape (Counter)", width: 1754, height: 1240 },
  { id: "square", label: "Square Sticker (1:1)", width: 1200, height: 1200 },
  { id: "whatsapp", label: "WhatsApp Status (9:16)", width: 1080, height: 1920 },
];

export default function PaymentPosterMaker() {
  const [paymentType, setPaymentType] = useState("till");
  const [businessName, setBusinessName] = useState("");
  const [number, setNumber] = useState("5372903");
  const [accountNumber, setAccountNumber] = useState("Your Name / Invoice");
  const [confirmName, setConfirmName] = useState("");
  const [footerNote, setFooterNote] = useState("Please confirm details before entering your PIN");
  const [brandColor, setBrandColor] = useState("#009A44");
  const [sizeId, setSizeId] = useState("a4");
  const [showBoxes, setShowBoxes] = useState(true);

  const canvasRef = useRef(null);
  const activeType = PAYMENT_TYPES.find((t) => t.id === paymentType) || PAYMENT_TYPES[0];
  const activeSize = SIZES.find((s) => s.id === sizeId) || SIZES[0];

  const drawPhoneMark = (ctx, cx, cy, h, color = "#FFFFFF") => {
    const w = h * 0.56;
    const x = cx - w / 2;
    const y = cy - h / 2;
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, h * 0.12);
    ctx.fill();

    ctx.fillStyle = color === "#FFFFFF" ? brandColor : "#FFFFFF";
    const padX = w * 0.11;
    const padTop = h * 0.14;
    const padBot = h * 0.16;
    ctx.fillRect(x + padX, y + padTop, w - padX * 2, h - padTop - padBot);

    ctx.fillStyle = "#E11D48";
    ctx.beginPath();
    ctx.moveTo(x - w * 0.16, cy + h * 0.06);
    ctx.quadraticCurveTo(cx, cy + h * 0.12, x + w * 1.15, cy - h * 0.06);
    ctx.lineTo(x + w * 0.9, cy - h * 0.16);
    ctx.quadraticCurveTo(cx + w * 0.15, cy - h * 0.02, x - w * 0.16, cy + h * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const drawPoster = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { width: W, height: H } = activeSize;

    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    // Top solid banner
    const bannerH = Math.round(H * (sizeId === "whatsapp" ? 0.2 : 0.34));
    ctx.fillStyle = brandColor;
    ctx.fillRect(0, 0, W, bannerH);

    // Banner Wordmark: "LIPA NA  m [phone] pesa"
    ctx.save();
    const bannerY = bannerH / 2;
    const lipaFont = Math.round(Math.min(W, H) * 0.105);
    const pesaFont = Math.round(Math.min(W, H) * 0.145);

    ctx.textBaseline = "middle";
    ctx.textAlign = "left";

    ctx.font = `500 ${lipaFont}px Inter, system-ui, sans-serif`;
    const wLipa = ctx.measureText("LIPA NA").width;
    ctx.font = `900 ${pesaFont}px Inter, system-ui, sans-serif`;
    const wM = ctx.measureText("m").width;
    const wPesa = ctx.measureText("pesa").width;

    const phoneH = Math.round(pesaFont * 1.18);
    const phoneW = phoneH * 0.56;
    const gap1 = Math.round(W * 0.025);
    const gap2 = Math.round(W * 0.01);
    const totalLogoW = wLipa + gap1 + wM + gap2 + phoneW + gap2 + wPesa;
    let cursorX = (W - totalLogoW) / 2;

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `500 ${lipaFont}px Inter, system-ui, sans-serif`;
    ctx.fillText("LIPA NA", cursorX, bannerY + 4);
    cursorX += wLipa + gap1;

    ctx.font = `900 ${pesaFont}px Inter, system-ui, sans-serif`;
    ctx.fillText("m", cursorX, bannerY - 2);
    cursorX += wM + gap2;

    drawPhoneMark(ctx, cursorX + phoneW / 2, bannerY, phoneH, "#FFFFFF");
    cursorX += phoneW + gap2;

    ctx.fillStyle = "#FFFFFF";
    ctx.font = `900 ${pesaFont}px Inter, system-ui, sans-serif`;
    ctx.fillText("pesa", cursorX, bannerY - 2);
    ctx.restore();

    // Body area below banner
    let y = bannerH + Math.round(H * 0.1);

    if (businessName.trim()) {
      ctx.fillStyle = "#0F172A";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `800 ${Math.round(Math.min(W, H) * 0.042)}px Inter, system-ui, sans-serif`;
      ctx.fillText(businessName.trim().toUpperCase(), W / 2, y - Math.round(H * 0.042), W - 120);
      y += Math.round(H * 0.032);
    }

    ctx.fillStyle = brandColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${Math.round(Math.min(W, H) * 0.064)}px Inter, system-ui, sans-serif`;
    ctx.fillText(activeType.heading, W / 2, y, W - 120);

    const cleanDigits = (number || "5372903").trim().replace(/\s+/g, "");
    y += Math.round(H * 0.155);

    if (showBoxes && cleanDigits.length <= 12) {
      const chars = cleanDigits.split("");
      const splitIndex =
        chars.length === 7 ? 3 : chars.length === 6 ? 3 : chars.length === 10 ? 4 : -1;

      const innerGap = Math.round(W * 0.011);
      const groupGap = splitIndex > 0 ? Math.round(W * 0.055) : 0;
      const maxTotalW = W - Math.round(W * 0.08);
      const totalGaps = innerGap * (chars.length - 1) + (splitIndex > 0 ? groupGap - innerGap : 0);
      const boxW = Math.min(
        Math.round(W * 0.115),
        Math.floor((maxTotalW - totalGaps) / chars.length)
      );
      const boxH = Math.round(boxW * 0.96);
      const totalRowW = boxW * chars.length + totalGaps;
      let startX = (W - totalRowW) / 2;

      chars.forEach((ch, idx) => {
        ctx.fillStyle = "#FFFFFF";
        ctx.strokeStyle = brandColor;
        ctx.lineWidth = Math.max(4, Math.round(W * 0.0045));
        ctx.strokeRect(startX, y - boxH / 2, boxW, boxH);

        ctx.fillStyle = "#000000";
        ctx.font = `900 ${Math.round(boxH * 0.72)}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(ch, startX + boxW / 2, y + 6);

        startX += boxW + (idx === splitIndex - 1 ? groupGap : innerGap);
      });
    } else {
      ctx.fillStyle = "#000000";
      ctx.font = `900 ${Math.round(Math.min(W, H) * 0.135)}px Inter, system-ui, monospace`;
      ctx.fillText(cleanDigits, W / 2, y, W - 120);
    }

    if (paymentType === "paybill") {
      y += Math.round(H * 0.13);
      ctx.fillStyle = "#475569";
      ctx.font = `800 ${Math.round(Math.min(W, H) * 0.03)}px Inter, system-ui, sans-serif`;
      ctx.fillText(`ACCOUNT: ${(accountNumber || "Your Name").toUpperCase()}`, W / 2, y, W - 140);
    }

    if (confirmName.trim()) {
      y += Math.round(H * (paymentType === "paybill" ? 0.055 : 0.12));
      ctx.fillStyle = "#1E293B";
      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.028)}px Inter, system-ui, sans-serif`;
      ctx.fillText(`CONFIRM NAME: ${confirmName.trim().toUpperCase()}`, W / 2, y, W - 140);
    }

    // Clean bottom note
    if (footerNote.trim()) {
      const noteY = H - Math.round(H * 0.085);
      ctx.fillStyle = "#334155";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `700 ${Math.round(Math.min(W, H) * 0.028)}px Inter, system-ui, sans-serif`;
      ctx.fillText(footerNote.trim(), W / 2, noteY, W - 140);
    }
  };

  useEffect(() => {
    drawPoster();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paymentType, businessName, number, accountNumber, confirmName, footerNote, brandColor, sizeId, showBoxes]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${paymentType}-${number || "poster"}-pickotools.png`;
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
          <title>Payment Poster - ${number}</title>
          <style>
            @page { margin: 0; size: landscape; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; }
            img { max-width: 100%; max-height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print();window.close();" />
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-slate-600">
            Payment Type
          </label>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_TYPES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setPaymentType(t.id);
                  setBrandColor(t.defaultColor);
                  setNumber(t.defaultNumber);
                  setFooterNote(t.defaultFooter);
                }}
                className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  paymentType === t.id
                    ? "border-purple-600 bg-purple-50 text-purple-900"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {activeType.numberLabel}
          </label>
          <input
            type="text"
            value={number}
            onChange={(e) => setNumber(e.target.value)}
            placeholder="e.g., 5372903"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-bold text-slate-900 focus:border-purple-500 focus:outline-none"
          />
        </div>

        {paymentType === "paybill" && (
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Account Number / Instruction
            </label>
            <input
              type="text"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value)}
              placeholder="e.g., Your Name or Invoice No."
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Business / Shop Name (Optional)
          </label>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="e.g., Sunrise Mini Mart"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Name Shown on M-Pesa (Optional Safety Check)
          </label>
          <input
            type="text"
            value={confirmName}
            onChange={(e) => setConfirmName(e.target.value)}
            placeholder="e.g., BRIAN KOSGEI"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Bottom Note (Optional)
          </label>
          <input
            type="text"
            value={footerNote}
            onChange={(e) => setFooterNote(e.target.value)}
            placeholder="Leave blank to hide bottom note"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Poster Size
            </label>
            <select
              value={sizeId}
              onChange={(e) => setSizeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-slate-900 focus:border-purple-500 focus:outline-none"
            >
              {SIZES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end pb-1.5">
            <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
              <input
                type="checkbox"
                checked={showBoxes}
                onChange={(e) => setShowBoxes(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-purple-700"
              />
              Grouped digit boxes
            </label>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            Banner Color
          </label>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((th) => (
              <button
                key={th.value}
                type="button"
                title={th.name}
                onClick={() => setBrandColor(th.value)}
                style={{ backgroundColor: th.value }}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  brandColor === th.value ? "scale-110 border-slate-900" : "border-white shadow-xs"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={handleDownloadPng}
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
            Print / PDF
          </button>
          <button
            type="button"
            title="Reset"
            onClick={() => {
              setBusinessName("");
              setNumber(activeType.defaultNumber);
              setAccountNumber("Your Name / Invoice");
              setConfirmName("");
              setFooterNote(activeType.defaultFooter);
            }}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-[11px] leading-relaxed text-amber-900">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <span>
            Everything runs 100% locally in your browser. Double-check your Till, Paybill, or phone number before printing.
          </span>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-4 lg:col-span-7">
        <canvas
          ref={canvasRef}
          className="h-auto max-h-[600px] w-full rounded-xl bg-white object-contain shadow-md"
        />
        <p className="mt-3 text-xs text-slate-500">
          Export resolution: {activeSize.width} × {activeSize.height} px (print-ready)
        </p>
      </div>
    </div>
  );
}
