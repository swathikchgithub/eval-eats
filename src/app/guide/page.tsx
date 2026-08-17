import Link from 'next/link';

type Scenario = {
  id: string;
  eyebrow: string;
  title: string;
  body: string[];
};

const scenarios: Scenario[] = [
  {
    id: 'find',
    eyebrow: 'Start here',
    title: 'Find restaurants near you',
    body: [
      'On the dashboard, open Discover Restaurants and pick US Zip Code or Address. US Zip Code uses the original fast lookup; Address accepts any location worldwide — "Berlin, Germany" works as well as a full street address. Drag the radius slider from 1 to 20 miles either way. Deficit Engine geocodes the location and pulls nearby fast-food and chain locations from OpenStreetMap, sorted closest-first.',
      'Hit Find Places and you’ll get up to 12 results with name, address, and distance in miles.',
    ],
  },
  {
    id: 'ingest',
    eyebrow: 'Add data',
    title: "Ingest a restaurant's menu",
    body: [
      'Found a restaurant you want tracked? Click Ingest AI Data on its card. That queues a background job: an AI model generates realistic menu items for the chain, then estimates full nutrition facts for each one — calories, macros, sodium, sugar, fiber, and serving size.',
      'The card polls the job live, so you’ll watch it move through each state until it’s done.',
    ],
  },
  {
    id: 'browse',
    eyebrow: 'Your data',
    title: "Browse what you've already scraped",
    body: [
      'Every restaurant you’ve ingested shows up under Previously Scraped on the home dashboard, with an item count on each card. Type in the search box to filter that list by name, or click a card to open its full menu.',
    ],
  },
  {
    id: 'filter',
    eyebrow: 'Filter',
    title: 'Dial in your macro targets',
    body: [
      'Inside a restaurant’s menu, three sliders — Max Calories, Min Protein, Max Carbs — filter the item grid in real time. There’s no "apply" button; the list updates as you drag.',
    ],
  },
  {
    id: 'facts',
    eyebrow: 'Detail view',
    title: 'Read the full nutrition facts',
    body: [
      'Click any item card to open its detail view. You’ll see the ingredient description first, then every nutrition field on record — the four headline macros, and below them sodium, sugar, fiber, saturated fat, and cholesterol when a serving size was estimated.',
    ],
  },
  {
    id: 'persist',
    eyebrow: 'Persistence',
    title: 'Come back anytime',
    body: [
      'Everything you ingest is saved to your database, not the browser session. Close the tab, restart the app days later, and every restaurant, menu item, and nutrition record is still exactly where you left it — no re-searching required.',
    ],
  },
];

export default function GuidePage() {
  return (
    <main className="min-h-screen bg-slate-950 selection:bg-cyan-500/30">
      <div className="p-6 sm:p-12 text-white font-sans max-w-4xl mx-auto">
        <Link href="/" className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-semibold mb-8 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>

        <div className="mb-12">
          <h1 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            Six ways to use it
          </h1>
          <p className="text-slate-400 text-lg max-w-2xl">
            A walkthrough of the actual workflow &mdash; from finding a restaurant near you to reading the full nutrition breakdown on a single menu item.
          </p>
        </div>

        <nav aria-label="Jump to scenario" className="flex flex-wrap gap-2 mb-12 pb-8 border-b border-slate-800">
          {scenarios.map((s, i) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="text-sm font-semibold text-slate-400 hover:text-slate-100 border border-slate-700/50 hover:border-cyan-500/50 rounded-full px-4 py-2 transition-colors"
            >
              {i + 1}. {s.title}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-5">
          {scenarios.map((s, i) => (
            <section
              id={s.id}
              key={s.id}
              className="scroll-mt-6 bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50 shadow-lg grid grid-cols-1 sm:grid-cols-[56px_1fr] gap-6"
            >
              <div className="hidden sm:flex w-11 h-11 items-center justify-center rounded-2xl bg-slate-900/60 border border-slate-700/50 text-emerald-400 font-mono font-bold">
                {i + 1}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">{s.eyebrow}</div>
                <h2 className="text-2xl font-bold text-slate-100 mb-4">{s.title}</h2>
                <div className="flex flex-col gap-3">
                  {s.body.map((p, pi) => (
                    <p key={pi} className="text-slate-400 leading-relaxed">{p}</p>
                  ))}
                </div>

                {s.id === 'filter' && (
                  <div className="mt-6 flex flex-col gap-4 max-w-md">
                    <div className="grid grid-cols-[100px_1fr_48px] items-center gap-3">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Max cal</span>
                      <span className="h-1.5 rounded-full bg-slate-900 relative overflow-hidden"><span className="absolute inset-y-0 left-0 w-3/5 rounded-full bg-emerald-400" /></span>
                      <span className="font-mono text-sm font-bold text-emerald-400 text-right">620</span>
                    </div>
                    <div className="grid grid-cols-[100px_1fr_48px] items-center gap-3">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Min protein</span>
                      <span className="h-1.5 rounded-full bg-slate-900 relative overflow-hidden"><span className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-cyan-400" /></span>
                      <span className="font-mono text-sm font-bold text-cyan-400 text-right">38g</span>
                    </div>
                    <div className="grid grid-cols-[100px_1fr_48px] items-center gap-3">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">Max carbs</span>
                      <span className="h-1.5 rounded-full bg-slate-900 relative overflow-hidden"><span className="absolute inset-y-0 left-0 w-3/4 rounded-full bg-yellow-400" /></span>
                      <span className="font-mono text-sm font-bold text-yellow-400 text-right">80g</span>
                    </div>
                  </div>
                )}

                {s.id === 'facts' && (
                  <div className="mt-6 flex flex-col gap-2 max-w-md">
                    <div className="grid grid-cols-4 gap-2">
                      <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-emerald-400/70 uppercase mb-1">Cal</span>
                        <span className="font-mono font-bold text-emerald-400">540</span>
                      </div>
                      <div className="bg-cyan-500/10 border border-cyan-500/30 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-cyan-400/70 uppercase mb-1">Pro</span>
                        <span className="font-mono font-bold text-cyan-400">34g</span>
                      </div>
                      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-yellow-400/70 uppercase mb-1">Crb</span>
                        <span className="font-mono font-bold text-yellow-400">46g</span>
                      </div>
                      <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-rose-400/70 uppercase mb-1">Fat</span>
                        <span className="font-mono font-bold text-rose-400">22g</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Sodium</span>
                        <span className="font-mono font-bold text-slate-300 text-sm">910mg</span>
                      </div>
                      <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Sugar</span>
                        <span className="font-mono font-bold text-slate-300 text-sm">6g</span>
                      </div>
                      <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Fiber</span>
                        <span className="font-mono font-bold text-slate-300 text-sm">3g</span>
                      </div>
                      <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Sat fat</span>
                        <span className="font-mono font-bold text-slate-300 text-sm">8g</span>
                      </div>
                      <div className="bg-slate-900/60 border border-slate-700/50 rounded-xl p-3 text-center">
                        <span className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Chol.</span>
                        <span className="font-mono font-bold text-slate-300 text-sm">95mg</span>
                      </div>
                    </div>
                  </div>
                )}

                {s.id === 'persist' && (
                  <div className="mt-6 flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4">
                    <svg className="w-5 h-5 text-amber-400 flex-none mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v4m0 4h.01M10.3 3.86L1.8 18a2 2 0 001.7 3h17a2 2 0 001.7-3L13.7 3.86a2 2 0 00-3.4 0z" />
                    </svg>
                    <p className="text-sm text-amber-300/90 leading-relaxed">
                      <strong className="text-amber-400">One thing to avoid:</strong> don&apos;t click Ingest AI Data again for a restaurant already on your list &mdash; each run generates a fresh batch of items rather than updating the existing ones, so you&apos;ll end up with duplicates instead of refreshed data.
                    </p>
                  </div>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    </main>
  );
}
