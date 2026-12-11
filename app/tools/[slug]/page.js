import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { tools } from "@/data/tools";
import FormPhotoResizer from "@/components/tools/FormPhotoResizer";
import JsonFormatter from "@/components/tools/JsonFormatter";

const COMPONENT_MAP = {
  "form-photo-resizer": FormPhotoResizer,
  "json-formatter": JsonFormatter,
};

export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tool = tools.find((item) => item.slug === slug);
  if (!tool) {
    return { title: "Tool Not Found" };
  }
  return {
    title: `${tool.name} (${tool.shortName})`,
    description: tool.summary,
  };
}

export default async function ToolPage({ params }) {
  const { slug } = await params;
  const tool = tools.find((item) => item.slug === slug);
  const ToolComponent = tool ? COMPONENT_MAP[tool.slug] : null;

  if (!tool || !ToolComponent) {
    notFound();
  }

  const otherTools = tools.filter((item) => item.slug !== tool.slug);

  return (
    <>
      <div className="border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Picotools Store</span>
          </Link>
          <span className="font-medium text-slate-400">
            {tool.category || "Browser Utility"}
          </span>
        </div>
      </div>

      <ToolComponent tool={tool} />

      <section className="border-t border-slate-200 bg-white px-4 py-10 text-slate-800">
        <div className="mx-auto max-w-4xl space-y-8">
          <div>
            <h2 className="mb-2 text-lg font-bold text-slate-950">
              How to Use {tool.shortName}
            </h2>
            <ol className="list-decimal space-y-1.5 pl-5 text-sm text-slate-600">
              {(tool.steps || []).map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>

          {(tool.faq || []).length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-bold text-slate-950">
                Common Questions
              </h2>
              <div className="space-y-3">
                {tool.faq.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="text-sm font-semibold text-slate-950">
                      {item.q}
                    </div>
                    <div className="mt-1 text-sm text-slate-600">{item.a}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {otherTools.length > 0 && (
            <div>
              <h2 className="mb-3 text-lg font-bold text-slate-950">
                Other Tools in the Store
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {otherTools.map((other) => (
                  <Link
                    key={other.slug}
                    href={`/tools/${other.slug}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4 transition hover:border-indigo-300 hover:bg-white"
                  >
                    <div>
                      <div className="text-sm font-semibold text-slate-950">
                        {other.shortName || other.name}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-600">
                        {other.summary}
                      </div>
                    </div>
                    <ArrowRight className="ml-3 h-4 w-4 shrink-0 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="text-sm font-semibold text-slate-950">
                Want to see every available utility?
              </div>
              <div className="mt-0.5 text-xs text-slate-600">
                Return to the Picotools store or search directly for a task.
              </div>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-600"
            >
              <span>Browse Store</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="text-xs text-slate-400">
            Last verified: {tool.lastVerified || "Dec 2026"} • Picotools
          </div>
        </div>
      </section>
    </>
  );
}
