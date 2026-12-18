"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Braces,
  Minimize2,
  RotateCcw,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const SAMPLE_JSON = `{
  "app": "Pickotools",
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
  const [status, setStatus] = useState({
    type: "ok",
    message: "Valid JSON formatted.",
  });
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const rawChars = input.length;
    const outChars = output.length;
    const outLines = output ? output.split(/\r\n|\r|\n/).length : 0;
    return { rawChars, outChars, outLines };
  }, [input, output]);

  function handleFormat(spaces = indent) {
    try {
      const parsed = JSON.parse(input);
      const formatted = JSON.stringify(parsed, null, spaces);
      setOutput(formatted);
      setStatus({
        type: "ok",
        message: `Valid JSON formatted with ${spaces}-space indentation.`,
      });
      trackEvent("tool_output_generated", {
        tool_slug: tool.slug,
        action: "format",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Invalid JSON syntax.",
      });
      trackEvent("tool_error_occurred", {
        tool_slug: tool.slug,
        reason: "invalid_json",
      });
    }
  }

  function handleMinify() {
    try {
      const parsed = JSON.parse(input);
      const minified = JSON.stringify(parsed);
      setOutput(minified);
      setStatus({
        type: "ok",
        message: "Valid JSON minified into a single line.",
      });
      trackEvent("tool_output_generated", {
        tool_slug: tool.slug,
        action: "minify",
      });
    } catch (err) {
      setStatus({
        type: "error",
        message: err instanceof Error ? err.message : "Invalid JSON syntax.",
      });
      trackEvent("tool_error_occurred", {
        tool_slug: tool.slug,
        reason: "invalid_json",
      });
    }
  }

  async function handleCopy() {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus({
        type: "error",
        message: "Could not copy automatically—select and copy manually.",
      });
    }
  }

  return (
    <main className="min-h-[calc(100vh-220px)] bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Header Bar */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <Braces className="h-3.5 w-3.5" />
                <span>{tool?.category || "Developer & Data"}</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                {tool?.name || "JSON Formatter"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{tool?.summary}</p>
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
                      : "border-slate-300 bg-slate-50 text-slate-700 hover:border-indigo-400"
                  }`}
                >
                  {spaces} Spaces
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleFormat(indent)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600"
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

          {/* Status & Size Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-6 py-2.5 text-xs sm:px-8">
            <span
              className={`font-semibold ${
                status.type === "ok" ? "text-emerald-700" : "text-rose-700"
              }`}
            >
              {status.message}
            </span>
            <div className="flex items-center gap-4 font-mono text-[11px] text-slate-500">
              <span>Input: {stats.rawChars.toLocaleString()} chars</span>
              <span>Output: {stats.outChars.toLocaleString()} chars</span>
              <span>Lines: {stats.outLines.toLocaleString()}</span>
            </div>
          </div>

          {/* Split Editor Workbench */}
          <div className="grid gap-0 lg:grid-cols-12">
            <div className="p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-slate-200">
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="json-input"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Raw JSON Input
                </label>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setInput(SAMPLE_JSON);
                      setOutput(
                        JSON.stringify(JSON.parse(SAMPLE_JSON), null, indent)
                      );
                      setStatus({ type: "ok", message: "Loaded sample JSON." });
                    }}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                  >
                    Sample
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInput("");
                      setOutput("");
                      setStatus({ type: "ok", message: "Cleared input." });
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>
              <textarea
                id="json-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={15}
                spellCheck={false}
                placeholder='Paste JSON like {"key": "value"}...'
                className="w-full rounded-xl border border-slate-300 bg-slate-50/70 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-between bg-slate-50/60 p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Formatted Output
                  </span>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
                  >
                    {copied ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copied ? "Copied" : "Copy"}</span>
                  </button>
                </div>
                <pre className="min-h-[346px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                  {output || "// Output will appear here"}
                </pre>
              </div>

              <div className="mt-4 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
                Validated and formatted locally in your browser. Nothing is sent over the network.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
