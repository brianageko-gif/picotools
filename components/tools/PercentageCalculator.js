"use client";

import { useMemo, useState } from "react";
import {
  Calculator,
  Copy,
  Check,
  RotateCcw,
  ArrowLeftRight,
  Percent,
} from "lucide-react";

const MODES = [
  {
    id: "percent-of",
    label: "X% of Y",
    shortDesc: "Find a percentage of any number",
  },
  {
    id: "what-percent",
    label: "X is what % of Y",
    shortDesc: "Find the percentage share or ratio",
  },
  {
    id: "percent-change",
    label: "% Change",
    shortDesc: "Measure increase or decrease from A to B",
  },
];

const QUICK_PERCENTS = [5, 10, 15, 20, 25, 50];

function formatNum(num, decimals = 2) {
  if (!Number.isFinite(num)) return "—";
  const factor = 10 ** decimals;
  const rounded = Math.round(num * factor) / factor;
  return rounded.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export default function PercentageCalculator({ tool }) {
  const [mode, setMode] = useState("percent-of");
  const [valA, setValA] = useState("15");
  const [valB, setValB] = useState("240");
  const [decimals, setDecimals] = useState(2);
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const a = parseFloat(valA);
    const b = parseFloat(valB);

    if (Number.isNaN(a) || Number.isNaN(b)) {
      return {
        valid: false,
        headline: "Enter numbers",
        subline: "Type numeric values in both fields to compute live results.",
        rows: [],
        copyText: "",
      };
    }

    if (mode === "percent-of") {
      const result = (a / 100) * b;
      const subtracted = b - result;
      const added = b + result;
      return {
        valid: true,
        headline: formatNum(result, decimals),
        badge: `${formatNum(a, decimals)}% of ${formatNum(b, decimals)}`,
        subline: `Equals ${formatNum(result, decimals)} when taking ${formatNum(a, decimals)}% of ${formatNum(b, decimals)}.`,
        rows: [
          { label: "Calculated portion", value: formatNum(result, decimals) },
          { label: `If subtracted (${formatNum(b, decimals)} − portion)`, value: formatNum(subtracted, decimals) },
          { label: `If added (${formatNum(b, decimals)} + portion)`, value: formatNum(added, decimals) },
        ],
        copyText: formatNum(result, decimals),
      };
    }

    if (mode === "what-percent") {
      if (b === 0) {
        return {
          valid: false,
          headline: "Undefined (÷ 0)",
          subline: "The second number cannot be zero when finding a percentage share.",
          rows: [],
          copyText: "",
        };
      }
      const pct = (a / b) * 100;
      const remainder = b - a;
      return {
        valid: true,
        headline: `${formatNum(pct, decimals)}%`,
        badge: `${formatNum(a, decimals)} out of ${formatNum(b, decimals)}`,
        subline: `${formatNum(a, decimals)} is ${formatNum(pct, decimals)}% of ${formatNum(b, decimals)}.`,
        rows: [
          { label: "Exact percentage", value: `${formatNum(pct, decimals)}%` },
          { label: "Decimal ratio", value: formatNum(a / b, Math.min(6, decimals + 2)) },
          { label: "Difference from base", value: formatNum(remainder, decimals) },
        ],
        copyText: `${formatNum(pct, decimals)}%`,
      };
    }

    // percent-change from a to b
    const diff = b - a;
    if (a === 0) {
      return {
        valid: false,
        headline: "From 0",
        subline: "Percentage change from zero is undefined; enter a non-zero starting value.",
        rows: [
          { label: "Absolute change (B − A)", value: formatNum(diff, decimals) },
        ],
        copyText: "",
      };
    }

    const pctChange = (diff / Math.abs(a)) * 100;
    const direction =
      diff > 0 ? "Increase" : diff < 0 ? "Decrease" : "No change";
    const signedPct = `${pctChange > 0 ? "+" : ""}${formatNum(pctChange, decimals)}%`;
    const signedDiff = `${diff > 0 ? "+" : ""}${formatNum(diff, decimals)}`;

    return {
      valid: true,
      headline: signedPct,
      badge: `${direction} • ${formatNum(a, decimals)} → ${formatNum(b, decimals)}`,
      subline: `Changed by ${signedDiff} (${signedPct}) from ${formatNum(a, decimals)} to ${formatNum(b, decimals)}.`,
      rows: [
        { label: "Direction", value: direction },
        { label: "Absolute difference", value: signedDiff },
        { label: "Multiplier (B ÷ A)", value: `${formatNum(b / a, decimals)}×` },
      ],
      copyText: signedPct,
    };
  }, [mode, valA, valB, decimals]);

  async function handleCopy() {
    if (!calc.copyText) return;
    try {
      await navigator.clipboard.writeText(calc.copyText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleSwap() {
    const prevA = valA;
    setValA(valB);
    setValB(prevA);
  }

  function handleReset() {
    setValA("");
    setValB("");
  }

  const labelA =
    mode === "percent-of"
      ? "Percentage (%)"
      : mode === "what-percent"
      ? "Part Value (X)"
      : "Starting Value (A)";

  const labelB =
    mode === "percent-of"
      ? "Total / Base Number (Y)"
      : mode === "what-percent"
      ? "Whole / Base Number (Y)"
      : "Ending Value (B)";

  return (
    <main className="min-h-[calc(100vh-220px)] bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
          {/* Header Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-gradient-to-r from-indigo-50/70 via-white to-slate-50 px-6 py-6 sm:px-8">
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-700 shadow-2xs">
                <Calculator className="h-3.5 w-3.5" />
                <span>{tool?.category || "Everyday Math"}</span>
              </div>
              <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {tool?.name || "Percentage Calculator"}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">
                {tool?.summary}
              </p>
            </div>

            {/* Precision Switch */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white p-1 text-xs">
              <span className="px-2 font-medium text-slate-500">Decimals:</span>
              {[2, 4].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDecimals(d)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    decimals === d
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Mode Selector Tabs */}
          <div className="grid gap-2 border-b border-slate-200/80 bg-slate-50/70 p-3 sm:grid-cols-3 sm:px-8">
            {MODES.map((item) => {
              const active = mode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  className={`flex flex-col items-start rounded-xl border px-4 py-3 text-left transition ${
                    active
                      ? "border-indigo-600 bg-white text-slate-950 shadow-xs ring-1 ring-indigo-600/20"
                      : "border-transparent bg-white/60 text-slate-600 hover:border-slate-200 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  <span
                    className={`text-sm font-bold ${
                      active ? "text-indigo-700" : "text-slate-800"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="mt-0.5 text-[11px] text-slate-500">
                    {item.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Split Workspace: Inputs Left + Dark Readout Card Right */}
          <div className="grid gap-0 lg:grid-cols-12">
            {/* Left Input Column */}
            <div className="space-y-5 p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-slate-200/80">
              <div>
                <label
                  htmlFor="calc-val-a"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  {labelA}
                </label>
                <div className="relative mt-2">
                  <input
                    id="calc-val-a"
                    type="number"
                    step="any"
                    value={valA}
                    onChange={(e) => setValA(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 pr-10 font-mono text-base font-semibold text-slate-950 shadow-2xs focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                  {mode === "percent-of" && (
                    <Percent className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  )}
                </div>

                {mode === "percent-of" && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-medium text-slate-400">
                      Quick %:
                    </span>
                    {QUICK_PERCENTS.map((pct) => (
                      <button
                        key={pct}
                        type="button"
                        onClick={() => setValA(String(pct))}
                        className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold transition ${
                          String(valA) === String(pct)
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
                        }`}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="calc-val-b"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  {labelB}
                </label>
                <input
                  id="calc-val-b"
                  type="number"
                  step="any"
                  value={valB}
                  onChange={(e) => setValB(e.target.value)}
                  placeholder="0"
                  className="mt-2 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-base font-semibold text-slate-950 shadow-2xs focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSwap}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    <span>Swap Values</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <span className="text-[11px] font-medium text-slate-400">
                  Local browser math
                </span>
              </div>
            </div>

            {/* Right Dark Readout & Breakdown Panel */}
            <div className="flex flex-col justify-between bg-slate-950 p-6 text-white sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-500/20 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-indigo-300">
                    {calc.badge || "RESULT"}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!calc.copyText}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="mt-5 font-mono text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {calc.headline}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {calc.subline}
                </p>
              </div>

              {calc.rows.length > 0 && (
                <div className="mt-6 space-y-2.5 border-t border-slate-800 pt-5">
                  {calc.rows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-3 text-xs"
                    >
                      <span className="text-slate-400">{row.label}</span>
                      <span className="font-mono font-semibold text-slate-100">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
