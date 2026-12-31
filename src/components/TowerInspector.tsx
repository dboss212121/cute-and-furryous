import React from 'react';
import { ArrowUpCircle, Sparkles, Trash2, Wrench, X } from 'lucide-react';
import { getTowerRepairCost } from '../game/constants';
import { getTowerComputedStats, getTowerUpgradeCost, TOWER_DEFS, TOWER_FUSIONS } from '../game/towers';
import type { GameState, TowerState } from '../game/types';

interface TowerInspectorProps {
  tower: TowerState | null;
  state: GameState;
  onClose: () => void;
  onUpgrade: (towerUid: string, branch?: 'A' | 'B', fuse?: boolean) => void;
  onRepair: (towerUid: string) => void;
  onSell: (towerUid: string) => void;
}

export const TowerInspector: React.FC<TowerInspectorProps> = ({
  tower,
  state,
  onClose,
  onUpgrade,
  onRepair,
  onSell,
}) => {
  if (!tower || state.phase !== 'day') return null;

  const def = TOWER_DEFS[tower.type];
  const st = getTowerComputedStats(tower);
  const upCost = tower.level < 5 ? getTowerUpgradeCost(tower.type, tower.level) : 0;
  const canAfford = state.houseGold >= upCost;
  const fixCost = getTowerRepairCost(def.cost, tower.hp, tower.maxHp);
  const hpFrac = Math.max(0, tower.hp / Math.max(1, tower.maxHp));
  const isSameDay = tower.placedOnRound === state.round;
  const refund = isSameDay ? tower.totalSpent : Math.round(tower.totalSpent * 0.75);
  const link = state.synergyLinks.find((l) => l.aId === tower.id || l.bId === tower.id);
  const fusion = link ? TOWER_FUSIONS.find((f) => f.id === link.fusionId) : null;
  const activeFusion = tower.fusionId ? TOWER_FUSIONS.find((f) => f.id === tower.fusionId) : null;

  return (
    <div className="fixed bottom-28 sm:bottom-24 left-1/2 -translate-x-1/2 z-30 w-[94vw] max-w-md rounded-2xl bg-slate-950/95 border-2 border-amber-400/70 p-3 shadow-2xl text-amber-50">
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-2xl">{activeFusion ? activeFusion.icon : def.icon}</span>
          <div>
            <div className="text-sm font-black text-amber-200 leading-tight">
              {activeFusion ? activeFusion.name : def.name} • Lv {tower.level}
              {tower.branch ? `-${tower.branch}` : ''}
            </div>
            <div className="text-[10px] text-purple-200/80">
              DMG {Math.round(st.damage)} • RNG {Math.round(st.range)} • SPD {st.fireRate.toFixed(1)}/s
            </div>
          </div>
        </div>
        <button onClick={onClose} className="rounded-lg bg-white/10 p-1">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tower HP + Paid Repair */}
      {fixCost > 0 && (
        <div className="mb-2 flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full bg-slate-800 border border-white/15 overflow-hidden">
            <div
              className="h-full"
              style={{
                width: `${hpFrac * 100}%`,
                backgroundColor: hpFrac > 0.5 ? '#4ade80' : hpFrac > 0.25 ? '#facc15' : '#fb7185',
              }}
            />
          </div>
          <span className="text-[10px] font-bold text-rose-200">
            {Math.round(tower.hp)}/{Math.round(tower.maxHp)}
          </span>
          <button
            disabled={state.houseGold < fixCost}
            onClick={() => onRepair(tower.id)}
            className={`shrink-0 rounded-xl px-2.5 py-1 text-[10.5px] font-black flex items-center gap-1 active:scale-95 ${
              state.houseGold >= fixCost
                ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                : 'bg-white/10 text-white/40'
            }`}
          >
            <Wrench className="w-3 h-3" /> Repair ({fixCost}g)
          </button>
        </div>
      )}

      {/* Synergy link badge */}
      {link && fusion && !activeFusion && (
        <div className="mb-2 rounded-xl bg-amber-500/15 border border-amber-300/40 px-2.5 py-1.5 text-[10px] text-amber-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>
            Linked! Unlocks <strong>{fusion.icon} {fusion.name}</strong> at Lv 5!
          </span>
        </div>
      )}

      {/* Upgrade controls */}
      {tower.level < 5 && tower.level !== 2 && !(tower.level === 4 && fusion) && (
        <button
          disabled={!canAfford}
          onClick={() => onUpgrade(tower.id)}
          className={`w-full rounded-xl py-2 text-xs font-black flex items-center justify-center gap-1.5 mb-2 active:scale-95 ${
            canAfford
              ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
              : 'bg-white/10 text-white/40'
          }`}
        >
          <ArrowUpCircle className="w-4 h-4" /> Upgrade to Lv {tower.level + 1} ({upCost}g)
        </button>
      )}

      {/* Lv 2 -> 3 Branch Picker */}
      {tower.level === 2 && (
        <div className="grid grid-cols-2 gap-1.5 mb-2">
          {def.branches.map((br) => (
            <button
              key={br.id}
              disabled={!canAfford}
              onClick={() => onUpgrade(tower.id, br.id)}
              className={`rounded-xl p-2 text-left border active:scale-95 ${
                canAfford
                  ? 'bg-purple-900/50 border-amber-300 hover:bg-purple-800/60'
                  : 'bg-white/5 border-white/10 opacity-45'
              }`}
            >
              <div className="text-[11px] font-black text-amber-200">
                {br.id}: {br.name} ({upCost}g)
              </div>
              <div className="text-[9.5px] text-purple-100/80 mt-0.5">{br.desc}</div>
            </button>
          ))}
        </div>
      )}

      {/* Lv 4 -> 5 Normal OR Proximity Fusion Evolution */}
      {tower.level === 4 && fusion && (
        <div className="grid grid-cols-2 gap-1.5 mb-2">
          <button
            disabled={!canAfford}
            onClick={() => onUpgrade(tower.id, undefined, false)}
            className={`rounded-xl p-2 text-xs font-black border active:scale-95 ${
              canAfford ? 'bg-emerald-600/80 border-emerald-200 text-white' : 'bg-white/5 opacity-45'
            }`}
          >
            Normal Lv 5 ({upCost}g)
          </button>
          <button
            disabled={!canAfford}
            onClick={() => onUpgrade(tower.id, undefined, true)}
            className={`rounded-xl p-2 text-xs font-black border-2 active:scale-95 ${
              canAfford
                ? 'bg-gradient-to-r from-amber-400 to-pink-500 border-white text-slate-950 animate-pulse'
                : 'bg-white/5 opacity-45'
            }`}
          >
            {fusion.icon} FUSE! ({upCost}g)
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] italic text-purple-200/70 truncate">“{def.pun}”</span>
        <button
          onClick={() => {
            onSell(tower.id);
            onClose();
          }}
          className="shrink-0 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/50 px-2.5 py-1.5 text-[11px] font-black text-rose-200 flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          {isSameDay ? `Undo +${refund}g` : `Sell +${refund}g`}
        </button>
      </div>
    </div>
  );
};
