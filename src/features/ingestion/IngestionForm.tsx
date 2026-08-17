"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

type RestaurantOption = {
  id: string;
  name: string;
  address: string;
  distance?: number;
};

type JobState = {
  status: 'loading' | 'processing' | 'success' | 'error';
  message: string;
};

type SearchMode = 'us-zip' | 'address';

export default function IngestionForm() {
  const router = useRouter();

  // Start with SSR-safe defaults so the first client render matches the
  // server-rendered HTML, then restore from sessionStorage after mount.
  const [searchMode, setSearchMode] = useState<SearchMode>('us-zip');
  const [zipCode, setZipCode] = useState('');
  const [address, setAddress] = useState('');
  const [radius, setRadius] = useState<number>(5);
  const [isSearching, setIsSearching] = useState(false);
  const [availableRestaurants, setAvailableRestaurants] = useState<RestaurantOption[]>([]);
  const [ingestStates, setIngestStates] = useState<Record<string, JobState>>({});
  const [hasRestoredFromStorage, setHasRestoredFromStorage] = useState(false);

  // Restore prior search state after hydration completes.
  React.useEffect(() => {
    const savedMode = sessionStorage.getItem('ingest_mode');
    const savedZipCode = sessionStorage.getItem('ingest_zipCode');
    const savedAddress = sessionStorage.getItem('ingest_address');
    const savedRadius = sessionStorage.getItem('ingest_radius');
    const savedResults = sessionStorage.getItem('ingest_results');

    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedMode === 'us-zip' || savedMode === 'address') setSearchMode(savedMode);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedZipCode) setZipCode(savedZipCode);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedAddress) setAddress(savedAddress);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedRadius) setRadius(Number(savedRadius));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (savedResults) setAvailableRestaurants(JSON.parse(savedResults));

    setHasRestoredFromStorage(true);
  }, []);

  // Persist state to sessionStorage whenever it changes, once restored
  // (otherwise this would immediately overwrite saved state with defaults).
  React.useEffect(() => {
    if (!hasRestoredFromStorage) return;
    sessionStorage.setItem('ingest_mode', searchMode);
    sessionStorage.setItem('ingest_zipCode', zipCode);
    sessionStorage.setItem('ingest_address', address);
    sessionStorage.setItem('ingest_radius', radius.toString());
    sessionStorage.setItem('ingest_results', JSON.stringify(availableRestaurants));
  }, [hasRestoredFromStorage, searchMode, zipCode, address, radius, availableRestaurants]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchMode === 'us-zip' ? zipCode.length < 5 : address.trim().length === 0) return;

    setIsSearching(true);
    setAvailableRestaurants([]);
    try {
      const locationParam = searchMode === 'us-zip'
        ? `zip=${encodeURIComponent(zipCode)}`
        : `address=${encodeURIComponent(address)}`;
      const res = await fetch(`/api/restaurants?${locationParam}&radius=${radius}`);
      const data = await res.json();
      setAvailableRestaurants(data.restaurants || []);
    } catch (e) {
      console.error(e);
      setAvailableRestaurants([]);
    } finally {
      setIsSearching(false);
    }
  };

  const pollJobStatus = async (jobId: string, rId: string) => {
    try {
      const res = await fetch(`/api/ingest/status?jobId=${jobId}`);
      if (!res.ok) throw new Error('Status fetch failed');
      
      const data = await res.json();
      
      if (data.state === 'completed') {
        setIngestStates(prev => ({ 
          ...prev, 
          [rId]: { status: 'success', message: `${data.returnvalue?.processedItemCount || 0} items added!` } 
        }));
        
        // Auto-refresh the Next.js App Router to instantly pull in the new data!
        router.refresh();
        
      } else if (data.state === 'failed') {
        setIngestStates(prev => ({ 
          ...prev, 
          [rId]: { status: 'error', message: 'Failed to ingest' } 
        }));
      } else {
        // Still processing
        setTimeout(() => pollJobStatus(jobId, rId), 1000);
      }
    } catch (err) {
      setTimeout(() => pollJobStatus(jobId, rId), 2000);
    }
  };

  const handleIngest = async (r: RestaurantOption) => {
    setIngestStates(prev => ({ 
      ...prev, 
      [r.id]: { status: 'loading', message: 'Connecting...' } 
    }));

    try {
      const res = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(
          searchMode === 'us-zip'
            ? { zipCode, restaurantId: r.id }
            : { address, restaurantId: r.id }
        ),
      });

      if (!res.ok) throw new Error('Failed to ingest');
      const data = await res.json();
      
      setIngestStates(prev => ({ 
        ...prev, 
        [r.id]: { status: 'processing', message: 'AI generating...' } 
      }));
      
      // Start real-time polling!
      pollJobStatus(data.jobId, r.id);
      
    } catch (error) {
      setIngestStates(prev => ({ 
        ...prev, 
        [r.id]: { status: 'error', message: 'Failed to submit' } 
      }));
    }
  };

  return (
    <div className="relative z-50 bg-slate-800/60 backdrop-blur-xl p-8 rounded-3xl shadow-2xl border border-slate-700/50 mb-12">
      <h3 className="text-2xl font-bold mb-2 text-slate-100 flex items-center gap-3">
        <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        Discover Restaurants
      </h3>
      <p className="text-slate-400 mb-4 text-sm">Find restaurants near a US zip code, or search anywhere in the world by address.</p>

      <div className="inline-flex items-center gap-1 bg-slate-900/60 border border-slate-700 rounded-xl p-1 mb-6">
        <button
          type="button"
          onClick={() => setSearchMode('us-zip')}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors ${
            searchMode === 'us-zip' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          US Zip Code
        </button>
        <button
          type="button"
          onClick={() => setSearchMode('address')}
          className={`px-4 py-1.5 rounded-lg text-xs font-bold uppercase tracking-widest transition-colors ${
            searchMode === 'address' ? 'bg-emerald-500/20 text-emerald-400' : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          Address
        </button>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-6 items-end mb-8">
        {searchMode === 'us-zip' ? (
          <div className="flex-1 w-full max-w-[200px]">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Zip Code</label>
            <input
              type="text"
              required
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              placeholder="e.g. 95376"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all placeholder-slate-600"
            />
          </div>
        ) : (
          <div className="flex-1 w-full max-w-[320px]">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest mb-2">Address</label>
            <input
              type="text"
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="e.g. Berlin, Germany"
              className="w-full bg-slate-900/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all placeholder-slate-600"
            />
          </div>
        )}

        <div className="flex-1 w-full max-w-[300px]">
          <div className="flex justify-between items-end mb-2">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
              Search Radius
            </label>
            <span className="text-sm font-bold text-cyan-400">{radius} <span className="font-normal text-slate-500">miles</span></span>
          </div>
          <input
            type="range"
            min="1"
            max="20"
            step="1"
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="w-full h-2 bg-slate-900 rounded-full appearance-none cursor-pointer accent-cyan-500 mb-2"
          />
        </div>

        <button
          type="submit"
          disabled={isSearching}
          className={`px-8 py-3 rounded-xl font-bold shadow-lg transition-all duration-300 h-[50px] ${
            isSearching
              ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-white hover:-translate-y-1 hover:shadow-cyan-500/25'
          }`}
        >
          {isSearching ? 'Searching...' : 'Find Places'}
        </button>
      </form>

      {availableRestaurants.length > 0 && (
        <div className="border-t border-slate-700/50 pt-8 mt-4">
          <h4 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
            Found {availableRestaurants.length} Restaurants nearby
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableRestaurants.map(r => {
              const jobState = ingestStates[r.id];
              const isWorking = jobState?.status === 'loading' || jobState?.status === 'processing';
              const isDone = jobState?.status === 'success';

              return (
                <div key={r.id} className="bg-slate-900/50 border border-slate-700/50 rounded-2xl p-5 flex flex-col justify-between hover:border-slate-600 transition-colors">
                  <div className="mb-4">
                    <div className="flex justify-between items-start mb-1">
                      <h5 className="font-bold text-slate-200 text-lg leading-tight">{r.name}</h5>
                      {r.distance !== undefined && (
                        <span className="bg-slate-800 text-cyan-400 text-xs font-bold px-2 py-1 rounded-md whitespace-nowrap ml-2">
                          {r.distance} mi
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-1">{r.address}</p>
                  </div>
                  
                  {jobState ? (
                    <div className={`text-sm font-bold flex items-center justify-center gap-2 p-2 rounded-xl border ${
                      isDone ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' :
                      jobState.status === 'error' ? 'bg-rose-500/10 border-rose-500/20 text-rose-400' :
                      'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                    }`}>
                      {isWorking && <div className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />}
                      {jobState.message}
                    </div>
                  ) : (
                    <button
                      onClick={() => handleIngest(r)}
                      className="w-full py-2 bg-slate-800 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 border border-slate-700 hover:border-emerald-500/50 rounded-xl font-bold text-sm transition-all"
                    >
                      Ingest AI Data
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
