"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  Download,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";

const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const UPPER_ALL = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LOWER = "abcdefghijkmnpqrstuvwxyz";
const LOWER_ALL = "abcdefghijklmnopqrstuvwxyz";
const DIGITS = "23456789";
const DIGITS_ALL = "0123456789";
const SYMBOLS = "!@#$%^&*-_=+?";

const PRESETS = [
  {
    id: "strong-login",
    label: "Strong Login (16)",
    length: 16,
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
    excludeAmbiguous: true,
  },
  {
    id: "ultra-key",
    label: "Master Key (28)",
    length: 28,
    upper: true,
    lower: true,
    digits: true,
    symbols: true,
    excludeAmbiguous: false,
  },
  {
    id: "pin-code",
    label: "6-Digit PIN",
    length: 6,
    upper: false,
    lower: false,
    digits: true,
    symbols: false,
    excludeAmbiguous: false,
  },
];

function randomInt(max) {
  if (max <= 0) return 0;
  const array = new Uint32Array(1);
  const limit = Math.floor(0xffffffff / max) * max;
  let val = 0;
  do {
    crypto.getRandomValues(array);
    val = array[0];
  } while (val >= limit);
  return val % max;
}

function buildSinglePassword({ length, upper, lower, digits, symbols, excludeAmbiguous }) {
  const pools = [];
  if (upper) pools.push(excludeAmbiguous ? UPPER : UPPER_ALL);
  if (lower) pools.push(excludeAmbiguous ? LOWER : LOWER_ALL);
  if (digits) pools.push(excludeAmbiguous ? DIGITS : DIGITS_ALL);
  if (symbols) pools.push(SYMBOLS);

  if (pools.length === 0) {
    pools.push(excludeAmbiguous ? LOWER : LOWER_ALL);
  }

  const combined = pools.join("");
  const chars = [];

  // Guarantee at least one character from each enabled pool when length allows
  for (let i = 0; i < pools.length && chars.length < length; i++) {
    const p = pools[i];
    chars.push(p[randomInt(p.length)]);
  }

  while (chars.length < length) {
    chars.push(combined[randomInt(combined.length)]);
  }

  // Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    const tmp = chars[i];
    chars[i] = chars[j];
    chars[j] = tmp;
  }

  return { value: chars.join(""), poolSize: combined.length };
}

function estimateStrength(length, poolSize) {
  if (!length || poolSize <= 1) {
    return { bits: 0, label: "Weak", barClass: "bg-rose-500", pct: 15, crackTime: "Instant" };
  }
  const bits = Math.round(length * Math.log2(poolSize));
  if (bits < 45) {
    return { bits, label: "Fair", barClass: "bg-amber-500", pct: 35, crackTime: "Seconds to minutes" };
  }
  if (bits < 70) {
    return { bits, label: "Strong", barClass: "bg-indigo-500", pct: 70, crackTime: "Months to years" };
  }
  return { bits, label: "Very Strong", barClass: "bg-emerald-500", pct: 100, crackTime: "Centuries+" };
}

export default function PasswordGenerator({ tool }) {
  const [length, setLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState(true);
  const [batchCount, setBatchCount] = useState(5);
  const [passwords, setPasswords] = useState([]);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);

  const generateBatch = useCallback(() => {
    const hasAnySet = upper || lower || digits || symbols;
    const effectiveLower = hasAnySet ? lower : true;
    const next = [];
    for (let i = 0; i < batchCount; i++) {
      next.push(
        buildSinglePassword({
          length,
          upper,
          lower: effectiveLower,
          digits,
          symbols,
          excludeAmbiguous,
        }).value
      );
    }
    setPasswords(next);
    setCopiedIndex(null);
    setCopiedAll(false);
  }, [length, upper, lower, digits, symbols, excludeAmbiguous, batchCount]);

  useEffect(() => {
    generateBatch();
  }, [generateBatch]);

  const poolSize = useMemo(() => {
    let size = 0;
    if (upper) size += (excludeAmbiguous ? UPPER : UPPER_ALL).length;
    if (lower || (!upper && !lower && !digits && !symbols)) {
      size += (excludeAmbiguous ? LOWER : LOWER_ALL).length;
    }
    if (digits) size += (excludeAmbiguous ? DIGITS : DIGITS_ALL).length;
    if (symbols) size += SYMBOLS.length;
    return size;
  }, [upper, lower, digits, symbols, excludeAmbiguous]);

  const strength = useMemo(
    () => estimateStrength(length, poolSize),
    [length, poolSize]
  );

  function applyPreset(preset) {
    setLength(preset.length);
    setUpper(preset.upper);
    setLower(preset.lower);
    setDigits(preset.digits);
    setSymbols(preset.symbols);
    setExcludeAmbiguous(preset.excludeAmbiguous);
  }

  async function copySingle(val, idx) {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedIndex(idx);
      setTimeout(() => setCopiedIndex(null), 1600);
    } catch {
      setCopiedIndex(null);
    }
  }

  async function copyBatch() {
    if (!passwords.length) return;
    try {
      await navigator.clipboard.writeText(passwords.join("\n"));
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1600);
    } catch {
      setCopiedAll(false);
    }
  }

  function downloadTxt() {
    if (!passwords.length) return;
    const blob = new Blob([passwords.join("\n") + "\n"], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `passwords-${length}-chars.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const primaryPassword = passwords[0] || "";

  return (
    <main className="min-h-[calc(100vh-220px)] bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Top Bar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <KeyRound className="h-3.5 w-3.5" />
                <span>{tool?.category || "Security & Utilities"}</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                {tool?.name || "Password Generator"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{tool?.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:bg-white hover:text-indigo-700"
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Output Strip */}
          <div className="border-b border-slate-200 bg-slate-950 px-6 py-5 text-white sm:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Primary Generated Password
                </div>
                <div className="mt-1.5 overflow-x-auto font-mono text-lg font-semibold tracking-wide text-white sm:text-xl">
                  {primaryPassword}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={generateBatch}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Regenerate</span>
                </button>

                <button
                  type="button"
                  onClick={() => copySingle(primaryPassword, 0)}
                  disabled={!primaryPassword}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-40"
                >
                  {copiedIndex === 0 ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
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
            </div>

            {/* Strength & Entropy Meter */}
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-800/90 pt-3.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-200">
                  <ShieldCheck className="h-4 w-4 text-indigo-400" />
                  {strength.label}
                </span>
                <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full transition-all ${strength.barClass}`}
                    style={{ width: `${strength.pct}%` }}
                  />
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span>
                  Entropy: <strong className="font-mono text-slate-200">{strength.bits} bits</strong>
                </span>
                <span>
                  Est. crack time: <strong className="text-slate-200">{strength.crackTime}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Two-Column Workbench: Controls Left + Batch List Right */}
          <div className="grid gap-0 lg:grid-cols-12">
            {/* Controls */}
            <div className="space-y-5 p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-slate-200">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>Rules &amp; Length</span>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="pass-length" className="font-semibold text-slate-800">
                    Password Length
                  </label>
                  <span className="rounded bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700">
                    {length} chars
                  </span>
                </div>
                <input
                  id="pass-length"
                  type="range"
                  min={6}
                  max={64}
                  value={length}
                  onChange={(e) => setLength(Number(e.target.value))}
                  className="mt-2.5 h-2 w-full cursor-pointer accent-indigo-600"
                />
                <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-400">
                  <span>6</span>
                  <span>24</span>
                  <span>44</span>
                  <span>64</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800">
                  <span>Uppercase (A-Z)</span>
                  <input
                    type="checkbox"
                    checked={upper}
                    onChange={(e) => setUpper(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800">
                  <span>Lowercase (a-z)</span>
                  <input
                    type="checkbox"
                    checked={lower}
                    onChange={(e) => setLower(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800">
                  <span>Numbers (0-9)</span>
                  <input
                    type="checkbox"
                    checked={digits}
                    onChange={(e) => setDigits(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-xs font-medium text-slate-800">
                  <span>Symbols (!@#$)</span>
                  <input
                    type="checkbox"
                    checked={symbols}
                    onChange={(e) => setSymbols(e.target.checked)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                </label>
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-800">
                    Avoid look-alike characters
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Skips 0, O, 1, l, and I to prevent typing mistakes
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={excludeAmbiguous}
                  onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                  className="h-4 w-4 accent-indigo-600"
                />
              </label>

              <div className="flex items-center justify-between pt-1 text-xs">
                <span className="font-semibold text-slate-700">Batch size:</span>
                <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                  {[1, 5, 10].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setBatchCount(count)}
                      className={`rounded-md px-3 py-1 font-semibold transition ${
                        batchCount === count
                          ? "bg-indigo-600 text-white"
                          : "text-slate-600 hover:text-slate-950"
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Batch Output List */}
            <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Generated Batch ({passwords.length})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={copyBatch}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
                    >
                      {copiedAll ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Copied All</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy All</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={downloadTxt}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>.txt</span>
                    </button>
                  </div>
                </div>

                <div className="mt-3 max-h-[340px] space-y-2 overflow-y-auto pr-1">
                  {passwords.map((item, idx) => (
                    <div
                      key={`${idx}-${item.slice(0, 6)}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5"
                    >
                      <span className="min-w-0 flex-1 overflow-x-auto font-mono text-xs font-medium text-slate-900">
                        {item}
                      </span>
                      <button
                        type="button"
                        onClick={() => copySingle(item, idx)}
                        className="shrink-0 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
                      >
                        {copiedIndex === idx ? "Copied" : "Copy"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                Generated locally via Web Crypto (<code className="font-mono">crypto.getRandomValues</code>). Nothing is stored or sent over the network.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
