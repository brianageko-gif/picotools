"use client";

import { useState } from "react";
import { Check, Copy, Braces, Minimize2 } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const SAMPLE_JSON = `{
  "app": "Picotools",
  "mode": "local-first",
  "features": ["fast-search", "dedicated-workspace", "static-export"],
  "active": true
}`;

export default function JsonFormatter({ tool }) {
  const [input, setInput] = useState(SAMPLE_JSON);
  const [output, setOutput] = useState(() => {
    try {
      return JSON.stringify(JSON.parse(SAMPLE_JSON), null, 2);
    } catch {
      return "";
    }
  });
  const [indent, setIndent] = useState(2);
  const [status, setStatus] = useState({ type: "ok", message: "Valid JSON formatted." });
  const [copied, setCopied] = useState(false);

  function handleFormat(spaces = indent) {
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, spaces);
      setOutput(formatted);
      setStatus({ type: "ok", message: `Formatted with ${spaces}-space indentation.` });
      trackEvent("tool_output_generated", { tool_slug: tool.slug, action: "format" });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Invalid JSON syntax.",
      });
      trackEvent("tool_error_occurred", { tool_slug: tool.slug, reason: "invalid_json" });
    }
  }

  function handleMinify() {
    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setOutput(minified);
      setStatus({ type: "ok", message: "Minified into a single line." });
      trackEvent("tool_output_generated", { tool_slug: tool.slug, action: "minify" });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Invalid JSON syntax.",
      });
      trackEvent("tool_error_occurred", { tool_slug: tool.slug, reason: "invalid_json" });
    }
  }

  async function handleCopy() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus({ type: "error", message: "Could not copy automatically—select and copy manually." });
    }
  }

  return (
    <main className="bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="inline-block rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
              {tool.shortName}
            </span>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              {tool.name}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{tool.summary}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[2, 4].map((spaces) => (
              <button
                key={spaces}
                type="button"
                onClick={() => {
                  setIndent(spaces);
                  handleFormat(spaces);
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                  indent === spaces
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-indigo-400"
                }`}
              >
                {spaces} Spaces
              </button>
            ))}
            <button
              type="button"
              onClick={() => handleFormat(indent)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
            >
              <Braces className="h-3.5 w-3.5" />
              <span>Format</span>
            </button>
            <button
              type="button"
              onClick={handleMinify}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:border-indigo-400"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Minify</span>
            </button>
          </div>
        </div>

        <div
          className={`rounded-xl border px-4 py-2.5 text-xs font-medium ${
            status.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {status.message}
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="json-input" className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Raw JSON Input
              </label>
              <button
                type="button"
                onClick={() => {
                  setInput("");
                  setOutput("");
                  setStatus({ type: "ok", message: "Cleared input." });
                }}
                className="text-xs font-medium text-slate-500 hover:text-slate-900"
              >
                Clear
              </button>
            </div>
            <textarea
              id="json-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={15}
              spellCheck={false}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Formatted Output
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:text-indigo-700"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
            <pre className="min-h-[346px] overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-3 font-mono text-xs leading-relaxed text-slate-100">
              {output || "// Output will appear here"}
            </pre>
          </div>
        </div>
      </div>
    </main>
  );
}
