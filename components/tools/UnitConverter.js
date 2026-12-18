"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  RotateCcw,
  Ruler,
  SlidersHorizontal,
} from "lucide-react";

const CATEGORIES = {
  length: {
    label: "Length",
    defaultFrom: "m",
    defaultTo: "ft",
    defaultValue: "10",
    presets: [
      { label: "100 cm → in", value: "100", from: "cm", to: "in" },
      { label: "1 mile → km", value: "1", from: "mi", to: "km" },
      { label: "6 ft → cm", value: "6", from: "ft", to: "cm" },
    ],
    units: {
      mm: { name: "Millimeters (mm)", factor: 0.001 },
      cm: { name: "Centimeters (cm)", factor: 0.01 },
      m: { name: "Meters (m)", factor: 1 },
      km: { name: "Kilometers (km)", factor: 1000 },
      in: { name: "Inches (in)", factor: 0.0254 },
      ft: { name: "Feet (ft)", factor: 0.3048 },
      yd: { name: "Yards (yd)", factor: 0.9144 },
      mi: { name: "Miles (mi)", factor: 1609.344 },
    },
  },
  weight: {
    label: "Weight & Mass",
    defaultFrom: "kg",
    defaultTo: "lb",
    defaultValue: "70",
    presets: [
      { label: "1 kg → lb", value: "1", from: "kg", to: "lb" },
      { label: "500 g → oz", value: "500", from: "g", to: "oz" },
      { label: "150 lb → kg", value: "150", from: "lb", to: "kg" },
    ],
    units: {
      mg: { name: "Milligrams (mg)", factor: 0.000001 },
      g: { name: "Grams (g)", factor: 0.001 },
      kg: { name: "Kilograms (kg)", factor: 1 },
      t: { name: "Metric Tons (t)", factor: 1000 },
      oz: { name: "Ounces (oz)", factor: 0.028349523125 },
      lb: { name: "Pounds (lb)", factor: 0.45359237 },
      st: { name: "Stone (st)", factor: 6.35029318 },
    },
  },
  temperature: {
    label: "Temperature",
    defaultFrom: "c",
    defaultTo: "f",
    defaultValue: "25",
    presets: [
      { label: "37°C Body Temp", value: "37", from: "c", to: "f" },
      { label: "100°C Boiling", value: "100", from: "c", to: "f" },
      { label: "350°F Oven → °C", value: "350", from: "f", to: "c" },
    ],
    units: {
      c: { name: "Celsius (°C)" },
      f: { name: "Fahrenheit (°F)" },
      k: { name: "Kelvin (K)" },
    },
  },
  volume: {
    label: "Volume & Cooking",
    defaultFrom: "l",
    defaultTo: "cup",
    defaultValue: "1",
    presets: [
      { label: "1 Cup → ml", value: "1", from: "cup", to: "ml" },
      { label: "1 Gallon → L", value: "1", from: "gal", to: "l" },
      { label: "2 tbsp → ml", value: "2", from: "tbsp", to: "ml" },
    ],
    units: {
      ml: { name: "Milliliters (ml)", factor: 0.001 },
      l: { name: "Liters (L)", factor: 1 },
      tsp: { name: "Teaspoons US (tsp)", factor: 0.00492892159375 },
      tbsp: { name: "Tablespoons US (tbsp)", factor: 0.01478676478125 },
      floz: { name: "Fluid Ounces US (fl oz)", factor: 0.0295735295625 },
      cup: { name: "Cups US (cup)", factor: 0.2365882365 },
      pt: { name: "Pints US (pt)", factor: 0.473176473 },
      gal: { name: "Gallons US (gal)", factor: 3.785411784 },
    },
  },
  area: {
    label: "Area",
    defaultFrom: "sqm",
    defaultTo: "sqft",
    defaultValue: "100",
    presets: [
      { label: "100 m² → ft²", value: "100", from: "sqm", to: "sqft" },
      { label: "1 Acre → m²", value: "1", from: "acre", to: "sqm" },
      { label: "1 Hectare → Acres", value: "1", from: "ha", to: "acre" },
    ],
    units: {
      sqcm: { name: "Square cm (cm²)", factor: 0.0001 },
      sqm: { name: "Square meters (m²)", factor: 1 },
      sqkm: { name: "Square km (km²)", factor: 1000000 },
      sqin: { name: "Square inches (in²)", factor: 0.00064516 },
      sqft: { name: "Square feet (ft²)", factor: 0.09290304 },
      sqyd: { name: "Square yards (yd²)", factor: 0.83612736 },
      acre: { name: "Acres (ac)", factor: 4046.8564224 },
      ha: { name: "Hectares (ha)", factor: 10000 },
    },
  },
  data: {
    label: "Data Storage",
    defaultFrom: "gb",
    defaultTo: "mb",
    defaultValue: "1",
    presets: [
      { label: "1 GB → MB", value: "1", from: "gb", to: "mb" },
      { label: "500 MB → KB", value: "500", from: "mb", to: "kb" },
      { label: "1 TB → GB", value: "1", from: "tb", to: "gb" },
    ],
    units: {
      b: { name: "Bytes (B)", factor: 1 },
      kb: { name: "Kilobytes (KB - 1024)", factor: 1024 },
      mb: { name: "Megabytes (MB - 1024²)", factor: 1024 ** 2 },
      gb: { name: "Gigabytes (GB - 1024³)", factor: 1024 ** 3 },
      tb: { name: "Terabytes (TB - 1024⁴)", factor: 1024 ** 4 },
    },
  },
};

function convertTemperature(value, from, to) {
  let celsius = value;
  if (from === "f") celsius = (value - 32) * (5 / 9);
  else if (from === "k") celsius = value - 273.15;

  if (to === "c") return celsius;
  if (to === "f") return celsius * (9 / 5) + 32;
  return celsius + 273.15;
}

function convertValue(catKey, value, from, to) {
  if (!Number.isFinite(value)) return NaN;
  if (from === to) return value;
  if (catKey === "temperature") {
    return convertTemperature(value, from, to);
  }
  const cat = CATEGORIES[catKey];
  const fromFactor = cat?.units?.[from]?.factor;
  const toFactor = cat?.units?.[to]?.factor;
  if (!fromFactor || !toFactor) return NaN;
  return (value * fromFactor) / toFactor;
}

function formatNumber(num, decimals) {
  if (!Number.isFinite(num)) return "—";
  if (num === 0) return "0";
  const abs = Math.abs(num);
  if (abs < 10 ** -decimals && abs > 0) {
    return num.toExponential(Math.min(4, decimals));
  }
  return num.toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  });
}

export default function UnitConverter({ tool }) {
  const [categoryKey, setCategoryKey] = useState("length");
  const [fromUnit, setFromUnit] = useState(CATEGORIES.length.defaultFrom);
  const [toUnit, setToUnit] = useState(CATEGORIES.length.defaultTo);
  const [rawValue, setRawValue] = useState(CATEGORIES.length.defaultValue);
  const [decimals, setDecimals] = useState(4);
  const [copiedKey, setCopiedKey] = useState("");

  const category = CATEGORIES[categoryKey];

  function handleSelectCategory(nextKey) {
    const nextCat = CATEGORIES[nextKey];
    setCategoryKey(nextKey);
    setFromUnit(nextCat.defaultFrom);
    setToUnit(nextCat.defaultTo);
    setRawValue(nextCat.defaultValue);
    setCopiedKey("");
  }

  function handleSwap() {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  }

  const parsedInput = parseFloat(rawValue);
  const isValidInput = rawValue.trim() !== "" && Number.isFinite(parsedInput);

  const primaryResult = useMemo(() => {
    if (!isValidInput) return NaN;
    return convertValue(categoryKey, parsedInput, fromUnit, toUnit);
  }, [categoryKey, isValidInput, parsedInput, fromUnit, toUnit]);

  const allUnitRows = useMemo(() => {
    return Object.entries(category.units).map(([key, meta]) => {
      const converted = isValidInput
        ? convertValue(categoryKey, parsedInput, fromUnit, key)
        : NaN;
      return {
        key,
        name: meta.name,
        formatted: formatNumber(converted, decimals),
      };
    });
  }, [category.units, categoryKey, isValidInput, parsedInput, fromUnit, decimals]);

  const unitMultiplierLine = useMemo(() => {
    const oneUnit = convertValue(categoryKey, 1, fromUnit, toUnit);
    if (!Number.isFinite(oneUnit)) return "";
    return `1 ${fromUnit.toUpperCase()} = ${formatNumber(oneUnit, Math.min(6, decimals + 2))} ${toUnit.toUpperCase()}`;
  }, [categoryKey, fromUnit, toUnit, decimals]);

  async function copyText(text, key) {
    if (!text || text === "—") return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 1600);
    } catch {
      setCopiedKey("");
    }
  }

  return (
    <main className="min-h-[calc(100vh-220px)] bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:px-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <Ruler className="h-3.5 w-3.5" />
                <span>{tool?.category || "Everyday Math & Measurement"}</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                {tool?.name || "Unit Converter"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{tool?.summary}</p>
            </div>

            {/* Decimal Precision Selector */}
            <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
              <span className="px-2 font-medium text-slate-500">Decimals:</span>
              {[2, 4, 6].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDecimals(d)}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                    decimals === d
                      ? "bg-indigo-600 text-white"
                      : "text-slate-600 hover:bg-white hover:text-slate-950"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-1.5 border-b border-slate-200 bg-slate-50/80 px-6 py-3 sm:px-8">
            {Object.entries(CATEGORIES).map(([key, cat]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectCategory(key)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                  categoryKey === key
                    ? "bg-slate-950 text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:text-indigo-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Main Split Workspace */}
          <div className="grid gap-0 lg:grid-cols-12">
            {/* Left Side: Converter Controls + Presets */}
            <div className="space-y-5 p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-slate-200">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>Value &amp; Units</span>
                </span>

                <div className="flex flex-wrap gap-1.5">
                  {category.presets.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setRawValue(preset.value);
                        setFromUnit(preset.from);
                        setToUnit(preset.to);
                      }}
                      className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-400 hover:bg-white hover:text-indigo-700"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="unit-input-value"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Enter Value
                </label>
                <input
                  id="unit-input-value"
                  type="number"
                  step="any"
                  value={rawValue}
                  onChange={(e) => setRawValue(e.target.value)}
                  placeholder="Enter a number..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 font-mono text-base font-semibold text-slate-950 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-11 sm:items-end">
                <div className="sm:col-span-5">
                  <label
                    htmlFor="unit-from"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    From
                  </label>
                  <select
                    id="unit-from"
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    {Object.entries(category.units).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex justify-center sm:col-span-1">
                  <button
                    type="button"
                    onClick={handleSwap}
                    title="Swap From and To units"
                    className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-slate-700 transition hover:border-indigo-400 hover:bg-white hover:text-indigo-700"
                  >
                    <ArrowLeftRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="sm:col-span-5">
                  <label
                    htmlFor="unit-to"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    To
                  </label>
                  <select
                    id="unit-to"
                    value={toUnit}
                    onChange={(e) => setToUnit(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-900 focus:border-indigo-600 focus:outline-none"
                  >
                    {Object.entries(category.units).map(([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Primary Result Box */}
              <div className="rounded-2xl bg-slate-950 p-5 text-white">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                    Converted Result
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(formatNumber(primaryResult, decimals), "primary")
                    }
                    disabled={!isValidInput}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white disabled:opacity-40"
                  >
                    {copiedKey === "primary" ? (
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

                <div className="mt-3 font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {isValidInput
                    ? `${formatNumber(primaryResult, decimals)} ${toUnit.toUpperCase()}`
                    : "Enter a value"}
                </div>

                {unitMultiplierLine && (
                  <div className="mt-2 font-mono text-xs text-slate-400">
                    Reference: {unitMultiplierLine}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => setRawValue("")}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear</span>
                </button>
                <span className="text-[11px] text-slate-400">
                  Instant local calculation
                </span>
              </div>
            </div>

            {/* Right Side: Full Multi-Unit Reference Table */}
            <div className="flex flex-col justify-between bg-slate-50/60 p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    All {category.label} Equivalents
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Click any value to copy
                  </span>
                </div>

                <div className="mt-3 divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200 bg-white">
                  {allUnitRows.map((row) => {
                    const isTarget = row.key === toUnit;
                    return (
                      <div
                        key={row.key}
                        className={`flex items-center justify-between gap-3 px-4 py-2.5 text-xs transition ${
                          isTarget ? "bg-indigo-50/70" : "hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`font-medium ${
                            isTarget
                              ? "font-semibold text-indigo-900"
                              : "text-slate-700"
                          }`}
                        >
                          {row.name}
                        </span>

                        <button
                          type="button"
                          onClick={() => copyText(row.formatted, row.key)}
                          disabled={!isValidInput}
                          className="inline-flex items-center gap-2 rounded-lg px-2 py-1 font-mono font-semibold text-slate-950 transition hover:bg-slate-100 disabled:opacity-40"
                        >
                          <span>{row.formatted}</span>
                          {copiedKey === row.key ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3 text-slate-400" />
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
                All conversions run locally in your browser with standard international conversion factors.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
