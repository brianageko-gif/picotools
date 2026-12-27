"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Download,
  Printer,
  Undo2,
  Redo2,
  Plus,
  Trash2,
  ShieldCheck,
  Stamp,
  ZoomIn,
} from "lucide-react";

const STORAGE_KEY = "pickotools_receipt_studio_v1";

const DOC_TYPES = [
  {
    id: "cash-receipt",
    label: "Cash Sale Receipt",
    docTitle: "OFFICIAL RECEIPT",
    partyLabel: "RECEIVED FROM / CUSTOMER",
    defaultParty: "Walk-in Customer",
    defaultStamp: "PAID",
  },
  {
    id: "mpesa-receipt",
    label: "M-Pesa / Digital Receipt",
    docTitle: "PAYMENT RECEIPT",
    partyLabel: "PAID BY / CLIENT",
    defaultParty: "Jane Wanjiku",
    defaultStamp: "PAID VIA M-PESA",
  },
  {
    id: "payment-voucher",
    label: "Payment Voucher",
    docTitle: "PAYMENT VOUCHER",
    partyLabel: "PAYEE / SUPPLIER",
    defaultParty: "Eldoret Stationery Supply",
    defaultStamp: "APPROVED",
  },
];

const THEMES = [
  { name: "Royal Purple", value: "#6B21A8" },
  { name: "M-Pesa Green", value: "#009A44" },
  { name: "Midnight Slate", value: "#0F172A" },
  { name: "Cobalt Blue", value: "#1D4ED8" },
  { name: "Crimson", value: "#B91C1C" },
];

const INITIAL_STATE = {
  docType: "cash-receipt",
  businessName: "PICKOTOOLS DIGITAL & PRINT",
  businessSub: "Eldoret, Kenya • Tel: 0712 345 678 • hello@pickotools.com",
  receiptNo: "RCT-2026-001",
  dateStr: new Date().toISOString().slice(0, 10),
  partyName: "Walk-in Customer",
  paymentRef: "M-Pesa / Cash",
  currency: "KES",
  vatRate: 0,
  showStamp: true,
  stampText: "PAID",
  notes: "Thank you for your business. Goods once sold are not returnable unless defective.",
  accentColor: "#6B21A8",
  items: [
    { id: 1, desc: "A4 Color Poster Printing & Lamination", qty: 2, unitPrice: 150 },
    { id: 2, desc: "Custom QR Counter Standee Card", qty: 1, unitPrice: 350 },
  ],
};

function formatMoney(num) {
  const n = Number(num) || 0;
  return n.toLocaleString("en-KE", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function ReceiptVoucherMaker() {
  const [state, setState] = useState(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) return { ...INITIAL_STATE, ...JSON.parse(saved) };
      } catch {
        // ignore storage errors
      }
    }
    return INITIAL_STATE;
  });

  const [history, setHistory] = useState([]);
  const [future, setFuture] = useState([]);
  const [zoom, setZoom] = useState("fit"); // "fit" | "100" | "125"
  const [showGuides, setShowGuides] = useState(true);

  const canvasRef = useRef(null);

  const commitState = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      setHistory((h) => [...h.slice(-24), prev]);
      setFuture([]);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  const handleUndo = () => {
    if (!history.length) return;
    const previous = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [state, ...f]);
    setState(previous);
  };

  const handleRedo = () => {
    if (!future.length) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, state]);
    setState(next);
  };

  const activeDoc = DOC_TYPES.find((d) => d.id === state.docType) || DOC_TYPES[0];

  const subtotal = state.items.reduce(
    (sum, item) => sum + (Number(item.qty) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const vatAmount = (subtotal * (Number(state.vatRate) || 0)) / 100;
  const grandTotal = subtotal + vatAmount;

  const updateItem = (id, patch) => {
    commitState((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
  };

  const addItem = () => {
    commitState((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        { id: Date.now(), desc: "Service / Item Description", qty: 1, unitPrice: 200 },
      ],
    }));
  };

  const removeItem = (id) => {
    if (state.items.length <= 1) return;
    commitState((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
    }));
  };

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // Crisp A4-proportioned sheet @ 150 DPI
    const W = 1240;
    const H = 1754;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    const margin = 68;
    const safeInset = 96;

    // Optional print safe-margin guide
    if (showGuides) {
      ctx.save();
      ctx.strokeStyle = "#CBD5E1";
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 2;
      ctx.strokeRect(safeInset, safeInset, W - safeInset * 2, H - safeInset * 2);
      ctx.restore();
    }

    // Top accent bar
    ctx.fillStyle = state.accentColor;
    ctx.fillRect(0, 0, W, 22);

    let y = 95;

    // Header Left: Business Name & Details
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 38px Inter, system-ui, sans-serif";
    ctx.fillText((state.businessName || "BUSINESS NAME").toUpperCase(), margin, y, W * 0.56);

    ctx.fillStyle = "#475569";
    ctx.font = "500 22px Inter, system-ui, sans-serif";
    ctx.fillText(state.businessSub || "", margin, y + 52, W * 0.56);

    // Header Right: Document Title & Meta
    ctx.textAlign = "right";
    ctx.fillStyle = state.accentColor;
    ctx.font = "900 36px Inter, system-ui, sans-serif";
    ctx.fillText(activeDoc.docTitle, W - margin, y);

    ctx.fillStyle = "#334155";
    ctx.font = "700 22px Inter, system-ui, monospace";
    ctx.fillText(`No: ${state.receiptNo || "RCT-001"}`, W - margin, y + 50);
    ctx.font = "600 21px Inter, system-ui, sans-serif";
    ctx.fillText(`Date: ${state.dateStr || ""}`, W - margin, y + 82);

    y += 155;

    // Divider
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(margin, y);
    ctx.lineTo(W - margin, y);
    ctx.stroke();

    y += 32;

    // Party & Reference box
    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(margin, y, W - margin * 2, 112);
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.strokeRect(margin, y, W - margin * 2, 112);

    ctx.textAlign = "left";
    ctx.fillStyle = "#64748B";
    ctx.font = "700 18px Inter, system-ui, sans-serif";
    ctx.fillText(activeDoc.partyLabel, margin + 24, y + 18);

    ctx.fillStyle = "#0F172A";
    ctx.font = "800 28px Inter, system-ui, sans-serif";
    ctx.fillText(state.partyName || "Customer", margin + 24, y + 48, W * 0.52);

    ctx.textAlign = "right";
    ctx.fillStyle = "#64748B";
    ctx.font = "700 18px Inter, system-ui, sans-serif";
    ctx.fillText("PAYMENT METHOD / REF", W - margin - 24, y + 18);

    ctx.fillStyle = "#0F172A";
    ctx.font = "700 25px Inter, system-ui, sans-serif";
    ctx.fillText(state.paymentRef || "Cash / M-Pesa", W - margin - 24, y + 50, W * 0.36);

    y += 148;

    // Table Header
    const colDescX = margin + 16;
    const colQtyX = W - margin - 390;
    const colPriceX = W - margin - 205;
    const colTotalX = W - margin - 16;

    ctx.fillStyle = state.accentColor;
    ctx.fillRect(margin, y, W - margin * 2, 52);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 20px Inter, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("DESCRIPTION", colDescX, y + 15);
    ctx.textAlign = "center";
    ctx.fillText("QTY", colQtyX, y + 15);
    ctx.textAlign = "right";
    ctx.fillText("UNIT PRICE", colPriceX, y + 15);
    ctx.fillText("AMOUNT", colTotalX, y + 15);

    y += 52;

    // Line items
    state.items.forEach((item, idx) => {
      const rowH = 62;
      const lineTotal = (Number(item.qty) || 0) * (Number(item.unitPrice) || 0);

      if (idx % 2 === 1) {
        ctx.fillStyle = "#F8FAFC";
        ctx.fillRect(margin, y, W - margin * 2, rowH);
      }

      ctx.strokeStyle = "#E2E8F0";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(margin, y + rowH);
      ctx.lineTo(W - margin, y + rowH);
      ctx.stroke();

      ctx.fillStyle = "#0F172A";
      ctx.font = "600 22px Inter, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(item.desc || "Item", colDescX, y + 19, colQtyX - colDescX - 30);

      ctx.textAlign = "center";
      ctx.font = "700 22px Inter, system-ui, monospace";
      ctx.fillText(String(Number(item.qty) || 0), colQtyX, y + 19);

      ctx.textAlign = "right";
      ctx.font = "600 22px Inter, system-ui, monospace";
      ctx.fillText(formatMoney(item.unitPrice), colPriceX, y + 19);

      ctx.font = "800 22px Inter, system-ui, monospace";
      ctx.fillText(formatMoney(lineTotal), colTotalX, y + 19);

      y += rowH;
    });

    y += 34;

    // Totals block on right
    const totalsXLabel = W - margin - 320;
    const totalsXVal = W - margin - 16;

    ctx.textAlign = "left";
    ctx.fillStyle = "#475569";
    ctx.font = "700 22px Inter, system-ui, sans-serif";
    ctx.fillText("Subtotal", totalsXLabel, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 22px Inter, system-ui, monospace";
    ctx.fillText(`${state.currency} ${formatMoney(subtotal)}`, totalsXVal, y);

    if (Number(state.vatRate) > 0) {
      y += 42;
      ctx.textAlign = "left";
      ctx.fillStyle = "#475569";
      ctx.font = "700 22px Inter, system-ui, sans-serif";
      ctx.fillText(`VAT (${state.vatRate}%)`, totalsXLabel, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0F172A";
      ctx.font = "700 22px Inter, system-ui, monospace";
      ctx.fillText(`${state.currency} ${formatMoney(vatAmount)}`, totalsXVal, y);
    }

    y += 48;
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(totalsXLabel - 18, y - 10, W - margin - (totalsXLabel - 18), 64);

    ctx.textAlign = "left";
    ctx.fillStyle = state.accentColor;
    ctx.font = "900 26px Inter, system-ui, sans-serif";
    ctx.fillText("TOTAL", totalsXLabel, y + 8);

    ctx.textAlign = "right";
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 28px Inter, system-ui, monospace";
    ctx.fillText(`${state.currency} ${formatMoney(grandTotal)}`, totalsXVal, y + 8);

    // Optional Stamp Badge on left side of totals
    if (state.showStamp && state.stampText.trim()) {
      ctx.save();
      const sx = margin + 170;
      const sy = y + 36;
      ctx.translate(sx, sy);
      ctx.rotate(-0.14);
      ctx.strokeStyle = "#009A44";
      ctx.lineWidth = 6;
      ctx.strokeRect(-145, -42, 290, 84);
      ctx.fillStyle = "#009A44";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 32px Inter, system-ui, sans-serif";
      ctx.fillText(state.stampText.trim().toUpperCase(), 0, 2, 260);
      ctx.restore();
    }

    // Notes & Signature area near bottom
    const bottomY = H - 290;
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, bottomY);
    ctx.lineTo(W - margin, bottomY);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#64748B";
    ctx.font = "700 18px Inter, system-ui, sans-serif";
    ctx.fillText("NOTES & TERMS", margin, bottomY + 24);

    ctx.fillStyle = "#334155";
    ctx.font = "500 21px Inter, system-ui, sans-serif";
    ctx.fillText(state.notes || "", margin, bottomY + 56, W * 0.56);

    // Signature line on right
    const sigX1 = W - margin - 320;
    const sigX2 = W - margin;
    const sigY = bottomY + 115;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(sigX1, sigY);
    ctx.lineTo(sigX2, sigY);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.fillStyle = "#475569";
    ctx.font = "700 18px Inter, system-ui, sans-serif";
    ctx.fillText("AUTHORIZED SIGNATURE", (sigX1 + sigX2) / 2, sigY + 12);

    ctx.textAlign = "center";
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 18px Inter, system-ui, sans-serif";
    ctx.fillText("Generated locally with Pickotools Business Print Studio", W / 2, H - 48);
  }, [state, activeDoc, subtotal, vatAmount, grandTotal, showGuides]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${state.receiptNo || "receipt"}-pickotools.png`;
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
          <title>${state.receiptNo || "Receipt"}</title>
          <style>
            @page { margin: 0; size: A4 portrait; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; height: 100vh; }
            img { width: 100%; height: 100%; object-fit: contain; }
          </style>
        </head>
        <body>
          <img src="${dataUrl}" onload="window.print();window.close();" />
        </body>
      </html>
    `);
    win.document.close();
  };

  const zoomClass =
    zoom === "125"
      ? "max-w-[125%] scale-100"
      : zoom === "100"
      ? "max-w-full"
      : "max-h-[740px] w-full object-contain";

  return (
    <div className="space-y-4">
      {/* Studio Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {DOC_TYPES.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() =>
                commitState((prev) => ({
                  ...prev,
                  docType: d.id,
                  partyName: d.defaultParty,
                  stampText: d.defaultStamp,
                }))
              }
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                state.docType === d.id
                  ? "bg-purple-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {d.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!history.length}
            title="Undo"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!future.length}
            title="Redo"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
            Redo
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Inspector Panel */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Business Name
              </label>
              <input
                type="text"
                value={state.businessName}
                onChange={(e) => commitState({ ...state, businessName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Document No.
              </label>
              <input
                type="text"
                value={state.receiptNo}
                onChange={(e) => commitState({ ...state, receiptNo: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-bold text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Address / Phone / Email Line
            </label>
            <input
              type="text"
              value={state.businessSub}
              onChange={(e) => commitState({ ...state, businessSub: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {activeDoc.partyLabel.split("/")[0].trim()}
              </label>
              <input
                type="text"
                value={state.partyName}
                onChange={(e) => commitState({ ...state, partyName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Payment / Ref
              </label>
              <input
                type="text"
                value={state.paymentRef}
                onChange={(e) => commitState({ ...state, paymentRef: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Date
              </label>
              <input
                type="date"
                value={state.dateStr}
                onChange={(e) => commitState({ ...state, dateStr: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900"
              />
            </div>
          </div>

          {/* Line Items */}
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
                Line Items ({state.items.length})
              </span>
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-800 hover:bg-purple-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Row
              </button>
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {state.items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2"
                >
                  <input
                    type="text"
                    value={item.desc}
                    onChange={(e) => updateItem(item.id, { desc: e.target.value })}
                    placeholder="Description"
                    className="col-span-6 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900"
                  />
                  <input
                    type="number"
                    min="1"
                    value={item.qty}
                    onChange={(e) => updateItem(item.id, { qty: e.target.value })}
                    aria-label="Quantity"
                    className="col-span-2 rounded-lg border border-slate-300 bg-white px-1.5 py-1.5 text-center font-mono text-xs text-slate-900"
                  />
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(item.id, { unitPrice: e.target.value })}
                    aria-label="Unit price"
                    className="col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-right font-mono text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={state.items.length <= 1}
                    aria-label="Remove row"
                    className="col-span-1 flex justify-center text-slate-400 hover:text-red-600 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Tax, Stamp & Brand Accent */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Currency
              </label>
              <input
                type="text"
                value={state.currency}
                onChange={(e) => commitState({ ...state, currency: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                VAT / Tax (%)
              </label>
              <select
                value={state.vatRate}
                onChange={(e) => commitState({ ...state, vatRate: Number(e.target.value) })}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
              >
                <option value={0}>0% (No VAT)</option>
                <option value={16}>16% VAT</option>
                <option value={8}>8% Fuel/Special</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Accent Color
              </label>
              <div className="flex items-center gap-1.5 pt-1">
                {THEMES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    title={t.name}
                    onClick={() => commitState({ ...state, accentColor: t.value })}
                    style={{ backgroundColor: t.value }}
                    className={`h-6 w-6 rounded-full border-2 ${
                      state.accentColor === t.value ? "scale-110 border-slate-900" : "border-white shadow-2xs"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
              <Stamp className="h-4 w-4 shrink-0 text-emerald-700" />
              <label className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={state.showStamp}
                  onChange={(e) => commitState({ ...state, showStamp: e.target.checked })}
                  className="h-4 w-4 rounded border-slate-300 text-purple-700"
                />
                Stamp:
              </label>
              <input
                type="text"
                value={state.stampText}
                disabled={!state.showStamp}
                onChange={(e) => commitState({ ...state, stampText: e.target.value })}
                className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold uppercase disabled:opacity-40"
              />
            </div>

            <div>
              <input
                type="text"
                value={state.notes}
                onChange={(e) => commitState({ ...state, notes: e.target.value })}
                placeholder="Footer notes / terms..."
                className="h-full w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800"
              />
            </div>
          </div>

          {/* Summary Readout & Export Actions */}
          <div className="flex items-center justify-between rounded-xl bg-purple-50 px-4 py-2.5 text-sm font-extrabold text-purple-950">
            <span>Total ({state.items.length} items)</span>
            <span className="font-mono">
              {state.currency} {formatMoney(grandTotal)}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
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
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
            <span>
              Auto-saved locally in your browser. Nothing is uploaded to a server.
            </span>
          </div>
        </div>

        {/* Live Studio Canvas Preview */}
        <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-100 p-4 lg:col-span-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="inline-flex items-center gap-1 rounded-lg bg-white p-1 shadow-2xs">
              <ZoomIn className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
              {[
                { id: "fit", label: "Fit" },
                { id: "100", label: "100%" },
                { id: "125", label: "125%" },
              ].map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setZoom(z.id)}
                  className={`rounded-md px-2 py-1 font-semibold ${
                    zoom === z.id ? "bg-purple-700 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {z.label}
                </button>
              ))}
            </div>

            <label className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 font-medium text-slate-700 shadow-2xs">
              <input
                type="checkbox"
                checked={showGuides}
                onChange={(e) => setShowGuides(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-slate-300 text-purple-700"
              />
              Safe-margin guide
            </label>
          </div>

          <div className="flex flex-1 items-center justify-center overflow-auto rounded-xl bg-slate-200/70 p-3">
            <canvas
              ref={canvasRef}
              className={`rounded-lg bg-white shadow-md ${zoomClass}`}
            />
          </div>
        </div>
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">Receipt & Voucher Maker Notes & Edge Cases</h2>
        <p>Issue clean cash, petty-cash, and payment-acknowledgment slips for daily counter handoffs.</p>
        <p className="text-slate-600">Caveat: Include sequential voucher numbers, payment method, and payer/payee signatures for bookkeeping audits.</p>
        <div className="space-y-2 pt-1">
          <p><strong>What makes a voucher audit-friendly?</strong> Date, reference ID, amount in figures and words, and clear received-by lines.</p>
          <p><strong>Can I reprint a lost copy?</strong> Keep a ledger log of issued numbers so duplicates are clearly marked.</p>
        </div>
      </section>
    </div>
  );
}
