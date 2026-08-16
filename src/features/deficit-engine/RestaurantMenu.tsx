"use client";

import React, { useState } from 'react';
import Link from 'next/link';

type NutritionData = {
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  sodium: number | null;
  sugar: number | null;
  fiber: number | null;
  saturatedFat: number | null;
  cholesterol: number | null;
  servingSize: string | null;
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

interface RestaurantMenuProps {
  restaurant: Restaurant;
}

export default function RestaurantMenu({ restaurant }: RestaurantMenuProps) {
  const [maxCalories, setMaxCalories] = useState<number>(1000);
  const [minProtein, setMinProtein] = useState<number>(10);
  const [maxCarbs, setMaxCarbs] = useState<number>(100);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const filteredItems = restaurant.menuItems.filter(item => {
    const cals = item.nutritionData?.calories ?? 0;
    const protein = item.nutritionData?.protein ?? 0;
    const carbs = item.nutritionData?.carbs ?? 0;
    
    if (!item.nutritionData) return false;
    
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch = !searchQuery || item.name.toLowerCase().includes(searchLower);
                          
    return cals <= maxCalories && protein >= minProtein && carbs <= maxCarbs && matchesSearch;
  });

  return (
    <div className="p-6 sm:p-12 text-white font-sans max-w-7xl mx-auto">
      <Link href="/" className="inline-flex items-center gap-2 text-emerald-400 hover:text-emerald-300 font-semibold mb-8 transition-colors">
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Dashboard
      </Link>

      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h2 className="text-4xl font-extrabold mb-4 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
            {restaurant.name} Menu
          </h2>
          <p className="text-slate-400 text-lg">Find takeout meals that fit your macro goals.</p>
        </div>
        
        <div className="relative w-full md:w-72">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-800/80 backdrop-blur-xl border border-slate-700/50 rounded-xl pl-10 pr-4 py-3 text-slate-200 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all placeholder-slate-500 shadow-xl"
          />
        </div>
      </div>
      
      <div className="bg-slate-800/80 backdrop-blur-xl p-8 rounded-3xl shadow-2xl mb-12 flex flex-col md:flex-row gap-6 border border-slate-700/50">
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-end">
            <label className="block text-sm font-semibold text-slate-300 uppercase tracking-widest">
              Max Calories
            </label>
            <span className="text-2xl font-black text-emerald-400">{maxCalories} <span className="text-sm font-medium text-slate-500">kcal</span></span>
          </div>
          <input
            type="range"
            min="0"
            max="2000"
            step="50"
            value={maxCalories}
            onChange={(e) => setMaxCalories(Number(e.target.value))}
            className="w-full h-3 bg-slate-900 rounded-full appearance-none cursor-pointer accent-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-shadow"
          />
        </div>
        
        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-end">
            <label className="block text-sm font-semibold text-slate-300 uppercase tracking-widest">
              Min Protein
            </label>
            <span className="text-2xl font-black text-cyan-400">{minProtein} <span className="text-sm font-medium text-slate-500">g</span></span>
          </div>
          <input
            type="range"
            min="0"
            max="150"
            step="5"
            value={minProtein}
            onChange={(e) => setMinProtein(Number(e.target.value))}
            className="w-full h-3 bg-slate-900 rounded-full appearance-none cursor-pointer accent-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-shadow"
          />
        </div>

        <div className="flex-1 space-y-4">
          <div className="flex justify-between items-end">
            <label className="block text-sm font-semibold text-slate-300 uppercase tracking-widest">
              Max Carbs
            </label>
            <span className="text-2xl font-black text-yellow-400">{maxCarbs} <span className="text-sm font-medium text-slate-500">g</span></span>
          </div>
          <input
            type="range"
            min="0"
            max="200"
            step="5"
            value={maxCarbs}
            onChange={(e) => setMaxCarbs(Number(e.target.value))}
            className="w-full h-3 bg-slate-900 rounded-full appearance-none cursor-pointer accent-yellow-500 focus:outline-none focus:ring-2 focus:ring-yellow-500/50 transition-shadow"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredItems.map(item => (
          <div 
            key={item.id} 
            onClick={() => setSelectedItem(item)}
            className="bg-slate-800/60 backdrop-blur-md rounded-3xl p-6 border border-slate-700/50 shadow-lg hover:-translate-y-2 hover:shadow-cyan-500/20 hover:border-cyan-500/50 transition-all duration-300 group flex flex-col cursor-pointer"
          >
            <h3 className="text-xl font-bold text-slate-100 mb-6 group-hover:text-cyan-300 transition-colors line-clamp-2 leading-tight flex-1">
              {item.name}
            </h3>
            
            <div className="space-y-3 mt-auto">
              <div className="flex justify-between items-center bg-slate-900/60 p-3 rounded-xl border border-slate-700/30">
                <span className="text-slate-400 text-sm font-medium">Calories</span>
                <span className="font-mono font-bold text-emerald-400 text-lg">{item.nutritionData?.calories ?? 0}</span>
              </div>
              
              <div className="grid grid-cols-3 gap-2">
                <div className="flex flex-col items-center bg-slate-900/60 p-2 rounded-xl border border-slate-700/30">
                  <span className="text-slate-500 text-xs font-semibold uppercase mb-1">PRO</span>
                  <span className="font-mono font-bold text-cyan-400">{item.nutritionData?.protein ?? 0}g</span>
                </div>
                <div className="flex flex-col items-center bg-slate-900/60 p-2 rounded-xl border border-slate-700/30">
                  <span className="text-slate-500 text-xs font-semibold uppercase mb-1">CRB</span>
                  <span className="font-mono font-bold text-yellow-400">{item.nutritionData?.carbs ?? 0}g</span>
                </div>
                <div className="flex flex-col items-center bg-slate-900/60 p-2 rounded-xl border border-slate-700/30">
                  <span className="text-slate-500 text-xs font-semibold uppercase mb-1">FAT</span>
                  <span className="font-mono font-bold text-rose-400">{item.nutritionData?.fat ?? 0}g</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-16 text-center bg-slate-800/30 rounded-3xl border border-slate-700/30 border-dashed">
            <p className="text-slate-400 text-lg">No menu items found matching your macro goals.</p>
            <p className="text-slate-500 mt-2">Try adjusting the sliders to see more results!</p>
          </div>
        )}
      </div>

      {selectedItem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm cursor-pointer animate-in fade-in duration-200"
            onClick={() => setSelectedItem(null)}
          />
          <div className="relative bg-slate-800 border border-slate-600 rounded-3xl p-8 max-w-2xl w-full shadow-2xl animate-in zoom-in-95 duration-200">
            <button 
              onClick={() => setSelectedItem(null)}
              className="absolute top-6 right-6 text-slate-400 hover:text-white bg-slate-900/50 hover:bg-slate-700 rounded-full p-2 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            
            <h2 className="text-3xl font-bold text-white mb-1">
              {selectedItem.name}
            </h2>
            <p className="text-slate-500 text-sm mb-6 min-h-[1.25rem]">
              {selectedItem.nutritionData?.servingSize ? `Serving size: ${selectedItem.nutritionData.servingSize}` : ''}
            </p>

            <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-700 mb-8">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                Ingredients & Details
              </h4>
              <p className="text-slate-300 leading-relaxed text-lg">
                {selectedItem.description || "No specific ingredients or description provided for this item."}
              </p>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-emerald-500/10 border border-emerald-500/30 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <span className="text-emerald-400/70 text-xs font-bold uppercase mb-2">Calories</span>
                <span className="text-2xl font-black text-emerald-400 font-mono">{selectedItem.nutritionData?.calories ?? 0}</span>
              </div>
              <div className="bg-cyan-500/10 border border-cyan-500/30 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <span className="text-cyan-400/70 text-xs font-bold uppercase mb-2">Protein</span>
                <span className="text-2xl font-black text-cyan-400 font-mono">{selectedItem.nutritionData?.protein ?? 0}g</span>
              </div>
              <div className="bg-yellow-500/10 border border-yellow-500/30 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <span className="text-yellow-400/70 text-xs font-bold uppercase mb-2">Carbs</span>
                <span className="text-2xl font-black text-yellow-400 font-mono">{selectedItem.nutritionData?.carbs ?? 0}g</span>
              </div>
              <div className="bg-rose-500/10 border border-rose-500/30 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                <span className="text-rose-400/70 text-xs font-bold uppercase mb-2">Fat</span>
                <span className="text-2xl font-black text-rose-400 font-mono">{selectedItem.nutritionData?.fat ?? 0}g</span>
              </div>
            </div>

            {selectedItem.nutritionData && (
              selectedItem.nutritionData.sodium != null ||
              selectedItem.nutritionData.sugar != null ||
              selectedItem.nutritionData.fiber != null ||
              selectedItem.nutritionData.saturatedFat != null ||
              selectedItem.nutritionData.cholesterol != null
            ) && (
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 mt-4">
                <div className="bg-slate-900/60 border border-slate-700/50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase mb-2">Sodium</span>
                  <span className="text-lg font-black text-slate-300 font-mono">{selectedItem.nutritionData.sodium ?? 0}mg</span>
                </div>
                <div className="bg-slate-900/60 border border-slate-700/50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase mb-2">Sugar</span>
                  <span className="text-lg font-black text-slate-300 font-mono">{selectedItem.nutritionData.sugar ?? 0}g</span>
                </div>
                <div className="bg-slate-900/60 border border-slate-700/50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase mb-2">Fiber</span>
                  <span className="text-lg font-black text-slate-300 font-mono">{selectedItem.nutritionData.fiber ?? 0}g</span>
                </div>
                <div className="bg-slate-900/60 border border-slate-700/50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase mb-2">Sat. Fat</span>
                  <span className="text-lg font-black text-slate-300 font-mono">{selectedItem.nutritionData.saturatedFat ?? 0}g</span>
                </div>
                <div className="bg-slate-900/60 border border-slate-700/50 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                  <span className="text-slate-500 text-xs font-bold uppercase mb-2">Cholesterol</span>
                  <span className="text-lg font-black text-slate-300 font-mono">{selectedItem.nutritionData.cholesterol ?? 0}mg</span>
                </div>
              </div>
            )}

            <p className="text-xs text-amber-300/70 mt-6 leading-relaxed">
              All figures above are AI-generated estimates, not official restaurant data &mdash; do not rely on them for
              medical, allergy, or dietary decisions. See the{' '}
              <Link href="/disclaimer" className="underline hover:text-amber-300">full disclaimer</Link>.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
