import Link from 'next/link';

export default function PrivacyPage() {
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
          Privacy Policy
        </h1>
        <p className="text-slate-400 text-lg mb-10">
          Deficit Engine doesn&apos;t have user accounts, so there isn&apos;t much data to talk about. Here&apos;s exactly what is and isn&apos;t collected.
        </p>

        <div className="flex flex-col gap-5">
          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">Zip code searches</h2>
            <p className="text-slate-400 leading-relaxed">
              When you search for restaurants, the zip code you enter is sent to two public third-party APIs
              (Zippopotam.us for geocoding, and OpenStreetMap&apos;s Overpass API for nearby locations) to run the
              search. We don&apos;t store your searches on our servers or tie them to an identity.
            </p>
          </section>

          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">Your browser&apos;s local search history</h2>
            <p className="text-slate-400 leading-relaxed">
              Your last zip code, radius, and search results are saved in your browser&apos;s <code className="bg-slate-900/60 border border-slate-700 rounded px-1.5 py-0.5 text-sm">sessionStorage</code> so
              the form doesn&apos;t reset if you navigate away. This never leaves your device, isn&apos;t sent to us, and clears automatically when you close the tab.
            </p>
          </section>

          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">IP address (rate limiting only)</h2>
            <p className="text-slate-400 leading-relaxed">
              To stop the API from being spammed, requests are rate-limited by IP address using a short-lived
              counter (about 60 seconds) in our Redis provider. It&apos;s used purely to detect bursts of traffic,
              is never linked to a profile, and isn&apos;t used for tracking, advertising, or analytics.
            </p>
          </section>

          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">AI-generated menu &amp; nutrition data</h2>
            <p className="text-slate-400 leading-relaxed">
              When you ingest a restaurant, its name and generated menu item descriptions are sent to OpenAI to
              produce menu items and nutrition estimates. No personal information about you is included in that
              request.
            </p>
          </section>

          <section className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50">
            <h2 className="text-xl font-bold text-slate-100 mb-3">What we don&apos;t do</h2>
            <p className="text-slate-400 leading-relaxed">
              No accounts, no passwords, no cookies for tracking or advertising, no third-party analytics, and we
              never sell data &mdash; there isn&apos;t any personal data collected to sell.
            </p>
          </section>
        </div>

        <p className="text-slate-500 text-sm mt-10">
          This policy describes the app as it currently works. If that changes &mdash; for example, if accounts or
          analytics are ever added &mdash; this page will be updated to reflect it.
        </p>
      </div>
    </main>
  );
}
