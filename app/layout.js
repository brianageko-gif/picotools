import { Geist, Geist_Mono } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import Link from "next/link";
import "./globals.css";
import Script from "next/script";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://picotools-ana.pages.dev"),
  verification: { google: "FJ21SswN3qmbLPnAuQCjqzoj-8K5vLGoEU9M5bCekS4" },
  title: {
    default: "Pickotools — Fast Browser Utilities & Tools Store",
    template: "%s | Pickotools",
  },
  description:
    "Focused browser utilities with dedicated workspaces and local processing. Search directly for a tool or browse the Pickotools store.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">
        <Script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5361352335519933" crossOrigin="anonymous" strategy="afterInteractive" />
        <header className="border-b border-slate-200/80 bg-white">
          <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-slate-950 transition hover:text-indigo-600"
            >
              <img src="/pickotools-logo.png" alt="" className="h-6 w-auto object-contain" />
              <span>PICKOTOOLS</span>
            </Link>
            <nav aria-label="Primary" className="flex items-center gap-5 text-xs font-medium text-slate-600">
              <Link href="/" className="transition hover:text-slate-950">
                Store
              </Link>
              <Link href="/about" className="transition hover:text-slate-950">
                About
              </Link>
              <Link href="/contact" className="transition hover:text-slate-950">
                Contact
              </Link>
            </nav>
          </div>
        </header>

        <div className="flex-1">{children}</div>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 py-6 text-xs text-slate-500 sm:flex-row">
            <span>© {new Date().getFullYear()} Pickotools. Runs locally in your browser.</span>
            <div className="flex items-center gap-5">
              <Link href="/about" className="transition hover:text-slate-900">
                About
              </Link>
              <Link href="/privacy" className="transition hover:text-slate-900">
                Privacy
              </Link>
              <Link href="/terms" className="transition hover:text-slate-900">
                Terms
              </Link>
              <Link href="/contact" className="transition hover:text-slate-900">
                Contact
              </Link>
            </div>
          </div>
        </footer>
        <SiteFooter />
      </body>
    </html>
  );
}
