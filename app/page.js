"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, ArrowRight, ShieldCheck, Zap } from "lucide-react";
import { tools } from "@/data/tools";
import { findBestToolMatch, getSuggestions } from "@/lib/search";
import { trackEvent } from "@/lib/analytics";

export default function HomePage() {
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
              PICOTOOLS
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
            {tools.length} {tools.length === 1 ? "tool" : "tools"} ready
          </span>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <Link
              key={tool.slug}
              href={`/tools/${tool.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-700">
                    {tool.category || "Utility"}
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-600" />
                </div>

                <h3 className="mt-4 text-lg font-semibold text-slate-950 group-hover:text-indigo-700">
                  {tool.shortName || tool.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {tool.summary}
                </p>
              </div>

              <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-semibold text-indigo-600">
                <span>Open workspace</span>
                <span>→</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
