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
  ZoomIn,
} from "lucide-react";

const STORAGE_KEY = "pickotools_invoice_studio_v1";

const DOC_MODES = [
  { id: "invoice", label: "Invoice", title: "INVOICE", termsDefault: "Payment due within 15 days (Net 15)." },
  { id: "quote", label: "Quote / Estimate", title: "QUOTE", termsDefault: "Quote valid for 30 days from issue date." },
];

const PAPER_SIZES = [
  { id: "letter", label: "US Letter (8.5×11 in)", width: 1275, height: 1650 },
  { id: "a4", label: "A4 (210×297 mm)", width: 1240, height: 1754 },
];

const CURRENCIES = [
  { code: "USD", symbol: "$" },
  { code: "EUR", symbol: "€" },
  { code: "GBP", symbol: "£" },
  { code: "KES", symbol: "KES " },
];

const THEMES = [
  { name: "Royal Purple", value: "#6B21A8" },
  { name: "Midnight Slate", value: "#0F172A" },
  { name: "Cobalt Blue", value: "#1D4ED8" },
  { name: "Emerald", value: "#047857" },
  { name: "Charcoal", value: "#27272A" },
];

const INITIAL_STATE = {
  mode: "invoice",
  paperSize: "letter",
  currencyCode: "USD",
  accentColor: "#6B21A8",
  fromName: "Pickotools Studio LLC",
  fromDetails: "742 Evergreen Terrace • Austin, TX • billing@pickotools.com",
  billToName: "Northstar Retail Group",
  billToDetails: "450 Market St, Suite 200 • accounts@northstar.example",
  docNumber: "INV-1042",
  issueDate: new Date().toISOString().slice(0, 10),
  dueDate: new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
  taxLabel: "Tax",
  taxRate: 8.25,
  paymentDetails: "Bank / ACH / Wire or Card • Reference INV-1042",
  termsNote: "Payment due within 15 days (Net 15). Thank you for your business.",
  items: [
    { id: 1, desc: "Web UI & Print Asset Design Package", qty: 1, rate: 850 },
    { id: 2, desc: "Custom Branded Print Templates (Set of 4)", qty: 2, rate: 175 },
  ],
};

function fmtAmount(symbol, value) {
  const n = Number(value) || 0;
  const formatted = n.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return symbol.endsWith(" ") ? `${symbol}${formatted}` : `${symbol}${formatted}`;
}

export default function InvoiceQuoteMaker() {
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
  const [zoom, setZoom] = useState("fit");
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
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setFuture((f) => [state, ...f]);
    setState(prev);
  };

  const handleRedo = () => {
    if (!future.length) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setHistory((h) => [...h, state]);
    setState(next);
  };

  const activeMode = DOC_MODES.find((m) => m.id === state.mode) || DOC_MODES[0];
  const activePaper = PAPER_SIZES.find((p) => p.id === state.paperSize) || PAPER_SIZES[0];
  const activeCurrency = CURRENCIES.find((c) => c.code === state.currencyCode) || CURRENCIES[0];

  const subtotal = state.items.reduce(
    (sum, it) => sum + (Number(it.qty) || 0) * (Number(it.rate) || 0),
    0
  );
  const taxAmount = (subtotal * (Number(state.taxRate) || 0)) / 100;
  const total = subtotal + taxAmount;

  const updateItem = (id, patch) => {
    commitState((prev) => ({
      ...prev,
      items: prev.items.map((it) => (it.id === id ? { ...it, ...patch } : it)),
    }));
  };

  const addItem = () => {
    commitState((prev) => ({
      ...prev,
      items: [...prev.items, { id: Date.now(), desc: "Consulting / Deliverable", qty: 1, rate: 250 }],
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

    const W = activePaper.width;
    const H = activePaper.height;
    canvas.width = W;
    canvas.height = H;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    const margin = 72;
    const safeInset = 100;

    if (showGuides) {
      ctx.save();
      ctx.strokeStyle = "#CBD5E1";
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 2;
      ctx.strokeRect(safeInset, safeInset, W - safeInset * 2, H - safeInset * 2);
      ctx.restore();
    }

    ctx.fillStyle = state.accentColor;
    ctx.fillRect(0, 0, W, 20);

    let y = 92;

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 36px Inter, system-ui, sans-serif";
    ctx.fillText((state.fromName || "YOUR BUSINESS").toUpperCase(), margin, y, W * 0.56);

    ctx.fillStyle = "#475569";
    ctx.font = "500 20px Inter, system-ui, sans-serif";
    ctx.fillText(state.fromDetails || "", margin, y + 48, W * 0.56);

    ctx.textAlign = "right";
    ctx.fillStyle = state.accentColor;
    ctx.font = "900 42px Inter, system-ui, sans-serif";
    ctx.fillText(activeMode.title, W - margin, y);

    ctx.fillStyle = "#334155";
    ctx.font = "700 21px Inter, system-ui, monospace";
    ctx.fillText(`#${state.docNumber || "1001"}`, W - margin, y + 52);

    ctx.fillStyle = "#64748B";
    ctx.font = "600 19px Inter, system-ui, sans-serif";
    ctx.fillText(`Issued: ${state.issueDate || ""}`, W - margin, y + 84);
    ctx.fillText(
      `${state.mode === "quote" ? "Valid Until" : "Due"}: ${state.dueDate || ""}`,
      W - margin,
      y + 112
    );

    y += 172;

    ctx.fillStyle = "#F8FAFC";
    ctx.fillRect(margin, y, W - margin * 2, 114);
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.strokeRect(margin, y, W - margin * 2, 114);

    ctx.textAlign = "left";
    ctx.fillStyle = "#64748B";
    ctx.font = "700 17px Inter, system-ui, sans-serif";
    ctx.fillText(state.mode === "quote" ? "PREPARED FOR" : "BILL TO", margin + 24, y + 18);

    ctx.fillStyle = "#0F172A";
    ctx.font = "800 26px Inter, system-ui, sans-serif";
    ctx.fillText(state.billToName || "Client Name", margin + 24, y + 46, W * 0.52);

    ctx.fillStyle = "#475569";
    ctx.font = "500 19px Inter, system-ui, sans-serif";
    ctx.fillText(state.billToDetails || "", margin + 24, y + 80, W * 0.85);

    y += 150;

    const colDescX = margin + 16;
    const colQtyX = W - margin - 380;
    const colRateX = W - margin - 200;
    const colAmtX = W - margin - 16;

    ctx.fillStyle = state.accentColor;
    ctx.fillRect(margin, y, W - margin * 2, 50);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "800 19px Inter, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("ITEM / DESCRIPTION", colDescX, y + 15);
    ctx.textAlign = "center";
    ctx.fillText("QTY", colQtyX, y + 15);
    ctx.textAlign = "right";
    ctx.fillText("RATE", colRateX, y + 15);
    ctx.fillText("AMOUNT", colAmtX, y + 15);

    y += 50;

    state.items.forEach((item, idx) => {
      const rowH = 58;
      const amt = (Number(item.qty) || 0) * (Number(item.rate) || 0);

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
      ctx.font = "600 21px Inter, system-ui, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(item.desc || "Item", colDescX, y + 18, colQtyX - colDescX - 28);

      ctx.textAlign = "center";
      ctx.font = "700 21px Inter, system-ui, monospace";
      ctx.fillText(String(Number(item.qty) || 0), colQtyX, y + 18);

      ctx.textAlign = "right";
      ctx.font = "600 21px Inter, system-ui, monospace";
      ctx.fillText(fmtAmount(activeCurrency.symbol, item.rate), colRateX, y + 18);

      ctx.font = "800 21px Inter, system-ui, monospace";
      ctx.fillText(fmtAmount(activeCurrency.symbol, amt), colAmtX, y + 18);

      y += rowH;
    });

    y += 32;

    const lblX = W - margin - 340;
    const valX = W - margin - 16;

    ctx.textAlign = "left";
    ctx.fillStyle = "#475569";
    ctx.font = "700 21px Inter, system-ui, sans-serif";
    ctx.fillText("Subtotal", lblX, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#0F172A";
    ctx.font = "700 21px Inter, system-ui, monospace";
    ctx.fillText(fmtAmount(activeCurrency.symbol, subtotal), valX, y);

    if (Number(state.taxRate) > 0) {
      y += 40;
      ctx.textAlign = "left";
      ctx.fillStyle = "#475569";
      ctx.font = "700 21px Inter, system-ui, sans-serif";
      ctx.fillText(`${state.taxLabel || "Tax"} (${state.taxRate}%)`, lblX, y);
      ctx.textAlign = "right";
      ctx.fillStyle = "#0F172A";
      ctx.font = "700 21px Inter, system-ui, monospace";
      ctx.fillText(fmtAmount(activeCurrency.symbol, taxAmount), valX, y);
    }

    y += 46;
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(lblX - 18, y - 10, W - margin - (lblX - 18), 62);

    ctx.textAlign = "left";
    ctx.fillStyle = state.accentColor;
    ctx.font = "900 25px Inter, system-ui, sans-serif";
    ctx.fillText("TOTAL DUE", lblX, y + 8);

    ctx.textAlign = "right";
    ctx.fillStyle = "#0F172A";
    ctx.font = "900 27px Inter, system-ui, monospace";
    ctx.fillText(fmtAmount(activeCurrency.symbol, total), valX, y + 8);

    const footY = H - 250;
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, footY);
    ctx.lineTo(W - margin, footY);
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#64748B";
    ctx.font = "700 17px Inter, system-ui, sans-serif";
    ctx.fillText("PAYMENT INSTRUCTIONS", margin, footY + 22);

    ctx.fillStyle = "#0F172A";
    ctx.font = "600 20px Inter, system-ui, sans-serif";
    ctx.fillText(state.paymentDetails || "", margin, footY + 50, W - margin * 2);

    ctx.fillStyle = "#475569";
    ctx.font = "500 19px Inter, system-ui, sans-serif";
    ctx.fillText(state.termsNote || "", margin, footY + 86, W - margin * 2);

    ctx.textAlign = "center";
    ctx.fillStyle = "#94A3B8";
    ctx.font = "600 17px Inter, system-ui, sans-serif";
    ctx.fillText("Created locally with Pickotools Business Print Studio", W / 2, H - 46);
  }, [state, activePaper, activeMode, activeCurrency, subtotal, taxAmount, total, showGuides]);

  useEffect(() => {
    drawCanvas();
  }, [drawCanvas]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${state.docNumber || "invoice"}-pickotools.png`;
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
          <title>${state.docNumber || "Invoice"}</title>
          <style>
            @page { margin: 0; }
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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {DOC_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() =>
                commitState((prev) => ({
                  ...prev,
                  mode: m.id,
                  termsNote: m.termsDefault,
                }))
              }
              className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                state.mode === m.id
                  ? "bg-purple-700 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {m.label}
            </button>
          ))}

          <select
            value={state.paperSize}
            onChange={(e) => commitState({ ...state, paperSize: e.target.value })}
            aria-label="Paper size"
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
          >
            {PAPER_SIZES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleUndo}
            disabled={!history.length}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>
          <button
            type="button"
            onClick={handleRedo}
            disabled={!future.length}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
          >
            <Redo2 className="h-3.5 w-3.5" />
            Redo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Your Business / Freelance Name
              </label>
              <input
                type="text"
                value={state.fromName}
                onChange={(e) => commitState({ ...state, fromName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {activeMode.title} Number
              </label>
              <input
                type="text"
                value={state.docNumber}
                onChange={(e) => commitState({ ...state, docNumber: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 font-mono text-sm font-bold text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Your Address & Contact Line
            </label>
            <input
              type="text"
              value={state.fromDetails}
              onChange={(e) => commitState({ ...state, fromDetails: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Client / Company Name
              </label>
              <input
                type="text"
                value={state.billToName}
                onChange={(e) => commitState({ ...state, billToName: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Client Address / Email
              </label>
              <input
                type="text"
                value={state.billToDetails}
                onChange={(e) => commitState({ ...state, billToDetails: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Issue Date
              </label>
              <input
                type="date"
                value={state.issueDate}
                onChange={(e) => commitState({ ...state, issueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                {state.mode === "quote" ? "Valid Until" : "Due Date"}
              </label>
              <input
                type="date"
                value={state.dueDate}
                onChange={(e) => commitState({ ...state, dueDate: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
              />
            </div>
          </div>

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
                Add Item
              </button>
            </div>

            <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
              {state.items.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-2"
                >
                  <input
                    type="text"
                    value={item.desc}
                    onChange={(e) => updateItem(item.id, { desc: e.target.value })}
                    placeholder="Item / service"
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
                    value={item.rate}
                    onChange={(e) => updateItem(item.id, { rate: e.target.value })}
                    aria-label="Rate"
                    className="col-span-3 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-right font-mono text-xs text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    disabled={state.items.length <= 1}
                    aria-label="Delete item"
                    className="col-span-1 flex justify-center text-slate-400 hover:text-red-600 disabled:opacity-30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Currency
              </label>
              <select
                value={state.currencyCode}
                onChange={(e) => commitState({ ...state, currencyCode: e.target.value })}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.symbol.trim()} ({c.code})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Tax / VAT (%)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={state.taxLabel}
                  onChange={(e) => commitState({ ...state, taxLabel: e.target.value })}
                  aria-label="Tax label"
                  className="w-16 rounded-xl border border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-900"
                />
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.25"
                  value={state.taxRate}
                  onChange={(e) => commitState({ ...state, taxRate: e.target.value })}
                  aria-label="Tax percentage"
                  className="w-full rounded-xl border border-slate-300 px-2 py-1.5 font-mono text-xs text-slate-900"
                />
              </div>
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
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Payment Instructions
              </label>
              <input
                type="text"
                value={state.paymentDetails}
                onChange={(e) => commitState({ ...state, paymentDetails: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-800"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Terms / Footer Note
              </label>
              <input
                type="text"
                value={state.termsNote}
                onChange={(e) => commitState({ ...state, termsNote: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs text-slate-800"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-purple-50 px-4 py-2.5 text-sm font-extrabold text-purple-950">
            <span>Total ({state.paperSize === "letter" ? "US Letter" : "A4"})</span>
            <span className="font-mono">{fmtAmount(activeCurrency.symbol, total)}</span>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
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
              Print / PDF
            </button>
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
            <span>
              Runs 100% locally in your browser with automatic draft saving.
            </span>
          </div>
        </div>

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
            <canvas ref={canvasRef} className={`rounded-lg bg-white shadow-md ${zoomClass}`} />
          </div>
        </div>
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">Invoice & Quote Maker Notes & Edge Cases</h2>
        <p>Draft itemized estimates and client invoices with clear tax, subtotal, and payment-term lines.</p>
        <p className="text-slate-600">Caveat: Separate non-binding quotes from final invoices and state validity dates so pricing disputes are rare.</p>
        <div className="space-y-2 pt-1">
          <p><strong>What should appear on a quote vs. invoice?</strong> Quotes need expiration dates; invoices need due dates, tax IDs, and remittance details.</p>
          <p><strong>How do I handle partial deposits?</strong> Show total, deposit received, and balance due as distinct summary rows.</p>
        </div>
      </section>
    </div>
  );
}
