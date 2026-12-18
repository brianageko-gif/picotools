"use client";

import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Download,
  Code2,
  RotateCcw,
} from "lucide-react";

function encodeBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function decodeBase64Utf8(b64) {
  const cleaned = b64.trim().replace(/\s+/g, "");
  const binary = atob(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export default function Base64UrlTool({ tool }) {
  const [scheme, setScheme] = useState("base64");
  const [direction, setDirection] = useState("encode");
  const [input, setInput] = useState("Hello, Pickotools! UTF-8 ready.");
  const [copied, setCopied] = useState(false);

  const computed = useMemo(() => {
    if (!input) {
      return { output: "", error: "" };
    }
    try {
      if (scheme === "base64") {
        const out =
          direction === "encode"
            ? encodeBase64Utf8(input)
            : decodeBase64Utf8(input);
        return { output: out, error: "" };
      } else {
        const out =
          direction === "encode"
            ? encodeURIComponent(input)
            : decodeURIComponent(input);
        return { output: out, error: "" };
      }
    } catch (err) {
      return {
        output: "",
        error:
          err instanceof Error
            ? err.message
            : "Could not convert input with the selected mode.",
      };
    }
  }, [input, scheme, direction]);

  const metrics = useMemo(() => {
    const encoder = new TextEncoder();
    const inBytes = encoder.encode(input).length;
    const outBytes = encoder.encode(computed.output).length;
    return {
      inChars: input.length,
      inBytes,
      outChars: computed.output.length,
      outBytes,
    };
  }, [input, computed.output]);

  function handleSwap() {
    if (computed.error) return;
    setInput(computed.output);
    setDirection((prev) => (prev === "encode" ? "decode" : "encode"));
  }

  async function handleCopy() {
    if (!computed.output) return;
    try {
      await navigator.clipboard.writeText(computed.output);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function handleDownloadTxt() {
    if (!computed.output) return;
    const blob = new Blob([computed.output], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${scheme}-${direction}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <main className="min-h-[calc(100vh-220px)] bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:px-8">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
                <Code2 className="h-3.5 w-3.5" />
                <span>{tool?.category || "Developer & Data"}</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
                {tool?.name || "Base64 & URL Encoder"}
              </h1>
              <p className="mt-1 text-sm text-slate-600">{tool?.summary}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setScheme("base64")}
                  className={`rounded-md px-3 py-1 font-semibold transition ${
                    scheme === "base64"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-700 hover:text-slate-950"
                  }`}
                >
                  Base64 (UTF-8)
                </button>
                <button
                  type="button"
                  onClick={() => setScheme("url")}
                  className={`rounded-md px-3 py-1 font-semibold transition ${
                    scheme === "url"
                      ? "bg-indigo-600 text-white"
                      : "text-slate-700 hover:text-slate-950"
                  }`}
                >
                  URL Component
                </button>
              </div>

              <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setDirection("encode")}
                  className={`rounded-md px-3 py-1 font-semibold transition ${
                    direction === "encode"
                      ? "bg-slate-950 text-white"
                      : "text-slate-700 hover:text-slate-950"
                  }`}
                >
                  Encode
                </button>
                <button
                  type="button"
                  onClick={() => setDirection("decode")}
                  className={`rounded-md px-3 py-1 font-semibold transition ${
                    direction === "decode"
                      ? "bg-slate-950 text-white"
                      : "text-slate-700 hover:text-slate-950"
                  }`}
                >
                  Decode
                </button>
              </div>
            </div>
          </div>

          {/* Action & Byte Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-6 py-2.5 text-xs sm:px-8">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSwap}
                disabled={!computed.output || Boolean(computed.error)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-40"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                <span>Swap to {direction === "encode" ? "Decode" : "Encode"}</span>
              </button>
              <button
                type="button"
                onClick={() => setInput("")}
                disabled={!input}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Clear</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-slate-500">
              <span>
                In: {metrics.inChars} chars ({metrics.inBytes} B)
              </span>
              <span>
                Out: {metrics.outChars} chars ({metrics.outBytes} B)
              </span>
            </div>
          </div>

          {/* Split Workbench */}
          <div className="grid gap-0 lg:grid-cols-12">
            <div className="p-6 sm:p-8 lg:col-span-6 lg:border-r lg:border-slate-200">
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="encode-input"
                  className="text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  {direction === "encode" ? "Plain Input" : "Encoded Input"}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setInput(
                      scheme === "base64"
                        ? direction === "encode"
                          ? "Hello, Pickotools! UTF-8 ready."
                          : "SGVsbG8sIFBpY290b29scyEgVVRGLTggcmVhZHku"
                        : direction === "encode"
                        ? "https://example.com/search?q=hello world&lang=en"
                        : "https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dhello%20world%26lang%3Den"
                    )
                  }
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-500"
                >
                  Load Sample
                </button>
              </div>
              <textarea
                id="encode-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                rows={13}
                spellCheck={false}
                placeholder="Type or paste text here..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-3.5 font-mono text-xs leading-relaxed text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="flex flex-col justify-between bg-slate-50/60 p-6 sm:p-8 lg:col-span-6">
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {direction === "encode" ? "Encoded Output" : "Decoded Output"}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopy}
                      disabled={!computed.output}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-40"
                    >
                      {copied ? (
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadTxt}
                      disabled={!computed.output}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700 disabled:opacity-40"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>.txt</span>
                    </button>
                  </div>
                </div>

                {computed.error ? (
                  <div className="min-h-[304px] rounded-xl border border-rose-200 bg-rose-50 p-4 font-mono text-xs text-rose-800">
                    {computed.error}
                  </div>
                ) : (
                  <pre className="min-h-[304px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-slate-100">
                    {computed.output || "// Result will appear here"}
                  </pre>
                )}
              </div>

              <div className="mt-4 border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
                Runs locally in your browser using UTF-8 bytes and standard URI component escaping.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
