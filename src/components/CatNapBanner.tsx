import React from 'react';
import type { GameState } from '../game/types';

export const CatNapBanner: React.FC<{ state: GameState }> = ({ state }) => {
  if (state.phase !== 'nap') return null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-indigo-950/55 backdrop-blur-[2px] pointer-events-none p-4">
      <div className="max-w-md w-full rounded-3xl bg-slate-950/90 border-2 border-indigo-300/70 p-5 text-center shadow-2xl">
        <div className="text-4xl mb-2 animate-bounce">😴🐾 Zzz...</div>
        <h2 className="text-xl font-black text-amber-200">{state.napTitle}</h2>
        <p className="text-sm text-indigo-100 mt-1.5 leading-snug">“{state.napQuip}”</p>
        <div className="mt-3 text-[11px] font-bold text-emerald-300">
          Kittens healed • Towers patched up • Critters incoming!
        </div>
      </div>
    </div>
  );
};
