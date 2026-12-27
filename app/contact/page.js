import Link from "next/link";
import { ArrowLeft, Mail } from "lucide-react";

export const metadata = {
  alternates: { canonical: "/contact" },
  title: "Contact",
  description:
    "Get in touch with Pickotools for support, feedback, bug reports, or privacy inquiries.",
};

export default function ContactPage() {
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
            Contact Pickotools
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Questions about how a tool works, a bug report, a privacy inquiry, or feedback on a calculation or preset? Reach out directly.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 h-5 w-5 shrink-0 text-indigo-600" />
            <div className="space-y-2 text-sm text-slate-700">
              <h2 className="font-bold text-slate-950">Direct Email</h2>
              <p>
                Send inquiries to{" "}
                <a
                  href="mailto:brianageko@gmail.com"
                  className="font-mono font-semibold text-indigo-600 underline"
                >
                  brianageko@gmail.com
                </a>
                .
              </p>
              <p className="text-xs text-slate-500">
                When reporting an issue with a tool, include the tool name, your browser, and the steps or sample input that reproduced it (avoid sending sensitive personal passwords or private documents).
              </p>
            </div>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          See also our{" "}
          <Link href="/privacy" className="font-semibold text-indigo-600 underline">
            Privacy Policy
          </Link>{" "}
          and{" "}
          <Link href="/terms" className="font-semibold text-indigo-600 underline">
            Terms of Use
          </Link>
          .
        </div>
      </div>
    </main>
  );
}
