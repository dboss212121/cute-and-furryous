import React from 'react';
import { Home, Wrench, X } from 'lucide-react';
import {
  getHomeRepairCost,
  getHomeUpgradeCost,
  HOME_MAX_LEVEL,
  HOME_UPGRADE_META,
} from '../game/constants';
import { getEraDef } from '../game/eras';
import type { GameState, HomeUpgrades } from '../game/types';

interface HomeInspectorProps {
  open: boolean;
  state: GameState;
  onClose: () => void;
  onUpgradeHome: (track: keyof HomeUpgrades) => void;
  onRepairHome: () => void;
}

const TRACK_KEYS: Array<keyof HomeUpgrades> = ['health', 'armor', 'aura', 'attack'];

export const HomeInspector: React.FC<HomeInspectorProps> = ({
  open,
  state,
  onClose,
  onUpgradeHome,
  onRepairHome,
}) => {
  if (!open || state.phase !== 'day') return null;

  const eraDef = getEraDef(state.era);
  const hu = state.homeUpgrades ?? { health: 0, armor: 0, aura: 0, attack: 0 };
  const repairCost = getHomeRepairCost(state.houseHp, state.houseMaxHp);
  const hpFrac = Math.max(0, state.houseHp / Math.max(1, state.houseMaxHp));

  return (
    <div className="fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-30 w-[94vw] max-w-md rounded-2xl bg-slate-950/95 border-2 border-purple-400/75 p-3 shadow-2xl text-amber-50">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-purple-500/25 border border-purple-300/40 flex items-center justify-center shrink-0">
            <Home className="w-5 h-5 text-amber-300" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-black text-amber-200 leading-tight truncate">
              {eraDef.theme.coreLabel}
            </div>
            <div className="text-[10px] text-purple-200/80 font-semibold">
              HP {Math.round(state.houseHp)}/{Math.round(state.houseMaxHp)} • Block {hu.armor * 5} • 100% refund on Era move
            </div>
          </div>
        </div>
        <button onClick={onClose} className="rounded-lg bg-white/10 hover:bg-white/20 p-1">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Home HP Bar + Repair Button */}
      <div className="mb-2.5 flex items-center gap-2">
        <div className="flex-1 h-2.5 rounded-full bg-slate-800 border border-white/15 overflow-hidden">
          <div
            className="h-full transition-all"
            style={{
              width: `${hpFrac * 100}%`,
              backgroundColor: hpFrac > 0.5 ? '#4ade80' : hpFrac > 0.25 ? '#facc15' : '#ef4444',
            }}
          />
        </div>
        {repairCost > 0 && (
          <button
            disabled={state.houseGold < repairCost}
            onClick={onRepairHome}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-[11px] font-black flex items-center gap-1 active:scale-95 ${
              state.houseGold >= repairCost
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                : 'bg-white/10 text-white/40'
            }`}
          >
            <Wrench className="w-3 h-3" /> Fix ({repairCost}g)
          </button>
        )}
      </div>

      {/* 4 Upgrade Tracks */}
      <div className="grid grid-cols-2 gap-1.5">
        {TRACK_KEYS.map((key) => {
          const meta = HOME_UPGRADE_META[key];
          const lv = hu[key];
          const maxed = lv >= HOME_MAX_LEVEL;
          const cost = maxed ? 0 : getHomeUpgradeCost(key, lv);
          const canAfford = !maxed && state.houseGold >= cost;
          return (
            <button
              key={key}
              disabled={!canAfford}
              onClick={() => onUpgradeHome(key)}
              className={`rounded-xl p-2 text-left border transition-colors active:scale-95 flex flex-col justify-between ${
                maxed
                  ? 'bg-amber-500/15 border-amber-300/50'
                  : canAfford
                  ? 'bg-white/10 border-white/25 hover:bg-white/15'
                  : 'bg-white/5 border-white/10 opacity-55'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[11px] font-black" style={{ color: meta.color }}>
                    {meta.icon} {meta.label}
                  </span>
                </div>
                <div className="text-[9.5px] text-purple-100/80 mt-0.5 leading-snug">
                  {meta.desc}
                </div>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <div className="flex gap-0.5">
                  {Array.from({ length: HOME_MAX_LEVEL }).map((_, i) => (
                    <span
                      key={i}
                      className="w-2.5 h-1.5 rounded-sm"
                      style={{
                        backgroundColor: i < lv ? meta.color : 'rgba(255,255,255,0.16)',
                      }}
                    />
                  ))}
                </div>
                <span className={`text-[10px] font-black ${maxed ? 'text-amber-300' : canAfford ? 'text-emerald-300' : 'text-white/50'}`}>
                  {maxed ? 'MAX' : `${cost}g`}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
