import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata = {
  alternates: { canonical: "/privacy" },
  title: "Privacy Policy",
  description:
    "How Pickotools handles local browser processing, cookies, analytics, and advertising disclosures.",
};

export default function PrivacyPage() {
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
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: December 2026
          </p>
        </div>

        <div className="space-y-6 text-sm leading-relaxed text-slate-700">
          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              1. Local Browser Processing
            </h2>
            <p>
              Pickotools is designed so your tool inputs—such as images, signatures, JSON snippets, text drafts, encoded strings, numbers, and generated passwords—are processed locally in your web browser. We do not require user accounts and do not store your tool inputs on a Pickotools backend database.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              2. Cookies &amp; Advertising (Google AdSense)
            </h2>
            <p>
              Pickotools may display advertisements served by third-party advertising partners, including Google. Third-party vendors, including Google, use cookies or similar technologies to serve ads based on a user&apos;s prior visits to this website or other websites on the internet.
            </p>
            <p>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to visitors based on their visit to Pickotools and/or other sites across the web. Visitors can opt out of personalized advertising by visiting{" "}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 underline"
              >
                Google Ads Settings
              </a>{" "}
              or learn more at{" "}
              <a
                href="https://policies.google.com/technologies/ads"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-indigo-600 underline"
              >
                Google&apos;s Advertising Policies
              </a>
              .
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              3. Log Data &amp; Browser Storage
            </h2>
            <p>
              Like most websites, our hosting provider may automatically record standard technical request information (such as IP address, browser type, referring page, and timestamp) for security, reliability, and performance monitoring. Your browser may also retain temporary state while a page is open.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-base font-bold text-slate-950">
              4. Contacting Us About Privacy
            </h2>
            <p>
              If you have questions about this Privacy Policy, please reach out through our{" "}
              <Link href="/contact" className="font-semibold text-indigo-600 underline">
                Contact page
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
