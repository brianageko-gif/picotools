"use client";

import { useMemo, useState } from "react";
import {
  Copy,
  Check,
  Trash2,
  FileText,
  Sparkles,
  Type,
} from "lucide-react";

const STOP_WORDS = new Set([
  "the", "and", "for", "are", "but", "not", "you", "all", "can", "had",
  "her", "was", "one", "our", "out", "day", "get", "has", "him", "his",
  "how", "man", "new", "now", "old", "see", "two", "way", "who", "boy",
  "did", "its", "let", "put", "say", "she", "too", "use", "with", "have",
  "this", "will", "your", "from", "they", "been", "were", "said", "each",
  "which", "their", "time", "if", "up", "about", "into", "than", "them",
  "only", "other", "some", "so", "these", "would", "make", "like", "then",
  "what", "when", "where", "why", "who", "as", "at", "by", "in", "of",
  "on", "or", "to", "is", "it", "be", "an", "a",
]);

const LENGTH_TARGETS = [
  { label: "Meta / Summary (~155 chars)", unit: "chars", max: 155 },
  { label: "Short Social Post (280 chars)", unit: "chars", max: 280 },
  { label: "Short Essay (500 words)", unit: "words", max: 500 },
  { label: "Long Article (1,500 words)", unit: "words", max: 1500 },
];

function toTitleCase(input) {
  return input.replace(
    /\w\S*/g,
    (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
  );
}

export default function WordCounter({ tool }) {
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);
  const [statusNote, setStatusNote] = useState("");

  const analysis = useMemo(() => {
    const trimmed = text.trim();
    const wordsList = trimmed ? trimmed.split(/\s+/) : [];
    const words = wordsList.length;
    const characters = text.length;
    const charactersNoSpaces = text.replace(/\s+/g, "").length;
    const lines = text.length === 0 ? 0 : text.split(/\r\n|\r|\n/).length;
    const sentences = trimmed
      ? text
          .split(/[.!?]+(?=\s|$)/)
          .map((s) => s.trim())
          .filter(Boolean).length
      : 0;
    const paragraphs = trimmed
      ? text
          .split(/\n\s*\n/)
          .map((p) => p.trim())
          .filter(Boolean).length
      : 0;

    const readingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200));
    const speakingMinutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 130));
    const avgWordsPerSentence =
      sentences > 0 ? (words / sentences).toFixed(1) : "0.0";

    const freqMap = new Map();
    for (const rawWord of wordsList) {
      const clean = rawWord
        .toLowerCase()
        .replace(/^[^a-z0-9']+|[^a-z0-9']+$/gi, "");
      if (clean.length < 3 || STOP_WORDS.has(clean)) continue;
      freqMap.set(clean, (freqMap.get(clean) || 0) + 1);
    }

    const topWords = Array.from(freqMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    return {
      words,
      characters,
      charactersNoSpaces,
      lines,
      sentences,
      paragraphs,
      readingMinutes,
      speakingMinutes,
      avgWordsPerSentence,
      topWords,
    };
  }, [text]);

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function cleanExtraSpaces() {
    if (!text) return;
    const cleaned = text
      .replace(/[ \t]+/g, " ")
      .replace(/ ?\n ?/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    setText(cleaned);
    setStatusNote("Cleaned extra spaces and blank lines.");
  }

  function applyCaseTransform(mode) {
    if (!text) return;
    if (mode === "upper") {
      setText(text.toUpperCase());
      setStatusNote("Converted text to UPPERCASE.");
    } else if (mode === "lower") {
      setText(text.toLowerCase());
      setStatusNote("Converted text to lowercase.");
    } else if (mode === "title") {
      setText(toTitleCase(text));
      setStatusNote("Converted text to Title Case.");
    }
  }

  function handleClear() {
    setText("");
    setStatusNote("");
  }

  return (
    <main className="min-h-[calc(100vh-220px)] bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Header */}
          <div className="border-b border-slate-200 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-indigo-700">
              <FileText className="h-3.5 w-3.5" />
              <span>{tool?.category || "Text & Writing"}</span>
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
              {tool?.name || "Word Counter"}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{tool?.summary}</p>
          </div>

          {/* Metric Strip */}
          <div className="grid grid-cols-2 gap-3 border-b border-slate-200 bg-slate-50/70 px-6 py-4 sm:grid-cols-4 lg:grid-cols-8 sm:px-8">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Words
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                {analysis.words.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Chars
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                {analysis.characters.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                No Spaces
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                {analysis.charactersNoSpaces.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Sentences
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                {analysis.sentences.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Paragraphs
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                {analysis.paragraphs.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Lines
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                {analysis.lines.toLocaleString()}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Read Time
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-indigo-700">
                {analysis.readingMinutes} min
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Speak Time
              </div>
              <div className="mt-1 font-mono text-lg font-bold text-slate-950">
                {analysis.speakingMinutes} min
              </div>
            </div>
          </div>

          {/* Transform & Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-6 py-3 sm:px-8">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Type className="h-3.5 w-3.5" />
                Case:
              </span>
              <button
                type="button"
                onClick={() => applyCaseTransform("upper")}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
              >
                UPPER
              </button>
              <button
                type="button"
                onClick={() => applyCaseTransform("lower")}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
              >
                lower
              </button>
              <button
                type="button"
                onClick={() => applyCaseTransform("title")}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
              >
                Title Case
              </button>
              <button
                type="button"
                onClick={cleanExtraSpaces}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition hover:border-indigo-400 hover:text-indigo-700"
              >
                <Sparkles className="h-3 w-3" />
                <span>Clean Spaces</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                disabled={!text}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-950 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-600 disabled:opacity-40"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={handleClear}
                disabled={!text}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          {/* Split Editor + Benchmarks/Top Words */}
          <div className="grid gap-0 lg:grid-cols-12">
            <div className="p-6 sm:p-8 lg:col-span-7 lg:border-r lg:border-slate-200">
              <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                <label
                  htmlFor="word-counter-textarea"
                  className="font-bold uppercase tracking-wider text-slate-500"
                >
                  Text Editor
                </label>
                <span>Avg sentence: {analysis.avgWordsPerSentence} words</span>
              </div>
              <textarea
                id="word-counter-textarea"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (statusNote) setStatusNote("");
                }}
                rows={13}
                placeholder="Paste or type your draft, essay, script, or caption here..."
                className="w-full rounded-xl border border-slate-300 bg-slate-50/60 p-4 text-sm leading-relaxed text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none"
              />
              {statusNote && (
                <div className="mt-2 text-xs font-medium text-indigo-700">
                  {statusNote}
                </div>
              )}
            </div>

            <div className="space-y-6 bg-slate-50/60 p-6 sm:p-8 lg:col-span-5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Length Benchmarks
                </div>
                <div className="mt-3 space-y-3">
                  {LENGTH_TARGETS.map((t) => {
                    const currentVal =
                      t.unit === "chars" ? analysis.characters : analysis.words;
                    const pct = Math.min(100, Math.round((currentVal / t.max) * 100));
                    const over = currentVal > t.max;
                    return (
                      <div key={t.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-slate-700">
                            {t.label}
                          </span>
                          <span
                            className={`font-mono font-semibold ${
                              over ? "text-rose-600" : "text-slate-600"
                            }`}
                          >
                            {currentVal.toLocaleString()} / {t.max.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                          <div
                            className={`h-full transition-all ${
                              over ? "bg-rose-500" : "bg-indigo-600"
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Top Keywords (3+ letters)
                </div>
                {analysis.topWords.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {analysis.topWords.map(([word, count]) => (
                      <span
                        key={word}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                      >
                        <span>{word}</span>
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-600">
                          {count}
                        </span>
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">
                    Start typing to see frequently used words.
                  </p>
                )}
              </div>

              <div className="border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
                All counts and text transforms run locally in your browser.
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
