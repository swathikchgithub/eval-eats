import Link from 'next/link';

export default function DisclaimerPage() {
  return (
    <main className="min-h-screen bg-slate-950 selection:bg-cyan-500/30">
      <div className="p-6 sm:p-12 text-white font-sans max-w-3xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-semibold mb-8 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>

        <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
          Disclaimer
        </h1>
        <p className="text-slate-400 text-lg mb-10">
          Read this before you rely on anything Deficit Engine tells you about a menu item.
        </p>

        <div className="flex flex-col gap-5">
          <section className="bg-rose-500/10 border border-rose-500/30 rounded-3xl p-8">
            <h2 className="text-xl font-bold text-rose-300 mb-3">Nutrition data is AI-generated, not real</h2>
            <p className="text-rose-100/80 leading-relaxed">
              Every calorie, macro, sodium, sugar, fiber, saturated fat, and cholesterol figure in this app is an
              estimate produced by an AI model &mdash; it is not sourced from, verified against, or provided by any
              restaurant&apos;s official nutrition information. Estimates can be wrong, sometimes significantly.
            </p>
          </section>

          <section className="bg-rose-500/10 border border-rose-500/30 rounded-3xl p-8">
            <h2 className="text-xl font-bold text-rose-300 mb-3">Don&apos;t use this for medical, allergy, or dietary decisions</h2>
            <p className="text-rose-100/80 leading-relaxed">
              Do not rely on this app if you have a food allergy, a medical condition requiring dietary control
              (e.g. diabetes, kidney disease, hypertension), or any other health reason to need accurate nutrition
              data. Always check the restaurant&apos;s own published nutrition information directly, or ask the
              restaurant, before eating.
            </p>
          </section>

          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">Menu items are illustrative, not real menus</h2>
            <p className="text-slate-400 leading-relaxed">
              Menu items shown for a restaurant are also AI-generated as realistic examples of what that chain
              might serve. They may not match, and are not pulled from, that restaurant&apos;s actual current menu.
            </p>
          </section>

          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">No affiliation with any restaurant named</h2>
            <p className="text-slate-400 leading-relaxed">
              Deficit Engine is an independent, unofficial project. It is not affiliated with, endorsed by, or
              sponsored by any restaurant, chain, or brand referenced in the app. All restaurant and brand names
              are trademarks of their respective owners, used here only to identify the businesses being
              discussed.
            </p>
          </section>

          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">Provided as-is</h2>
            <p className="text-slate-400 leading-relaxed">
              This app is offered for informational and demonstration purposes with no warranty of accuracy,
              completeness, or fitness for any particular purpose.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
