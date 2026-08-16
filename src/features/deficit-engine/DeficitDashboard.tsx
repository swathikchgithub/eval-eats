"use client";

import React, { useState } from 'react';
import IngestionForm from '../ingestion/IngestionForm';

// Type definitions based on our Prisma schema payload
type NutritionData = {
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
};

type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  nutritionData: NutritionData | null;
};

type Restaurant = {
  id: string;
  name: string;
  menuItems: MenuItem[];
};

interface DeficitDashboardProps {
  localMenuData: Restaurant[];
}

import Link from 'next/link';

export default function DeficitDashboard({ localMenuData }: DeficitDashboardProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRestaurants = localMenuData.filter(restaurant => 
    !searchQuery || restaurant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 sm:p-12 text-white font-sans max-w-7xl mx-auto">
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-4 mb-4">
            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
              Deficit Engine
            </h2>
            <Link
              href="/guide"
              className="text-sm font-semibold text-slate-400 hover:text-cyan-300 border border-slate-700/50 hover:border-cyan-500/50 rounded-full px-4 py-1.5 transition-colors"
            >
              Guide
            </Link>
          </div>
          <p className="text-slate-400 text-lg">Find takeout meals that fit your macro goals.</p>
        </div>

        {/* Real-time Search Filter */}
        <div className="relative w-full md:w-72">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search restaurants..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all placeholder-slate-500 shadow-xl"
          />
        </div>
      </div>
      
      <IngestionForm />
      
      <h3 className="text-2xl font-bold text-slate-100 mb-6">Previously Scraped</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredRestaurants.map(r => (
          <Link 
            key={r.id} 
            href={`/restaurant/${r.id}`}
            className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-8 border border-slate-700/50 shadow-lg hover:-translate-y-2 hover:shadow-cyan-500/20 hover:border-cyan-500/50 transition-all duration-300 group flex flex-col cursor-pointer"
          >
            <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider mb-3">
              {r.menuItems.length} items scraped
            </div>
            <h3 className="text-2xl font-bold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-2 leading-tight">
              {r.name}
            </h3>
          </Link>
        ))}
        {filteredRestaurants.length === 0 && (
          <div className="col-span-full py-16 text-center bg-slate-800/30 rounded-3xl border border-slate-700/30 border-dashed">
            <p className="text-slate-400 text-lg">No restaurants found in your database.</p>
            <p className="text-slate-500 mt-2">Use the form above to scrape a new restaurant!</p>
          </div>
        )}
      </div>
    </div>
  );
}
