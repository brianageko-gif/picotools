"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, ArrowRight, ShieldCheck, Zap, FileText, FileStack, Scissors, Image, FileImage, RotateCw, Trash2, Hash, Droplets, ArrowUpDown, FileCode, Crop, Sliders, Braces, Type, KeyRound, Percent, Calculator, Scale, Wrench } from "lucide-react";
import { tools } from "@/data/tools";
import { findBestToolMatch, getSuggestions } from "@/lib/search";
import { trackEvent } from "@/lib/analytics";


function getToolTileStyle(tool) {
  const slug = String(tool?.slug || "").toLowerCase();
  const cat = String(tool?.category || "").toLowerCase();

  if (slug.includes("compress")) return { Icon: Zap, boxClass: "bg-amber-500 text-white", tagClass: "bg-amber-50 text-amber-700" };
  if (slug.includes("merge")) return { Icon: FileStack, boxClass: "bg-rose-600 text-white", tagClass: "bg-rose-50 text-rose-700" };
  if (slug.includes("split")) return { Icon: Scissors, boxClass: "bg-orange-600 text-white", tagClass: "bg-orange-50 text-orange-700" };
  if (slug.includes("pdf-to-jpg") || slug.includes("to-jpg")) return { Icon: FileImage, boxClass: "bg-yellow-500 text-slate-950", tagClass: "bg-yellow-50 text-yellow-800" };
  if (slug.includes("jpg-to-pdf") || slug.includes("photo-resizer") || slug.includes("image")) return { Icon: Image, boxClass: "bg-sky-600 text-white", tagClass: "bg-sky-50 text-sky-700" };
  if (slug.includes("rotate")) return { Icon: RotateCw, boxClass: "bg-violet-600 text-white", tagClass: "bg-violet-50 text-violet-700" };
  if (slug.includes("delete")) return { Icon: Trash2, boxClass: "bg-red-600 text-white", tagClass: "bg-red-50 text-red-700" };
  if (slug.includes("page-number")) return { Icon: Hash, boxClass: "bg-indigo-600 text-white", tagClass: "bg-indigo-50 text-indigo-700" };
  if (slug.includes("watermark")) return { Icon: Droplets, boxClass: "bg-cyan-600 text-white", tagClass: "bg-cyan-50 text-cyan-700" };
  if (slug.includes("reorder")) return { Icon: ArrowUpDown, boxClass: "bg-teal-600 text-white", tagClass: "bg-teal-50 text-teal-700" };
  if (slug.includes("extract") || slug.includes("word")) return { Icon: FileText, boxClass: "bg-blue-600 text-white", tagClass: "bg-blue-50 text-blue-700" };
  if (slug.includes("crop")) return { Icon: Crop, boxClass: "bg-fuchsia-600 text-white", tagClass: "bg-fuchsia-50 text-fuchsia-700" };
  if (slug.includes("metadata")) return { Icon: Sliders, boxClass: "bg-slate-700 text-white", tagClass: "bg-slate-100 text-slate-700" };
  if (slug.includes("json")) return { Icon: Braces, boxClass: "bg-emerald-600 text-white", tagClass: "bg-emerald-50 text-emerald-700" };
  if (slug.includes("base64") || slug.includes("url")) return { Icon: FileCode, boxClass: "bg-purple-600 text-white", tagClass: "bg-purple-50 text-purple-700" };
  if (slug.includes("password")) return { Icon: KeyRound, boxClass: "bg-rose-700 text-white", tagClass: "bg-rose-50 text-rose-700" };
  if (slug.includes("percentage")) return { Icon: Percent, boxClass: "bg-lime-600 text-white", tagClass: "bg-lime-50 text-lime-700" };
  if (slug.includes("tax") || slug.includes("salary") || slug.includes("paye") || slug.includes("calculator")) return { Icon: Calculator, boxClass: "bg-green-700 text-white", tagClass: "bg-green-50 text-green-700" };
  if (slug.includes("unit")) return { Icon: Scale, boxClass: "bg-amber-600 text-white", tagClass: "bg-amber-50 text-amber-700" };
  if (cat.includes("pdf")) return { Icon: FileText, boxClass: "bg-red-600 text-white", tagClass: "bg-red-50 text-red-700" };
  return { Icon: Wrench, boxClass: "bg-indigo-600 text-white", tagClass: "bg-indigo-50 text-indigo-700" };
}

export default function HomeClient() {
  const storeTools = tools.filter((t) => !t.hideFromStore);
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [noMatchMessage, setNoMatchMessage] = useState("");

  const suggestions = getSuggestions(query, tools);

  function navigateToMatch(tool, presetId, source, rawQuery = "") {
    setNoMatchMessage("");
    trackEvent("tool_input_started", {
      tool_slug: tool.slug,
      source,
    });

    const params = new URLSearchParams();
    if (presetId) {
      params.set("preset", presetId);
    }
    if (rawQuery) {
      params.set("q", rawQuery);
    }

    const qs = params.toString();
    router.push(qs ? `/tools/${tool.slug}?${qs}` : `/tools/${tool.slug}`);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    const trimmed = query.trim();

    if (!trimmed) {
      setNoMatchMessage("Enter what you need—such as '100kb photo', 'passport', or 'signature'.");
      return;
    }

    const match = findBestToolMatch(trimmed, tools);

    if (!match) {
      setNoMatchMessage(
        `No direct match for "${trimmed}" yet. Choose a tool from the store below.`
      );
      trackEvent("tool_error_occurred", {
        tool_slug: "home-search",
        reason: "no_match",
      });
      return;
    }

    navigateToMatch(match.tool, match.presetId, "home_search", trimmed);
  }

  return (
    <main className="min-h-[calc(100vh-140px)] bg-slate-50 text-slate-900">
      {/* Hero & Direct Search */}
      <section className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto max-w-5xl px-4 py-14 sm:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold tracking-wide text-indigo-700">
              PICKOTOOLS
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">
              Find the right tool fast. Go straight to work.
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Focused browser utilities with dedicated workspaces and local processing—built to solve specific tasks without clutter.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 flex flex-col gap-3 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    if (noMatchMessage) setNoMatchMessage("");
                  }}
                  placeholder="Try '100kb photo', 'passport', or 'signature'..."
                  aria-label="Search for a tool"
                  className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pl-11 pr-4 text-sm text-slate-950 shadow-xs placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-500"
              >
                <span>Open Tool</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <div className="mt-4 flex justify-center">
              <Link
                href="/store"
                className="inline-flex items-center gap-2 rounded-xl border border-amber-900/20 bg-amber-950/10 px-5 py-2.5 text-sm font-semibold text-amber-950 shadow-2xs backdrop-blur-xs transition hover:bg-amber-950/15"
              >
                <span>Open Store</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {suggestions.length > 0 && (
              <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-500">
                <span>Quick jump:</span>
                {suggestions.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() =>
                      navigateToMatch(item.tool, item.presetId, "home_suggestion")
                    }
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            {noMatchMessage && (
              <p className="mt-3 text-xs font-medium text-amber-700">
                {noMatchMessage}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Zap className="h-3.5 w-3.5 text-indigo-600" />
                Direct tool routing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600" />
                Runs in your browser
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Tools Store */}
      <section
        aria-label="Tools store"
        className="mx-auto max-w-5xl px-4 py-12"
      >
        <div className="flex flex-col gap-1 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-950">
              Tools Store
            </h2>
            <p className="text-xs text-slate-600 sm:text-sm">
              Browse available tools—each opens in its own dedicated workspace.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {storeTools.length} {storeTools.length === 1 ? "tool" : "tools"} ready
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {storeTools.map((tool) => {
            const { Icon, boxClass, tagClass } = getToolTileStyle(tool);
            return (
              <Link
                key={tool.slug}
                href={`/tools/${tool.slug}`}
                className="group flex aspect-square flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-2xs transition hover:-translate-y-0.5 hover:border-blue-500 hover:shadow-md"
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
                  <h3 className="line-clamp-1 text-base font-bold text-slate-900 group-hover:text-blue-600">
                    {tool.shortName || tool.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-xs leading-relaxed text-slate-600">
                    {tool.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] font-semibold text-blue-600">
                  <span>Open tool</span>
                  <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </main>
  );
}
