"use client";

import { useState, useRef, useEffect } from "react";
import { Download, Printer, Plus, Trash2, Tag, ShieldCheck } from "lucide-react";

const PRESET_ITEMS = [
  { id: 1, name: "Cooking Oil (2L)", price: "640", unit: "bottle", sku: "SKU-101", promo: false },
  { id: 2, name: "White Sugar (2kg)", price: "340", unit: "pkt", sku: "SKU-102", promo: true },
  { id: 3, name: "A4 Printing (B&W)", price: "10", unit: "page", sku: "CYB-01", promo: false },
];

const LABEL_STYLES = [
  { id: "classic", label: "Classic Shelf Tag", accent: "#7E22CE" },
  { id: "promo", label: "Offer / Promo Tag", accent: "#DC2626" },
  { id: "minimal", label: "Clean Minimal", accent: "#0F172A" },
];

const SHEET_MODES = [
  { id: "single", label: "Single Tag (High-Res PNG)" },
  { id: "sheet", label: "A4 Print Sheet (6 Tags)" },
];

export default function PriceTagMaker() {
  const [shopName, setShopName] = useState("PICKOTOOLS MINI MART");
  const [currency, setCurrency] = useState("KES");
  const [styleId, setStyleId] = useState("classic");
  const [sheetMode, setSheetMode] = useState("sheet");
  const [items, setItems] = useState(PRESET_ITEMS);
  const [selectedId, setSelectedId] = useState(1);

  const canvasRef = useRef(null);
  const activeStyle = LABEL_STYLES.find((s) => s.id === styleId) || LABEL_STYLES[0];
  const selectedItem = items.find((i) => i.id === selectedId) || items[0];

  const updateItem = (id, patch) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const addItem = () => {
    if (items.length >= 6) return;
    const nextId = Date.now();
    setItems((prev) => [
      ...prev,
      { id: nextId, name: "New Item", price: "100", unit: "pc", sku: `ITM-${prev.length + 1}`, promo: false },
    ]);
    setSelectedId(nextId);
  };

  const removeItem = (id) => {
    if (items.length <= 1) return;
    const remaining = items.filter((i) => i.id !== id);
    setItems(remaining);
    if (selectedId === id) {
      setSelectedId(remaining[0].id);
    }
  };

  const drawSingleTag = (ctx, x, y, w, h, item) => {
    const isPromo = item.promo || styleId === "promo";
    const accent = isPromo ? "#DC2626" : activeStyle.accent;

    ctx.save();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(x, y, w, h);

    ctx.strokeStyle = styleId === "minimal" ? "#CBD5E1" : accent;
    ctx.lineWidth = Math.max(3, Math.round(w * 0.01));
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);

    // Top bar
    const barH = Math.round(h * 0.18);
    ctx.fillStyle = isPromo ? "#DC2626" : styleId === "minimal" ? "#F8FAFC" : accent;
    ctx.fillRect(x + 2, y + 2, w - 4, barH);

    ctx.fillStyle = styleId === "minimal" && !isPromo ? "#0F172A" : "#FFFFFF";
    ctx.font = `700 ${Math.max(12, Math.round(barH * 0.44))}px Inter, system-ui, sans-serif`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText((shopName || "SHOP").toUpperCase(), x + w * 0.05, y + 2 + barH / 2, w * 0.62);

    if (isPromo) {
      ctx.textAlign = "right";
      ctx.font = `800 ${Math.max(11, Math.round(barH * 0.38))}px Inter, system-ui, sans-serif`;
      ctx.fillText("SPECIAL OFFER", x + w * 0.95, y + 2 + barH / 2);
    }

    // Item name
    ctx.textAlign = "center";
    ctx.fillStyle = "#0F172A";
    ctx.font = `800 ${Math.max(16, Math.round(h * 0.16))}px Inter, system-ui, sans-serif`;
    ctx.fillText(item.name || "Item Name", x + w / 2, y + barH + h * 0.18, w * 0.88);

    // Price
    const priceText = `${currency} ${item.price || "0"}${item.unit ? ` / ${item.unit}` : ""}`;
    ctx.fillStyle = isPromo ? "#DC2626" : "#0F172A";
    ctx.font = `900 ${Math.max(24, Math.round(h * 0.27))}px Inter, system-ui, sans-serif`;
    ctx.fillText(priceText, x + w / 2, y + barH + h * 0.48, w * 0.9);

    // SKU / Barcode line
    if (item.sku) {
      ctx.fillStyle = "#64748B";
      ctx.font = `600 ${Math.max(11, Math.round(h * 0.085))}px Inter, system-ui, monospace`;
      ctx.fillText(item.sku.toUpperCase(), x + w / 2, y + h - h * 0.09, w * 0.85);
    }

    ctx.restore();
  };

  const renderCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    if (sheetMode === "single") {
      const W = 1000;
      const H = 650;
      canvas.width = W;
      canvas.height = H;
      ctx.clearRect(0, 0, W, H);
      drawSingleTag(ctx, 20, 20, W - 40, H - 40, selectedItem);
    } else {
      // A4 portrait @ ~150 DPI
      const W = 1240;
      const H = 1754;
      canvas.width = W;
      canvas.height = H;
      ctx.fillStyle = "#F8FAFC";
      ctx.fillRect(0, 0, W, H);

      const cols = 2;
      const rows = 3;
      const margin = 48;
      const gapX = 32;
      const gapY = 32;
      const cellW = Math.floor((W - margin * 2 - gapX * (cols - 1)) / cols);
      const cellH = Math.floor((H - margin * 2 - gapY * (rows - 1)) / rows);

      for (let idx = 0; idx < 6; idx++) {
        const item = items[idx];
        if (!item) continue;
        const r = Math.floor(idx / cols);
        const c = idx % cols;
        const x = margin + c * (cellW + gapX);
        const y = margin + r * (cellH + gapY);
        drawSingleTag(ctx, x, y, cellW, cellH, item);
      }
    }
  };

  useEffect(() => {
    renderCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopName, currency, styleId, sheetMode, items, selectedId]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    const suffix = sheetMode === "sheet" ? "a4-labels" : (selectedItem?.name || "price-tag").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    link.download = `${suffix}.png`;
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
          <title>${shopName} - Price Labels</title>
          <style>
            @page { margin: 8mm; }
            body { margin: 0; display: flex; align-items: center; justify-content: center; }
            img { width: 100%; max-height: 98vh; object-fit: contain; }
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
      {/* Left Editor */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-6">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Business / Shop Header
            </label>
            <input
              type="text"
              value={shopName}
              onChange={(e) => setShopName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Currency
            </label>
            <input
              type="text"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              placeholder="KES"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-purple-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Tag Style
            </label>
            <div className="flex flex-wrap gap-1.5">
              {LABEL_STYLES.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStyleId(st.id)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                    styleId === st.id
                      ? "border-purple-600 bg-purple-50 text-purple-900"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Export Layout
            </label>
            <select
              value={sheetMode}
              onChange={(e) => setSheetMode(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:border-purple-500 focus:outline-none"
            >
              {SHEET_MODES.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Items list (up to 6 per A4 sheet) */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
              <Tag className="h-3.5 w-3.5" />
              Labels ({items.length}/6)
            </span>
            {items.length < 6 && (
              <button
                type="button"
                onClick={addItem}
                className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-800 hover:bg-purple-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Label
              </button>
            )}
          </div>

          <div className="max-h-72 space-y-2.5 overflow-y-auto pr-1">
            {items.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`cursor-pointer rounded-xl border p-3 transition ${
                  selectedId === item.id
                    ? "border-purple-500 bg-purple-50/40"
                    : "border-slate-200 bg-slate-50/60"
                }`}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-500">
                    Label #{idx + 1}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="flex cursor-pointer items-center gap-1 text-[11px] font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={item.promo}
                        onChange={(e) => updateItem(item.id, { promo: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-red-600"
                      />
                      Promo badge
                    </label>
                    {items.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          removeItem(item.id);
                        }}
                        aria-label={`Remove label ${idx + 1}`}
                        className="text-slate-400 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    placeholder="Product name"
                    className="col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900"
                  />
                  <input
                    type="text"
                    value={item.price}
                    onChange={(e) => updateItem(item.id, { price: e.target.value })}
                    placeholder="Price"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs font-bold text-slate-900"
                  />
                  <input
                    type="text"
                    value={item.unit}
                    onChange={(e) => updateItem(item.id, { unit: e.target.value })}
                    placeholder="Unit (pc/kg)"
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </div>
                <div className="mt-2">
                  <input
                    type="text"
                    value={item.sku}
                    onChange={(e) => updateItem(item.id, { sku: e.target.value })}
                    placeholder="SKU / Code (optional)"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1 font-mono text-[11px] text-slate-700"
                  />
                </div>
              </div>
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
            Print / Save PDF
          </button>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
          <span>
            Rendered locally in your browser—no uploads or sign-ins required.
          </span>
        </div>
      </div>

      {/* Right Preview */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-4 lg:col-span-6">
        <canvas
          ref={canvasRef}
          className="h-auto max-h-[680px] w-full rounded-xl bg-white object-contain shadow-md"
        />
        <p className="mt-3 text-xs text-slate-500">
          {sheetMode === "sheet"
            ? "A4 6-up label sheet ready to print and cut"
            : `Previewing label: ${selectedItem?.name || "Item"}`}
        </p>
      </div>
      <section data-adsense-notes className="mt-8 rounded-xl border border-slate-200 p-5 space-y-3 text-sm">
        <h2 className="text-base font-semibold">Price Tag Maker Notes & Edge Cases</h2>
        <p>Generate shelf labels, SKUs, and promo tags for counters, racks, and display bins.</p>
        <p className="text-slate-600">Caveat: Test print one sheet at 100% scale (no fit-to-page scaling) so label borders align with die-cut stock.</p>
        <div className="space-y-2 pt-1">
          <p><strong>What details should go on small tags?</strong> Keep item name, currency price, and SKU/barcode concise for legibility.</p>
          <p><strong>How do I handle currency symbols?</strong> Confirm KES, USD, or custom unit formatting before printing bulk sheets.</p>
        </div>
      </section>
    </div>
  );
}
