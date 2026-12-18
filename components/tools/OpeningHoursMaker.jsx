"use client";

import { useState, useRef, useEffect } from "react";
import { Download, Printer, Clock, ShieldCheck } from "lucide-react";

const DEFAULT_DAYS = [
  { id: "mon", label: "Monday", open: "8:00 AM", close: "7:00 PM", closed: false },
  { id: "tue", label: "Tuesday", open: "8:00 AM", close: "7:00 PM", closed: false },
  { id: "wed", label: "Wednesday", open: "8:00 AM", close: "7:00 PM", closed: false },
  { id: "thu", label: "Thursday", open: "8:00 AM", close: "7:00 PM", closed: false },
  { id: "fri", label: "Friday", open: "8:00 AM", close: "7:00 PM", closed: false },
  { id: "sat", label: "Saturday", open: "9:00 AM", close: "6:00 PM", closed: false },
  { id: "sun", label: "Sunday", open: "10:00 AM", close: "4:00 PM", closed: true },
];

const NOTICE_PRESETS = [
  {
    title: "BACK SOON",
    message: "We stepped out briefly.\nBack in 15 minutes.",
    color: "#1E3A8A",
  },
  {
    title: "CLOSED TODAY",
    message: "Sorry, we are closed today.\nNormal hours resume tomorrow.",
    color: "#B91C1C",
  },
  {
    title: "CASH OR M-PESA",
    message: "Please note:\nNo credit. Payments accepted via Cash or M-Pesa.",
    color: "#009A44",
  },
  {
    title: "NO PARKING",
    message: "Customers only.\nPlease keep the entrance clear.",
    color: "#18181B",
  },
];

const THEMES = [
  { name: "Royal Purple", value: "#7E22CE" },
  { name: "M-Pesa Green", value: "#009A44" },
  { name: "Midnight Blue", value: "#1E3A8A" },
  { name: "Crimson Red", value: "#B91C1C" },
  { name: "Charcoal", value: "#18181B" },
];

const SIZES = [
  { id: "a4p", label: "A4 Portrait (Door Sign)", width: 1240, height: 1754 },
  { id: "a4l", label: "A4 Landscape (Counter)", width: 1754, height: 1240 },
  { id: "whatsapp", label: "WhatsApp Status (9:16)", width: 1080, height: 1920 },
];

export default function OpeningHoursMaker() {
  const [mode, setMode] = useState("hours");
  const [shopName, setShopName] = useState("SUNRISE MINI MART");
  const [heading, setHeading] = useState("OPENING HOURS");
  const [days, setDays] = useState(DEFAULT_DAYS);
  const [noticeTitle, setNoticeTitle] = useState("BACK SOON");
  const [noticeMessage, setNoticeMessage] = useState("We stepped out briefly.\nBack in 15 minutes.");
  const [contactLine, setContactLine] = useState("Call / WhatsApp: 0712 345 678");
  const [brandColor, setBrandColor] = useState("#7E22CE");
  const [sizeId, setSizeId] = useState("a4p");

  const canvasRef = useRef(null);
  const activeSize = SIZES.find((s) => s.id === sizeId) || SIZES[0];

  const updateDay = (id, patch) => {
    setDays((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  };

  const drawSign = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const { width: W, height: H } = activeSize;

    canvas.width = W;
    canvas.height = H;

    // White background
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, W, H);

    const pad = Math.round(Math.min(W, H) * 0.04);
    ctx.strokeStyle = brandColor;
    ctx.lineWidth = Math.max(10, Math.round(Math.min(W, H) * 0.01));
    ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);

    // Top banner
    const bannerH = Math.round(H * 0.22);
    ctx.fillStyle = brandColor;
    ctx.fillRect(pad, pad, W - pad * 2, bannerH);

    ctx.fillStyle = "#FFFFFF";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(Math.min(W, H) * 0.042)}px Inter, system-ui, sans-serif`;
    ctx.fillText((shopName || "OUR SHOP").toUpperCase(), W / 2, pad + bannerH * 0.36, W - pad * 6);

    ctx.font = `900 ${Math.round(Math.min(W, H) * 0.068)}px Inter, system-ui, sans-serif`;
    ctx.fillText(
      (mode === "hours" ? heading || "OPENING HOURS" : noticeTitle || "NOTICE").toUpperCase(),
      W / 2,
      pad + bannerH * 0.72,
      W - pad * 6
    );

    const bodyTop = pad + bannerH;
    const footerH = Math.round(H * 0.11);
    const bodyH = H - bodyTop - pad - footerH;

    if (mode === "hours") {
      const rowH = Math.floor((bodyH * 0.86) / days.length);
      const startY = bodyTop + bodyH * 0.08;
      const leftX = pad + Math.round(W * 0.08);
      const rightX = W - pad - Math.round(W * 0.08);

      days.forEach((d, idx) => {
        const cy = startY + idx * rowH + rowH / 2;

        // Subtle divider line
        if (idx > 0) {
          ctx.strokeStyle = "#E2E8F0";
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(leftX, startY + idx * rowH);
          ctx.lineTo(rightX, startY + idx * rowH);
          ctx.stroke();
        }

        ctx.textAlign = "left";
        ctx.fillStyle = "#0F172A";
        ctx.font = `800 ${Math.round(Math.min(W, H) * 0.04)}px Inter, system-ui, sans-serif`;
        ctx.fillText(d.label, leftX, cy);

        ctx.textAlign = "right";
        if (d.closed) {
          ctx.fillStyle = "#DC2626";
          ctx.font = `900 ${Math.round(Math.min(W, H) * 0.038)}px Inter, system-ui, sans-serif`;
          ctx.fillText("CLOSED", rightX, cy);
        } else {
          ctx.fillStyle = "#1E293B";
          ctx.font = `700 ${Math.round(Math.min(W, H) * 0.038)}px Inter, system-ui, sans-serif`;
          ctx.fillText(`${d.open} – ${d.close}`, rightX, cy);
        }
      });
    } else {
      const lines = (noticeMessage || "").split("\n").filter(Boolean);
      const fontSize = Math.round(Math.min(W, H) * 0.062);
      const lineHeight = fontSize * 1.45;
      const blockH = lines.length * lineHeight;
      let y = bodyTop + (bodyH - blockH) / 2 + fontSize * 0.5;

      ctx.textAlign = "center";
      ctx.fillStyle = "#0F172A";
      ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
      lines.forEach((line) => {
        ctx.fillText(line.trim(), W / 2, y, W - pad * 6);
        y += lineHeight;
      });
    }

    // Footer bar
    ctx.fillStyle = "#F1F5F9";
    ctx.fillRect(pad + 5, H - pad - footerH, W - pad * 2 - 10, footerH - 5);

    ctx.textAlign = "center";
    ctx.fillStyle = "#0F172A";
    ctx.font = `700 ${Math.round(Math.min(W, H) * 0.032)}px Inter, system-ui, sans-serif`;
    ctx.fillText(contactLine || "Thank you for visiting!", W / 2, H - pad - footerH / 2, W - pad * 6);
  };

  useEffect(() => {
    drawSign();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, shopName, heading, days, noticeTitle, noticeMessage, contactLine, brandColor, sizeId]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `${mode}-sign-${(shopName || "pickotools").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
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
          <title>${shopName} - ${mode === "hours" ? "Opening Hours" : "Notice"}</title>
          <style>
            @page { margin: 0; }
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
      {/* Controls */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-5">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("hours")}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              mode === "hours"
                ? "border-purple-600 bg-purple-50 text-purple-900"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Opening Hours
          </button>
          <button
            type="button"
            onClick={() => setMode("notice")}
            className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
              mode === "notice"
                ? "border-purple-600 bg-purple-50 text-purple-900"
                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            Quick Notice Sign
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Business / Shop Name
          </label>
          <input
            type="text"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
          />
        </div>

        {mode === "hours" ? (
          <>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Sign Heading
              </label>
              <input
                type="text"
                value={heading}
                onChange={(e) => setHeading(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
                <Clock className="h-3.5 w-3.5" />
                Weekly Schedule
              </span>
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {days.map((d) => (
                  <div
                    key={d.id}
                    className="grid grid-cols-12 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 p-2"
                  >
                    <span className="col-span-3 text-xs font-semibold text-slate-800">
                      {d.label.slice(0, 3)}
                    </span>
                    <input
                      type="text"
                      value={d.open}
                      disabled={d.closed}
                      onChange={(e) => updateDay(d.id, { open: e.target.value })}
                      className="col-span-3 rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] disabled:opacity-40"
                    />
                    <input
                      type="text"
                      value={d.close}
                      disabled={d.closed}
                      onChange={(e) => updateDay(d.id, { close: e.target.value })}
                      className="col-span-3 rounded border border-slate-300 bg-white px-1.5 py-1 text-[11px] disabled:opacity-40"
                    />
                    <label className="col-span-3 flex cursor-pointer items-center justify-end gap-1 text-[11px] font-medium text-slate-700">
                      <input
                        type="checkbox"
                        checked={d.closed}
                        onChange={(e) => updateDay(d.id, { closed: e.target.checked })}
                        className="h-3.5 w-3.5 rounded border-slate-300 text-red-600"
                      />
                      Closed
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Quick Presets
              </label>
              <div className="flex flex-wrap gap-1.5">
                {NOTICE_PRESETS.map((p) => (
                  <button
                    key={p.title}
                    type="button"
                    onClick={() => {
                      setNoticeTitle(p.title);
                      setNoticeMessage(p.message);
                      setBrandColor(p.color);
                    }}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    {p.title}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Banner Title
              </label>
              <input
                type="text"
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Notice Message (Enter for new line)
              </label>
              <textarea
                rows={4}
                value={noticeMessage}
                onChange={(e) => setNoticeMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
              />
            </div>
          </>
        )}

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Footer / Contact Line
          </label>
          <input
            type="text"
            value={contactLine}
            onChange={(e) => setContactLine(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-purple-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Size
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
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">
              Color
            </label>
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {THEMES.map((th) => (
                <button
                  key={th.value}
                  type="button"
                  title={th.name}
                  onClick={() => setBrandColor(th.value)}
                  style={{ backgroundColor: th.value }}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    brandColor === th.value ? "scale-110 border-slate-900" : "border-white shadow-xs"
                  }`}
                />
              ))}
            </div>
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
            Print / PDF
          </button>
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-purple-700" />
          <span>Rendered locally in your browser—no uploads or accounts required.</span>
        </div>
      </div>

      {/* Live Preview */}
      <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-4 lg:col-span-7">
        <canvas
          ref={canvasRef}
          className="h-auto max-h-[680px] w-full rounded-xl bg-white object-contain shadow-md"
        />
        <p className="mt-3 text-xs text-slate-500">
          Export resolution: {activeSize.width} × {activeSize.height} px (print-ready)
        </p>
      </div>
    </div>
  );
}
