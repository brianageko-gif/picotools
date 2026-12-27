import Link from "next/link";
import { ArrowLeft, ShieldCheck, Cpu, Layers } from "lucide-react";

export const metadata = {
  alternates: { canonical: "/about" },
  title: "About",
  description:
    "Learn how Pickotools builds fast, local-first browser utilities with clear instructions and direct functional names.",
};

export default function AboutPage() {
  return (
    <main className="min-h-[calc(100vh-220px)] bg-white px-4 py-12 text-slate-800">
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 transition hover:text-indigo-600"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Pickotools</span>
          </Link>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-950">
            About Pickotools
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Pickotools is a collection of everyday browser utilities built to help people complete common tasks—resizing application photos, formatting JSON, counting words, encoding strings, calculating percentages, generating passwords, and converting units—without installing software or uploading personal files to a remote server.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <Cpu className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 text-sm font-bold text-slate-950">
              Runs in Your Browser
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Calculations, formatting, encoding, and image resizing execute locally on your device for fast responses and privacy.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <Layers className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 text-sm font-bold text-slate-950">
              Complete in One Workspace
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Each utility includes practical presets, secondary breakdowns, copy/download controls, and clear step-by-step guidance.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <ShieldCheck className="h-5 w-5 text-indigo-600" />
            <h2 className="mt-3 text-sm font-bold text-slate-950">
              Plain, Direct Naming
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Every tool is named after the job it does so you can find what you need immediately.
            </p>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-6 text-sm leading-relaxed text-slate-700">
          <h2 className="text-base font-bold text-slate-950">
            How We Maintain Accuracy
          </h2>
          <p>
            Each tool page documents how results are calculated or processed—such as UTF-8 byte encoding, standard international and US customary measurement factors, cryptographic randomness in the browser, and pixel/file-size constraints for form uploads. Users should still verify specific portal or exam upload rules before submitting official files.
          </p>
          <p>
            Have feedback, spotted a bug, or want to suggest an improvement? Visit our{" "}
            <Link href="/contact" className="font-semibold text-indigo-600 underline">
              Contact page
            </Link>
            .
          </p>
        </div>
      </div>
    </main>
  );
}
