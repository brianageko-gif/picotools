import Link from "next/link";
import { tools } from "@/data/tools";

export default function SiteFooter() {
  return (
    <footer className="border-t border-slate-200 bg-slate-50 px-4 py-10 text-slate-700">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm space-y-2">
          <div className="text-sm font-bold text-slate-950">Pickotools</div>
          <p className="text-xs leading-relaxed text-slate-600">
            Browser-based utilities that run locally on your device so you can resize images, format JSON, count words, encode strings, calculate percentages, generate passwords, and convert units without uploading sensitive data.
          </p>
          <p className="text-[11px] text-slate-500">
            Static client-side tools • Built for speed and clarity
          </p>
        </div>

        <div className="grid grid-cols-2 gap-8 text-xs sm:gap-12">
          <div className="space-y-2">
            <div className="font-bold uppercase tracking-wider text-slate-900">
              Tools
            </div>
            <ul className="space-y-1.5">
              {tools.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    href={`/tools/${tool.slug}`}
                    className="text-slate-600 transition hover:text-indigo-600"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2">
            <div className="font-bold uppercase tracking-wider text-slate-900">
              Site &amp; Legal
            </div>
            <ul className="space-y-1.5">
              <li>
                <Link
                  href="/about"
                  className="text-slate-600 transition hover:text-indigo-600"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="text-slate-600 transition hover:text-indigo-600"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="text-slate-600 transition hover:text-indigo-600"
                >
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="text-slate-600 transition hover:text-indigo-600"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-8 flex max-w-5xl flex-col justify-between gap-2 border-t border-slate-200 pt-6 text-[11px] text-slate-500 sm:flex-row">
        <span>© {new Date().getFullYear()} Pickotools. All rights reserved.</span>
        <span>
          <Link href="/" className="hover:text-indigo-600">
            Home
          </Link>{" "}
          •{" "}
          <Link href="/privacy" className="hover:text-indigo-600">
            Privacy
          </Link>{" "}
          •{" "}
          <Link href="/terms" className="hover:text-indigo-600">
            Terms
          </Link>
        </span>
      </div>
    </footer>
  );
}
