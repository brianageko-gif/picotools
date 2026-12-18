import Link from "next/link";

export default function TrustPageShell({ title, updated = "December 2026", children }) {
  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 flex flex-col justify-between">
      <div>
        <header className="border-b border-stone-200 bg-white">
          <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
            <Link href="/" className="text-base font-bold tracking-tight text-stone-950">
              Pickotools
            </Link>
            <nav className="flex items-center gap-4 text-xs sm:text-sm text-stone-600">
              <Link href="/about" className="hover:text-stone-950">About</Link>
              <Link href="/privacy" className="hover:text-stone-950">Privacy</Link>
              <Link href="/terms" className="hover:text-stone-950">Terms</Link>
              <Link href="/contact" className="hover:text-stone-950">Contact</Link>
            </nav>
          </div>
        </header>

        <main className="max-w-3xl mx-auto px-4 py-10">
          <div className="text-xs text-stone-500 mb-2">Last updated: {updated}</div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-6">{title}</h1>
          <div className="space-y-4 text-sm sm:text-base leading-relaxed text-stone-700">
            {children}
          </div>
        </main>
      </div>

      <footer className="border-t border-stone-200 bg-white px-4 py-6 text-center text-xs text-stone-500">
        Pickotools • Browser-based utilities
      </footer>
    </div>
  );
}
