import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  alternates: { canonical: "/terms" },
  title: "Terms of Use",
  description:
    "Terms of use, disclaimers, and acceptable use rules for Pickotools browser utilities.",
};

export default function TermsPage() {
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
            Terms of Use
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: December 2026
          </p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using Pickotools, you agree to be bound by these Terms of Use and all applicable laws and regulations. If you do not agree with any part of these terms, please do not use the site.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              2. Provided &quot;As Is&quot; Without Warranty
            </h2>
            <p>
              All tools, calculators, converters, formatters, generators, and reference notes on Pickotools are provided on an &quot;as is&quot; and &quot;as available&quot; basis without warranties of any kind, express or implied. While we aim for accurate math, formatting, and conversion logic, you are responsible for verifying critical outputs—such as official form dimensions, financial or tax calculations, and security credentials—before relying on them.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              3. Limitation of Liability
            </h2>
            <p>
              To the fullest extent permitted by law, Pickotools and its creators shall not be liable for any direct, indirect, incidental, consequential, or special damages arising out of or connected with your use of or inability to use any tool or content on this site.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              4. Acceptable Use
            </h2>
            <p>
              You agree not to misuse the site, attempt to disrupt its availability or security, or use it for unlawful activities.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              5. Changes to These Terms
            </h2>
            <p>
              We may update these Terms of Use from time to time. Continued use of Pickotools after changes are posted constitutes acceptance of the updated terms.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
