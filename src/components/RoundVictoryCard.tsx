import React, { useEffect, useState } from 'react';
import { ArrowRight, Sparkles, Trophy } from 'lucide-react';
import { getNewEnemiesForRound } from '../game/enemies';
import type { GameState } from '../game/types';

interface RoundVictoryCardProps {
  open: boolean;
  summary: NonNullable<GameState['roundSummary']>;
  nextRound: number;
  onContinue: () => void;
}

export const RoundVictoryCard: React.FC<RoundVictoryCardProps> = ({
  open,
  summary,
  nextRound,
  onContinue,
}) => {
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    if (!open) {
      setEntered(false);
      return;
    }
    // Gentle settle animation so the transition out of Night combat feels calm & celebratory
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, [open]);

  if (!open) return null;

  const newFoes = getNewEnemiesForRound(nextRound);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm transition-opacity duration-500 ${
        entered ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`w-full max-w-md rounded-3xl bg-[#241d34] border-[3px] border-amber-400 p-5 shadow-[0_10px_0_#0f0a19] text-amber-50 transition-all duration-500 ${
          entered ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'
        }`}
      >
        <div className="flex flex-col items-center text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border-2 border-amber-300 flex items-center justify-center mb-2">
            <Trophy className="w-6 h-6 text-amber-300" />
          </div>
          <div className="text-[11px] font-black uppercase tracking-widest text-emerald-300">
            Victory!
          </div>
          <h2 className="text-2xl font-black text-amber-200 mt-0.5">
            Night {summary.round} Cleared!
          </h2>
        </div>

        {/* Reward Stats */}
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-white/5 border border-white/10 py-2 px-1">
            <div className="text-[10px] font-bold text-purple-200/70">Gold</div>
            <div className="text-sm font-black text-amber-300">+{summary.goldEarned}g</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 py-2 px-1">
            <div className="text-[10px] font-bold text-purple-200/70">XP</div>
            <div className="text-sm font-black text-cyan-300">+{summary.xpEarned}xp</div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 py-2 px-1">
            <div className="text-[10px] font-bold text-purple-200/70">Combos</div>
            <div className="text-sm font-black text-fuchsia-300">{summary.combosTriggered}</div>
          </div>
        </div>

        {/* Highlights */}
        <div className="mt-3 space-y-1.5 text-xs font-bold">
          {summary.bossDefeated && (
            <div className="rounded-xl bg-amber-500/20 border border-amber-300/50 px-3 py-1.5 text-amber-200 text-center">
              👑 Boss Defeated: {summary.bossDefeated}! (+1 Boss Evolve Pick)
            </div>
          )}
          {summary.movedToEra && (
            <div className="rounded-xl bg-emerald-500/20 border border-emerald-300/50 px-3 py-1.5 text-emerald-200 text-center">
              🏡 Moved to {summary.movedToEra}! (+{summary.liquidatedGold ?? 0}g full refund)
            </div>
          )}
          {summary.unlockedTower && (
            <div className="rounded-xl bg-pink-500/20 border border-pink-300/50 px-3 py-1.5 text-pink-200 text-center">
              🔓 New Tower: {summary.unlockedTower}!
            </div>
          )}
          {summary.newSpawnsCount && (
            <div className="rounded-xl bg-rose-500/20 border border-rose-300/50 px-3 py-1.5 text-rose-200 text-center">
              🚪 More Doors Active Next Night: {summary.newSpawnsCount} doors!
            </div>
          )}
          {newFoes.length > 0 && (
            <div className="rounded-xl bg-cyan-500/15 border border-cyan-300/40 px-3 py-1.5 text-cyan-200 flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
              <span>
                New Foe Next Night:{' '}
                <strong>{newFoes.map((f) => f.name).join(' & ')}</strong>
              </span>
            </div>
          )}
        </div>

        <button
          onClick={onContinue}
          className="mt-4 w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-400 hover:from-amber-300 hover:to-orange-300 border-2 border-slate-950 py-2.5 text-sm font-black text-slate-950 shadow-[0_4px_0_#0f0a19] active:translate-y-0.5 flex items-center justify-center gap-1.5"
        >
          Continue <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
