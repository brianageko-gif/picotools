"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  ArrowRight,
  ArrowLeft,
  Zap,
  FileText,
  FileStack,
  Scissors,
  Image,
  FileImage,
  RotateCw,
  Trash2,
  Hash,
  Droplets,
  ArrowUpDown,
  FileCode,
  Crop,
  Sliders,
  Braces,
  KeyRound,
  Percent,
  Calculator,
  Scale,
  Wrench,
  X,
} from "lucide-react";
import { tools } from "@/data/tools";
import { findBestToolMatch } from "@/lib/search";
import { trackEvent } from "@/lib/analytics";

function getStoreTileStyle(tool) {
  const slug = String(tool?.slug || "").toLowerCase();
  const cat = String(tool?.category || "").toLowerCase();

  if (slug.includes("compress")) return { Icon: Zap, boxClass: "bg-amber-500 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("merge")) return { Icon: FileStack, boxClass: "bg-rose-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("split")) return { Icon: Scissors, boxClass: "bg-orange-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("pdf-to-jpg") || slug.includes("to-jpg")) return { Icon: FileImage, boxClass: "bg-yellow-500 text-slate-950", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("jpg-to-pdf") || slug.includes("photo-resizer") || slug.includes("image")) return { Icon: Image, boxClass: "bg-sky-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("rotate")) return { Icon: RotateCw, boxClass: "bg-violet-700 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("delete")) return { Icon: Trash2, boxClass: "bg-red-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("page-number")) return { Icon: Hash, boxClass: "bg-indigo-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("watermark")) return { Icon: Droplets, boxClass: "bg-cyan-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("reorder")) return { Icon: ArrowUpDown, boxClass: "bg-teal-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("extract") || slug.includes("word")) return { Icon: FileText, boxClass: "bg-blue-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("crop")) return { Icon: Crop, boxClass: "bg-fuchsia-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("metadata")) return { Icon: Sliders, boxClass: "bg-slate-800 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("json")) return { Icon: Braces, boxClass: "bg-emerald-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("base64") || slug.includes("url")) return { Icon: FileCode, boxClass: "bg-purple-700 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("password")) return { Icon: KeyRound, boxClass: "bg-rose-700 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("percentage")) return { Icon: Percent, boxClass: "bg-lime-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("tax") || slug.includes("salary") || slug.includes("paye") || slug.includes("calculator")) return { Icon: Calculator, boxClass: "bg-green-700 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (slug.includes("unit")) return { Icon: Scale, boxClass: "bg-amber-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  if (cat.includes("pdf")) return { Icon: FileText, boxClass: "bg-red-600 text-white", tagClass: "bg-purple-100 text-purple-900" };
  return { Icon: Wrench, boxClass: "bg-purple-800 text-white", tagClass: "bg-purple-100 text-purple-900" };
}

export default function StorePage() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const storeTools = useMemo(() => tools.filter((t) => !t.hideFromStore), []);

  // Build sub-store categories dynamically from tools data
  const categories = useMemo(() => {
    const counts = new Map();
    for (const t of storeTools) {
      const cat = t.category || "Utilities";
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return [
      { name: "All", count: storeTools.length },
      ...Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1]) // largest groups (like PDF Tools) first
        .map(([name, count]) => ({ name, count })),
    ];
  }, [storeTools]);

  const filteredTools = useMemo(() => {
    const base =
      selectedCategory === "All"
        ? storeTools
        : storeTools.filter((t) => (t.category || "Utilities") === selectedCategory);

    const q = query.trim().toLowerCase();
    if (!q) return base;

    const matched = base.filter((tool) => {
      const haystack = [
        tool.name,
        tool.shortName,
        tool.slug,
        tool.category,
        tool.summary,
        ...(Array.isArray(tool.keywords) ? tool.keywords : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return q.split(/\s+/).every((token) => haystack.includes(token));
    });

    if (matched.length > 0) return matched;

    const best = findBestToolMatch(q, base);
    return best?.tool ? [best.tool] : [];
  }, [query, selectedCategory, storeTools]);

  return (
    <main className="min-h-screen bg-gradient-to-b from-purple-700 via-purple-600 to-purple-800 text-slate-900">
      <h1 className="text-3xl font-bold tracking-tight">Pickotools Store</h1>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {/* Top row: Back button + Narrow search bar */}
        <header className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to home"
            className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-purple-200 bg-white px-3.5 text-xs font-semibold text-purple-950 shadow-2xs transition hover:bg-purple-50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </Link>

          <div className="relative w-48 sm:w-64 md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-purple-900/70" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                selectedCategory === "All"
                  ? "Search tools..."
                  : `Search in ${selectedCategory}...`
              }
              aria-label="Search tools"
              className="h-10 w-full rounded-xl border border-purple-200 bg-white pl-9 pr-8 text-xs font-medium text-slate-900 placeholder:text-slate-500 shadow-2xs focus:border-purple-300 focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </header>

        {/* Sub-store category filter pills */}
        <nav
          aria-label="Tool categories"
          className="mt-5 flex flex-wrap items-center gap-2"
        >
          {categories.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-white text-purple-950 shadow-sm"
                    : "border border-white/25 bg-white/15 text-white hover:bg-white/25"
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active
                      ? "bg-purple-100 text-purple-900"
                      : "bg-white/20 text-white"
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </nav>

        {/* Square Tool Cards on White Background */}
        {filteredTools.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-purple-200 bg-white p-10 text-center text-slate-900 shadow-xs">
            <p className="text-sm font-semibold">
              No tools matched &ldquo;{query}&rdquo;
              {selectedCategory !== "All" ? ` in ${selectedCategory}` : ""}.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("All");
              }}
              className="mt-3 inline-flex items-center rounded-lg bg-purple-700 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-800"
            >
              Show all tools
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredTools.map((tool) => {
              const { Icon, boxClass, tagClass } = getStoreTileStyle(tool);
              return (
                <Link
                  key={tool.slug}
                  href={`/tools/${tool.slug}`}
                  onClick={() =>
                    trackEvent("tool_input_started", {
                      tool_slug: tool.slug,
                      source: `store_${selectedCategory.toLowerCase().replace(/\s+/g, "_")}`,
                    })
                  }
                  className="group flex aspect-square flex-col justify-between rounded-2xl border border-purple-200/80 bg-white p-5 text-slate-900 shadow-xs transition hover:-translate-y-0.5 hover:border-white hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-2xs transition group-hover:scale-105 ${boxClass}`}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <span
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${tagClass}`}
                    >
                      {tool.category || "Tool"}
                    </span>
                  </div>

                  <div className="my-auto pt-3">
                    <h2 className="line-clamp-1 text-base font-bold text-slate-950 group-hover:text-purple-800">
                      {tool.shortName || tool.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                      {tool.summary}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-semibold text-purple-800">
                    <span>Open tool</span>
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
