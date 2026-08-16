import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800/80 mt-auto bg-slate-950">
      <div className="max-w-7xl mx-auto px-6 sm:px-12 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-slate-500">
        <p>
          Deficit Engine is an independent project, not affiliated with or endorsed by any restaurant it references.
        </p>
        <nav className="flex items-center gap-5">
          <Link href="/guide" className="hover:text-slate-300 transition-colors">Guide</Link>
          <Link href="/disclaimer" className="hover:text-slate-300 transition-colors">Disclaimer</Link>
          <Link href="/privacy" className="hover:text-slate-300 transition-colors">Privacy</Link>
        </nav>
      </div>
    </footer>
  );
}
