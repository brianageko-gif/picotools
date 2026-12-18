"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  COUNTRIES,
  COUNTRY_LIST,
  SLUG_TO_COUNTRY,
  PERIODS,
  solveGross,
} from "@/lib/payroll";
import { trackEvent } from "@/lib/analytics";

function defaultsFor(country) {
  const o = {};
  for (const x of country.extras) {
    o[x.key] = x.type === "select" ? x.options[0].value : false;
  }
  return o;
}

export default function SalaryTaxCalculator({ tool }) {
  const code = SLUG_TO_COUNTRY[tool.slug] || "KE";
  return <Calculator key={code} code={code} tool={tool} />;
}

function Calculator({ code, tool }) {
  const router = useRouter();
  const country = COUNTRIES[code];
  const [mode, setMode] = useState("gross");
  const [period, setPeriod] = useState(country.defaultPeriod);
  const [amount, setAmount] = useState(String(country.defaultAmount));
  const [other, setOther] = useState("");
  const [opts, setOpts] = useState(() => defaultsFor(country));
  const [copied, setCopied] = useState(false);

  const n = PERIODS[period].n;
  const fmt = useMemo(
    () =>
      new Intl.NumberFormat(country.locale, {
        style: "currency",
        currency: country.currency,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
    [country]
  );
  const money = (v) => fmt.format(v || 0);

  const value = Number(amount) || 0;
  const otherAnnual = (Number(other) || 0) * n;

  const result = useMemo(() => {
    const valueAnnual = value * n;
    const gross =
      mode === "gross"
        ? valueAnnual
        : solveGross(valueAnnual + otherAnnual, country.calc, opts);
    return { gross, ...country.calc(gross, opts) };
  }, [value, n, mode, otherAnnual, opts, country]);

  const netAnnual = result.net - otherAnnual;
  const per = (annual) => annual / n;

  function changeCountry(next) {
    trackEvent("country_changed", { tool_slug: tool.slug, preset_id: next });
    router.push("/tools/" + COUNTRIES[next].slug);
  }

  async function copySummary() {
    const lines = ["Gross: " + money(per(result.gross)) + " " + PERIODS[period].label.toLowerCase()];
    result.items.forEach((i) => lines.push(i.label + ": " + money(per(i.amount))));
    if (otherAnnual > 0) lines.push("Other deductions: " + money(per(otherAnnual)));
    lines.push("Net pay: " + money(per(netAnnual)));
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      trackEvent("tool_result_exported", { tool_slug: tool.slug, preset_id: code });
    } catch {}
  }

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-base focus:border-indigo-600 focus:outline-none";
  const pill = (active) =>
    "rounded-lg border px-3.5 py-2 text-xs font-semibold transition " +
    (active
      ? "border-indigo-600 bg-indigo-600 text-white"
      : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400");

  return (
    <main className="bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <span className="inline-block rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
            {tool.shortName}
          </span>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            {tool.name}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{tool.summary}</p>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="country" className="mb-1 block text-xs font-medium text-slate-600">
                Country
              </label>
              <select
                id="country"
                value={code}
                onChange={(e) => changeCountry(e.target.value)}
                className={inputClass}
              >
                {COUNTRY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="mb-1 block text-xs font-medium text-slate-600">Pay period</span>
              <div className="flex flex-wrap gap-2">
                {Object.entries(PERIODS).map(([key, p]) => (
                  <button key={key} type="button" onClick={() => setPeriod(key)} className={pill(period === key)}>
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            {[
              ["gross", "Gross to Net"],
              ["net", "Net to Gross"],
            ].map(([key, label]) => (
              <button key={key} type="button" onClick={() => setMode(key)} className={pill(mode === key)}>
                {label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="amount" className="mb-1 block text-xs font-medium text-slate-600">
                {mode === "gross" ? "Gross salary" : "Take-home pay wanted"} ({country.currency}, {PERIODS[period].label.toLowerCase()})
              </label>
              <input
                id="amount"
                type="number"
                inputMode="decimal"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="other" className="mb-1 block text-xs font-medium text-slate-600">
                Other deductions, such as loans or savings ({country.currency}, optional)
              </label>
              <input
                id="other"
                type="number"
                inputMode="decimal"
                min="0"
                value={other}
                onChange={(e) => setOther(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {country.extras.map((x) =>
            x.type === "select" ? (
              <div key={x.key}>
                <label htmlFor={x.key} className="mb-1 block text-xs font-medium text-slate-600">
                  {x.label}
                </label>
                <select
                  id={x.key}
                  value={opts[x.key]}
                  onChange={(e) => setOpts({ ...opts, [x.key]: e.target.value })}
                  className={inputClass}
                >
                  {x.options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <label key={x.key} className="flex items-start gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={Boolean(opts[x.key])}
                  onChange={(e) => setOpts({ ...opts, [x.key]: e.target.checked })}
                  className="mt-0.5"
                />
                <span>{x.label}</span>
              </label>
            )
          )}
        </div>

        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-700">
            Take-home pay {PERIODS[period].label.toLowerCase()}
          </div>
          <div className="mt-1 text-3xl font-bold text-slate-950">{money(per(netAnnual))}</div>
          {mode === "net" && (
            <div className="mt-1 text-sm text-slate-700">
              Gross salary needed: <strong>{money(per(result.gross))}</strong> {PERIODS[period].label.toLowerCase()}
            </div>
          )}
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
            <span>Year: {money(netAnnual)}</span>
            <span>Month: {money(netAnnual / 12)}</span>
            <span>Week: {money(netAnnual / 52)}</span>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="px-4 py-2.5 text-slate-800">Gross salary</td>
                <td className="px-4 py-2.5 text-right font-mono">{money(per(result.gross))}</td>
              </tr>
              {result.items.map((item) => (
                <tr key={item.label} className="border-b border-slate-100">
                  <td className="px-4 py-2.5 text-slate-800">{item.label}</td>
                  <td className="px-4 py-2.5 text-right font-mono">-{money(per(item.amount))}</td>
                </tr>
              ))}
              {otherAnnual > 0 && (
                <tr className="border-b border-slate-100">
                  <td className="px-4 py-2.5 text-slate-800">Other deductions</td>
                  <td className="px-4 py-2.5 text-right font-mono">-{money(per(otherAnnual))}</td>
                </tr>
              )}
              <tr className="bg-slate-50">
                <td className="px-4 py-3 font-semibold text-slate-950">Net pay</td>
                <td className="px-4 py-3 text-right font-mono font-semibold text-slate-950">
                  {money(per(netAnnual))}
                </td>
              </tr>
              {result.info.map((row) => (
                <tr key={row.label} className="border-t border-slate-100">
                  <td className="px-4 py-2 text-xs text-slate-500">{row.label}</td>
                  <td className="px-4 py-2 text-right font-mono text-xs text-slate-500">
                    {money(per(row.amount))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={copySummary}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            {copied ? "Copied" : "Copy summary"}
          </button>
          <span className="text-xs text-slate-500">
            Estimate only. Rates last verified {country.verified}.
          </span>
        </div>

        <ul className="list-disc space-y-1 pl-5 text-xs text-slate-500">
          {country.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </div>
    </main>
  );
}
