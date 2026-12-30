import React from 'react';
import { Crown, Dumbbell, Sparkles, X } from 'lucide-react';
import { TAG_META } from '../game/constants';
import { getAvailableApexForKitten, getStatTrainCost } from '../game/upgrades';
import type { KittenState } from '../game/types';

interface UpgradeModalProps {
  open: boolean;
  tab: 'draft' | 'apex' | 'train';
  kitten: KittenState;
  onChangeTab: (tab: 'draft' | 'apex' | 'train') => void;
  onClose: () => void;
  onPickDraft: (draftIndex: number, cardId: string) => void;
  onBuyApex: (apexId: string) => void;
  onTrainStat: (stat: 'dmg' | 'hp' | 'haste' | 'combo') => void;
}

export const UpgradeModal: React.FC<UpgradeModalProps> = ({
  open,
  tab,
  kitten,
  onChangeTab,
  onClose,
  onPickDraft,
  onBuyApex,
  onTrainStat,
}) => {
  if (!open) return null;

  const currentDraft = kitten.pendingDrafts[0] ?? null;
  const availableApex = getAvailableApexForKitten(kitten);

  const statItems: Array<{
    key: 'dmg' | 'hp' | 'haste' | 'combo';
    label: string;
    desc: string;
    icon: string;
  }> = [
    { key: 'dmg', label: 'Sharp Claw Drill', desc: '+10% Basic Paw-Shot Dmg +2', icon: '🐾' },
    { key: 'hp', label: 'Belly Fluff Armor', desc: '+30 Max HP & +15 Shield', icon: '🛡️' },
    { key: 'haste', label: 'Espresso Catnip', desc: '+10% Attack Speed & +5 Move Spd', icon: '⚡' },
    { key: 'combo', label: 'Synergy Degree', desc: '+10% Combo Dmg & +3 Armor Shred', icon: '🔥' },
  ];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3">
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#241d34] border-2 border-amber-400/50 p-4 shadow-2xl text-amber-50">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-lg font-black text-amber-200 flex items-center gap-1.5">
              <Sparkles className="w-5 h-5 text-amber-400" /> {kitten.name}’s RPG Upgrades
            </h2>
            <p className="text-xs text-purple-200/80">
              Level {kitten.level} • Banked XP:{' '}
              <span className="font-black text-cyan-300">{kitten.bankedXp}xp</span> • Apex Tier:{' '}
              <span className="font-black text-amber-300">{kitten.apexUnlockedTier}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-white/10 hover:bg-white/20 p-2"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1.5 mb-3">
          <button
            onClick={() => onChangeTab('draft')}
            className={`rounded-xl py-2 text-xs font-black border ${
              tab === 'draft'
                ? 'bg-emerald-500 text-slate-950 border-emerald-200'
                : 'bg-white/5 border-white/10 text-white/80'
            }`}
          >
            Free Draft ({kitten.pendingDrafts.length})
          </button>
          <button
            onClick={() => onChangeTab('apex')}
            className={`rounded-xl py-2 text-xs font-black border flex items-center justify-center gap-1 ${
              tab === 'apex'
                ? 'bg-purple-500 text-white border-amber-300'
                : (kitten.bossEvolvesAvailable ?? 0) > 0
                ? 'bg-amber-400/25 border-amber-300 text-amber-200 animate-pulse'
                : 'bg-white/5 border-white/10 text-white/80'
            }`}
          >
            <Crown className="w-3.5 h-3.5" /> Boss Evolve ({kitten.bossEvolvesAvailable ?? 0})
          </button>
          <button
            onClick={() => onChangeTab('train')}
            className={`rounded-xl py-2 text-xs font-black border flex items-center justify-center gap-1 ${
              tab === 'train'
                ? 'bg-amber-500 text-slate-950 border-amber-200'
                : 'bg-white/5 border-white/10 text-white/80'
            }`}
          >
            <Dumbbell className="w-3.5 h-3.5" /> XP Train
          </button>
        </div>

        {/* Tab 1: Free Draft */}
        {tab === 'draft' && (
          <div>
            {!currentDraft ? (
              <div className="rounded-xl bg-black/25 border border-white/10 p-5 text-center text-sm text-purple-200/80">
                All caught up! Clear the next night for another free 3-card upgrade draft! 😺
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {currentDraft.map((card) => (
                  <button
                    key={card.id}
                    onClick={() => onPickDraft(0, card.id)}
                    className={`rounded-2xl p-3 text-left border-2 transition-all active:scale-95 flex flex-col justify-between ${
                      card.rarity === 'rare'
                        ? 'bg-purple-900/45 border-pink-400 hover:bg-purple-800/55'
                        : 'bg-slate-800/70 border-amber-300/40 hover:bg-slate-700/75'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                          {card.rarity} • {card.category}
                        </span>
                      </div>
                      <div className="text-sm font-black text-white leading-snug">{card.title}</div>
                      <div className="text-xs text-purple-100/85 mt-1">{card.subtitle}</div>
                    </div>
                    <div className="mt-2.5 flex items-center gap-1 flex-wrap">
                      {card.tags.map((t) => (
                        <span
                          key={t}
                          className="text-[9.5px] font-bold px-1.5 py-0.5 rounded"
                          style={{ backgroundColor: TAG_META[t].bg, color: TAG_META[t].color }}
                        >
                          {TAG_META[t].icon} {TAG_META[t].label}
                        </span>
                      ))}
                      <span className="ml-auto text-[10px] font-black text-emerald-300">
                        FREE PICK →
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Boss-Unlocked Build-Tailored Apex Evolutions (Strictly 1 Pick per Boss!) */}
        {tab === 'apex' && (
          <div>
            <div className={`mb-2.5 rounded-xl border-2 px-3 py-2 text-xs font-black flex items-center justify-between gap-2 ${
              (kitten.bossEvolvesAvailable ?? 0) > 0
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-black/30 border-white/15 text-purple-200/80'
            }`}>
              <span>
                {(kitten.bossEvolvesAvailable ?? 0) > 0
                  ? `👑 Choose 1 Evolution below! (${kitten.bossEvolvesAvailable} Boss pick${kitten.bossEvolvesAvailable > 1 ? 's' : ''} ready)`
                  : '🔒 0 Boss picks left — defeat the next Boss (every 5 rounds) for 1 pick!'}
              </span>
              <span className="text-cyan-300 shrink-0">{kitten.bankedXp} XP</span>
            </div>
            {availableApex.length === 0 ? (
              <div className="rounded-xl bg-black/25 border border-white/10 p-5 text-center text-sm text-purple-200/80">
                {kitten.apexUnlockedTier === 0
                  ? 'Defeat the Round 5 Mini-Boss (Sir Tin-Can Squeaks) to earn your 1st Boss Evolution pick! 🏆'
                  : 'You picked every unlocked evolution for your current powers! Beat the next Boss to unlock more!'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableApex.map((evo) => {
                  const hasToken = (kitten.bossEvolvesAvailable ?? 0) > 0;
                  const canAfford = hasToken && kitten.bankedXp >= evo.cost;
                  return (
                    <div
                      key={evo.id}
                      className={`rounded-2xl p-3 border-2 flex flex-col justify-between ${
                        canAfford
                          ? 'bg-gradient-to-br from-purple-900/70 to-amber-900/35 border-amber-400'
                          : 'bg-black/30 border-white/15 opacity-70'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <span className="text-[9.5px] font-black uppercase px-1.5 py-0.5 rounded bg-amber-400/20 text-amber-300">
                            {evo.kind === 'power' ? '⚡ Tailored Power Evo' : evo.kind === 'combo' ? '🔥 Combo Evo' : '🐾 Shot Apex'}
                          </span>
                          <span className="text-[10px] font-black text-cyan-300">
                            Tier {evo.tier}
                          </span>
                        </div>
                        <div className="text-sm font-black text-amber-100">{evo.title}</div>
                        <div className="text-xs text-purple-100/85 mt-1">{evo.description}</div>
                        <div className="text-[10px] italic text-pink-200/80 mt-1">“{evo.pun}”</div>
                      </div>
                      <button
                        disabled={!canAfford}
                        onClick={() => onBuyApex(evo.id)}
                        className={`mt-2.5 w-full rounded-xl py-1.5 text-xs font-black active:scale-95 ${
                          canAfford
                            ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-2 border-slate-950'
                            : 'bg-white/10 text-white/45'
                        }`}
                      >
                        {!hasToken
                          ? '🔒 Wait for next Boss (1 pick/boss)'
                          : kitten.bankedXp < evo.cost
                          ? `Need ${evo.cost} XP (Save up!)`
                          : `Pick 1 Evo (${evo.cost} XP + 1 Token)`}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Tab 3: XP Stat Training */}
        {tab === 'train' && (
          <div>
            <p className="text-[11px] text-purple-200/80 mb-2">
              Spend banked XP now for instant stats — or save it for huge Boss Apex Evolutions!
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {statItems.map((item) => {
                const count = kitten.statTrainCounts[item.key];
                const cost = getStatTrainCost(item.key, count);
                const canAfford = kitten.bankedXp >= cost;
                return (
                  <button
                    key={item.key}
                    disabled={!canAfford}
                    onClick={() => onTrainStat(item.key)}
                    className={`rounded-xl p-3 border text-left flex items-center justify-between gap-2 active:scale-95 ${
                      canAfford
                        ? 'bg-white/10 border-amber-300/40 hover:bg-white/15'
                        : 'bg-black/25 border-white/10 opacity-55'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-black">
                        {item.icon} {item.label}{' '}
                        <span className="text-amber-300">Lv{count}</span>
                      </div>
                      <div className="text-[11px] text-purple-100/75">{item.desc}</div>
                    </div>
                    <span className="rounded-lg bg-cyan-500/25 border border-cyan-300/40 px-2 py-1 text-[11px] font-black text-cyan-200 whitespace-nowrap">
                      {cost} XP
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
