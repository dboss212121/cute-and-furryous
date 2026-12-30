import React, { useEffect, useState } from 'react';
import { HelpCircle, Sparkles, X } from 'lucide-react';
import { FUR_PALETTES, TAG_META } from '../game/constants';
import { ENEMY_DEFS, getRoundScaleFactor, type EnemyDef } from '../game/enemies';
import { ERAS } from '../game/eras';
import { COMBO_DEFS, POWER_DEFS } from '../game/powers';
import { TOWER_DEFS, TOWER_FUSIONS } from '../game/towers';
import type { EraId, KittenState } from '../game/types';
import { APEX_EVOLUTIONS } from '../game/upgrades';

export type TipId =
  | 'day1_build'
  | 'night1_fight'
  | 'day2_upgrades'
  | 'boss_warn'
  | 'synergy_tip'
  | 'apex_unlock';

export const TIP_CONTENT: Record<TipId, { icon: string; title: string; body: string; cta: string }> = {
  day1_build: {
    icon: '📦',
    title: 'Quick Tip: Build Your Defense!',
    body: 'Tap a tower below (try Box Fort or Scratchy!), then tap any tile on the floor to place it. Made a mistake? Same-day Undo refunds 100% gold! When ready, hit Cat Nap! to start Night 1.',
    cta: 'Got it! 🐾',
  },
  night1_fight: {
    icon: '⚡',
    title: 'Night Combat Controls',
    body: 'Press & drag ANYWHERE on the screen to move (Vampire Survivors style!) — or use WASD/Arrows. Your kitten AUTO-FIRES basic paw-shots — tap the 2 Power buttons (or keys 1 / 2) for big combos!',
    cta: 'Meow! Got it!',
  },
  day2_upgrades: {
    icon: '✨',
    title: 'Level Up & Upgrade!',
    body: 'Every cleared night grants a FREE 3-card RPG Upgrade Draft — tap the glowing "Pick Upgrade!" button! You can also tap any placed tower to Upgrade it (Lv 3 picks Branch A or B!).',
    cta: 'Sweet! 🐾',
  },
  boss_warn: {
    icon: '⚠️',
    title: 'Boss Fight Tips!',
    body: 'Bosses telegraph big red slam circles — step out to DODGE! Hiss powers can interrupt them. Beating a boss every 5 rounds unlocks build-tailored Apex Evolutions!',
    cta: 'Ready! 💪',
  },
  synergy_tip: {
    icon: '🧶',
    title: 'Combos & Tower Fusions!',
    body: 'Mix two different status tags on a critter (like Yarn + Static = Thunder-Yarn!) for huge bonus explosions. Place compatible towers near each other to see a glowing link — unlocking a Lv 5 FUSION!',
    cta: 'Purr-fect!',
  },
  apex_unlock: {
    icon: '👑',
    title: 'Apex Evolutions Unlocked!',
    body: 'You beat a Boss! Open "Apex & XP Shop" to spend your Banked XP on massive Power Evolutions & Combo Capstones tailored specifically to your kitten’s build!',
    cta: 'Let’s check it!',
  },
};

interface CoachingPopupProps {
  tipId: TipId | null;
  onDismiss: () => void;
  onSkipAll: () => void;
}

export const CoachingPopup: React.FC<CoachingPopupProps> = ({ tipId, onDismiss, onSkipAll }) => {
  if (!tipId) return null;
  const tip = TIP_CONTENT[tipId];
  const isNightTip = tipId === 'night1_fight';

  return (
    <div
      className={`fixed left-1/2 -translate-x-1/2 z-40 w-[92vw] max-w-sm pointer-events-auto ${
        isNightTip ? 'top-20' : 'bottom-44 sm:bottom-36'
      }`}
    >
      <div className="rounded-2xl bg-[#fffbeb] border-[3px] border-slate-900 p-3 shadow-[0_6px_0_#18181b] text-slate-900">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="text-xl leading-none">{tip.icon}</span>
            <h3 className="text-xs sm:text-sm font-black text-slate-950">{tip.title}</h3>
          </div>
          <button
            onClick={onDismiss}
            className="rounded-lg bg-slate-200 hover:bg-slate-300 p-0.5 text-slate-800"
            aria-label="Close tip"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        <p className="text-[11px] sm:text-xs font-semibold text-slate-700 mt-1.5 leading-snug">
          {tip.body}
        </p>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <button
            onClick={onSkipAll}
            className="text-[10px] font-bold text-slate-500 underline hover:text-slate-800"
          >
            Hide all tips
          </button>
          <button
            onClick={onDismiss}
            className="rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-slate-900 px-3 py-1 text-[11px] font-black text-slate-950 active:scale-95"
          >
            {tip.cta}
          </button>
        </div>
      </div>
    </div>
  );
};

const ERA_ENEMY_IDS: Record<EraId, string[]> = {
  1: [
    'field_mouse',
    'cheese_sprinter',
    'cardboard_chewer',
    'tincan_mouse',
    'boss_tincan_squeaks',
    'boss_king_squeak',
  ],
  2: [
    'helmet_mouse',
    'sewer_rat',
    'acorn_sniper',
    'trashlid_rat',
    'boss_acorn_sgt',
    'boss_dumpster_baron',
  ],
  3: [
    'raccoon_bandito',
    'crow_bomber',
    'riot_rat',
    'cheese_golem',
    'boss_captain_caw',
    'boss_el_bandito',
  ],
  4: [
    'trenchcoat_rat',
    'possum_panzer',
    'skunk_bomber',
    'raccoon_sapper',
    'boss_stinkenstein',
    'boss_mega_possum',
  ],
  5: [
    'coyote_scout',
    'commando_raccoon',
    'burrow_badger',
    'laser_rat',
    'boss_bulldozer_badger',
    'boss_alpha_mecha',
  ],
};

function getEnemyCounterTip(def: EnemyDef): string {
  const tips: string[] = [];
  if (def.isBoss) {
    tips.push('Step out of red slam circles; Hiss interrupts!');
  }
  if (def.id === 'boss_mega_possum') {
    tips.push('Save a burst power for after its fake-out at 40% HP.');
  } else if (def.shield >= 200) {
    tips.push('Shatter shield fast with Static ⚡ or Hiss 💨.');
  }
  if (def.armor >= 20) {
    tips.push('Melt thick armor using Burn 🔥 or Laser beams.');
  } else if (def.armor >= 10) {
    tips.push('Burn 🔥 or Armor Shred cuts right through.');
  }
  if (def.speed >= 30) {
    tips.push('Slow fast packs with Yarn 🧶 or Scratchy lanes.');
  }
  if (def.targetsTowers) {
    tips.push('Intercept before it chews your Box Forts!');
  }
  if (def.splitOnDeath) {
    tips.push('Use AoE powers to clear spawned mini-rats.');
  }
  if (def.range > 0) {
    tips.push('Close distance or dodge incoming shots sideways.');
  }
  if (tips.length === 0) {
    tips.push('Auto-shots + any tower lane handle these easily.');
  }
  return tips.slice(0, 2).join(' ');
}

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
  kitten: KittenState;
  currentEra: EraId;
  currentRound: number;
}

type GuideTab = 'build' | 'critters' | 'basics' | 'combos' | 'fusions';

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  open,
  onClose,
  kitten,
  currentEra,
  currentRound,
}) => {
  const [tab, setTab] = useState<GuideTab>('build');
  const [selectedEra, setSelectedEra] = useState<EraId>(currentEra);
  const [showScaled, setShowScaled] = useState(true);

  useEffect(() => {
    if (open) {
      setSelectedEra(currentEra);
    }
  }, [open, currentEra]);

  if (!open) return null;

  const fur = FUR_PALETTES[kitten.fur];
  const splitCount = 1 + kitten.basicShotMods.splitCount;
  const shotLevelScale = 1 + (kitten.level - 1) * 0.045;
  const scaledShotDmg = Math.round(
    kitten.stats.attackDamage * shotLevelScale * (splitCount > 1 ? 0.85 : 1)
  );
  const powerLevelScale = 1 + (kitten.level - 1) * 0.085;
  const purchasedEvos = APEX_EVOLUTIONS.filter((e) => kitten.purchasedApexIds.includes(e.id));

  const scaleRound = selectedEra === currentEra ? currentRound : ERAS[selectedEra - 1].startRound;
  const scaleFactor = getRoundScaleFactor(scaleRound);
  const selectedEraDef = ERAS[selectedEra - 1];
  const eraEnemies = ERA_ENEMY_IDS[selectedEra]
    .map((id) => ENEMY_DEFS[id])
    .filter((d): d is EnemyDef => Boolean(d));

  const statItems = [
    {
      label: 'HP',
      value: `${Math.round(kitten.hp)}/${Math.round(kitten.maxHp)}`,
      sub: kitten.maxShield > 0 ? `+${Math.round(kitten.shield)}/${Math.round(kitten.maxShield)} SHD` : undefined,
      color: 'text-emerald-300',
    },
    {
      label: 'Paw-Shot Dmg',
      value: `${scaledShotDmg}${splitCount > 1 ? ` ×${splitCount}` : ''}`,
      sub: `Base ${Math.round(kitten.stats.attackDamage)}`,
      color: 'text-amber-300',
    },
    {
      label: 'Attack Spd',
      value: `${kitten.stats.attackSpeed.toFixed(2)}/s`,
      color: 'text-yellow-200',
    },
    {
      label: 'Range',
      value: `${Math.round(kitten.stats.attackRange)}px`,
      color: 'text-cyan-300',
    },
    {
      label: 'Move Spd',
      value: `${Math.round(kitten.stats.moveSpeed)}`,
      color: 'text-sky-300',
    },
    {
      label: 'Crit',
      value: `${Math.round(kitten.stats.critChance * 100)}%`,
      sub: `${kitten.stats.critMult.toFixed(2)}× dmg`,
      color: 'text-rose-300',
    },
    {
      label: 'Armor Shred',
      value: `${Math.round(kitten.stats.armorShred)}`,
      color: 'text-orange-300',
    },
    {
      label: 'Shield Mult',
      value: `${kitten.stats.shieldMult.toFixed(2)}×`,
      color: 'text-blue-300',
    },
    {
      label: 'Combo Dmg',
      value: `${kitten.stats.comboDmgMult.toFixed(2)}×`,
      sub: kitten.stats.comboCdrRefund > 0 ? `-${kitten.stats.comboCdrRefund.toFixed(1)}s CD` : undefined,
      color: 'text-fuchsia-300',
    },
    {
      label: 'Lifesteal',
      value: `${Math.round(kitten.stats.lifesteal * 100)}%`,
      color: 'text-pink-300',
    },
    {
      label: 'Gold Bonus',
      value: `+${Math.round(kitten.stats.goldBonus * 100)}%`,
      color: 'text-amber-200',
    },
    {
      label: 'XP Bonus',
      value: `+${Math.round(kitten.stats.xpBonus * 100)}%`,
      color: 'text-violet-300',
    },
  ];

  const mods = kitten.basicShotMods;
  const hasAnyMod =
    mods.splitCount > 0 ||
    mods.pierce > 0 ||
    mods.ricochet > 0 ||
    mods.statusOnThird !== null ||
    mods.gatlingApex ||
    mods.prismaticApex;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-2.5 sm:p-4">
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#241d34] border-2 border-amber-400/60 p-3 sm:p-4 shadow-2xl text-amber-50">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <h2 className="text-base sm:text-lg font-black text-amber-200 flex items-center gap-1.5">
            <HelpCircle className="w-5 h-5 text-amber-400 shrink-0" /> Kitten Field Guide
          </h2>
          <button
            onClick={onClose}
            className="rounded-xl bg-white/10 hover:bg-white/20 p-1.5"
            aria-label="Close field guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1 mb-3">
          {[
            { id: 'build' as const, label: 'Build' },
            { id: 'critters' as const, label: 'Critters' },
            { id: 'basics' as const, label: 'Basics' },
            { id: 'combos' as const, label: 'Combos' },
            { id: 'fusions' as const, label: 'Fusions' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-xl py-1.5 px-1 text-[10.5px] sm:text-xs font-black border transition-colors ${
                tab === t.id
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-white/5 border-white/10 text-purple-100/80 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'build' && (
          <div className="space-y-3 text-xs">
            {/* Kitten Header */}
            <div className="rounded-2xl bg-white/5 border border-amber-400/30 p-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl border-2 border-white/40 flex items-center justify-center shrink-0 relative overflow-hidden"
                  style={{ backgroundColor: fur.body }}
                >
                  <div
                    className="absolute bottom-0 w-7 h-3.5 rounded-t-full opacity-90"
                    style={{ backgroundColor: fur.belly }}
                  />
                  <span className="relative text-lg leading-none drop-shadow">🐱</span>
                </div>
                <div className="min-w-0">
                  <div className="font-black text-sm text-amber-100 truncate">{kitten.name}</div>
                  <div className="text-[10.5px] text-purple-200/85 font-semibold">
                    {fur.name} · <span className="text-amber-300 font-black">Lv {kitten.level}</span> · R{currentRound}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-black">
                <span className="rounded-lg bg-violet-500/25 border border-violet-300/40 px-2 py-1 text-violet-200">
                  ✨ {kitten.bankedXp} XP
                </span>
                <span className="rounded-lg bg-fuchsia-500/20 border border-fuchsia-300/35 px-2 py-1 text-fuchsia-200">
                  ⚡ {kitten.comboCount} Combos
                </span>
                {(kitten.bossEvolvesAvailable ?? 0) > 0 && (
                  <span className="rounded-lg bg-amber-400 text-slate-950 px-2 py-1">
                    👑 {kitten.bossEvolvesAvailable} Evolve!
                  </span>
                )}
              </div>
            </div>

            {/* Live Stats Grid */}
            <div>
              <div className="text-[10.5px] font-black uppercase tracking-wide text-amber-300/90 mb-1.5">
                Live Combat Stats
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {statItems.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl bg-white/5 border border-white/10 px-2.5 py-1.5"
                  >
                    <div className="text-[10px] text-purple-200/75 font-semibold">{s.label}</div>
                    <div className={`text-xs sm:text-sm font-black ${s.color}`}>{s.value}</div>
                    {s.sub && <div className="text-[9.5px] text-white/55 font-semibold">{s.sub}</div>}
                  </div>
                ))}
              </div>
            </div>

            {/* Basic Shot Mods */}
            <div>
              <div className="text-[10.5px] font-black uppercase tracking-wide text-amber-300/90 mb-1.5">
                Basic Paw-Shot Mods
              </div>
              {hasAnyMod ? (
                <div className="flex flex-wrap gap-1.5">
                  {mods.splitCount > 0 && (
                    <span className="rounded-lg bg-amber-500/20 border border-amber-300/40 px-2 py-1 text-[10.5px] font-black text-amber-200">
                      Split-Shot +{mods.splitCount}
                    </span>
                  )}
                  {mods.pierce > 0 && (
                    <span className="rounded-lg bg-cyan-500/20 border border-cyan-300/40 px-2 py-1 text-[10.5px] font-black text-cyan-200">
                      Pierce +{mods.pierce}
                    </span>
                  )}
                  {mods.ricochet > 0 && (
                    <span className="rounded-lg bg-emerald-500/20 border border-emerald-300/40 px-2 py-1 text-[10.5px] font-black text-emerald-200">
                      Ricochet +{mods.ricochet}
                    </span>
                  )}
                  {mods.statusOnThird && (
                    <span
                      className="rounded-lg border px-2 py-1 text-[10.5px] font-black"
                      style={{
                        backgroundColor: TAG_META[mods.statusOnThird].bg,
                        borderColor: TAG_META[mods.statusOnThird].color,
                        color: TAG_META[mods.statusOnThird].color,
                      }}
                    >
                      3rd Shot: {TAG_META[mods.statusOnThird].icon} {TAG_META[mods.statusOnThird].label}
                    </span>
                  )}
                  {mods.gatlingApex && (
                    <span className="rounded-lg bg-rose-500/25 border border-rose-300/50 px-2 py-1 text-[10.5px] font-black text-rose-200">
                      👑 Gatling Toe-Beans
                    </span>
                  )}
                  {mods.prismaticApex && (
                    <span className="rounded-lg bg-fuchsia-500/25 border border-fuchsia-300/50 px-2 py-1 text-[10.5px] font-black text-fuchsia-200">
                      🌈 Prismatic Paw-Bolts
                    </span>
                  )}
                </div>
              ) : (
                <div className="rounded-xl bg-white/5 border border-white/10 px-2.5 py-2 text-[11px] text-purple-200/75">
                  No shot mutations yet — pick Split-Shot, Pierce, Ricochet, or Infused Paws from your free Upgrade Drafts!
                </div>
              )}
            </div>

            {/* Equipped Powers */}
            <div>
              <div className="text-[10.5px] font-black uppercase tracking-wide text-amber-300/90 mb-1.5">
                Equipped Cooldown Powers
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {kitten.powers.map((slot, idx) => {
                  const def = POWER_DEFS[slot.id];
                  const evo = slot.evolvedId
                    ? APEX_EVOLUTIONS.find((e) => e.id === slot.evolvedId)
                    : null;
                  const liveDmg = Math.round(def.baseDamage * slot.damageMult * powerLevelScale);
                  const liveCd = (def.baseCooldown * slot.cooldownMult).toFixed(1);
                  const liveRad = Math.round(def.baseRadius * slot.areaMult);

                  return (
                    <div
                      key={`${slot.id}-${idx}`}
                      className="rounded-xl bg-white/5 border p-2.5"
                      style={{ borderColor: `${def.color}66` }}
                    >
                      <div className="flex items-start justify-between gap-1.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-lg leading-none">{def.icon}</span>
                          <div className="min-w-0">
                            <div className="text-xs font-black text-amber-50 truncate">
                              {def.name}
                            </div>
                            <div className="text-[10px] font-bold text-white/60">
                              Key {idx + 1} · Lv {slot.level}
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-wrap justify-end gap-1">
                          {def.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded px-1.5 py-0.5 text-[9.5px] font-black"
                              style={{
                                backgroundColor: TAG_META[tag].bg,
                                color: TAG_META[tag].color,
                              }}
                            >
                              {TAG_META[tag].icon} {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {evo && (
                        <div className="mt-1.5 rounded-lg bg-amber-400/15 border border-amber-300/40 px-2 py-0.5 text-[10px] font-black text-amber-200">
                          👑 Evolved: {evo.title}
                        </div>
                      )}

                      <div className="mt-1.5 flex flex-wrap gap-1.5 text-[10px] font-black">
                        {def.baseDamage > 0 && (
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-amber-300">
                            DMG {liveDmg}
                          </span>
                        )}
                        <span className="rounded bg-black/30 px-1.5 py-0.5 text-cyan-300">
                          CD {liveCd}s
                        </span>
                        <span className="rounded bg-black/30 px-1.5 py-0.5 text-emerald-300">
                          RAD {liveRad}px
                        </span>
                        {slot.extraCount > 0 && (
                          <span className="rounded bg-black/30 px-1.5 py-0.5 text-pink-300">
                            +{slot.extraCount} Extra
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-[10.5px] text-purple-100/80 leading-snug">
                        {evo ? evo.description : def.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Boss Evolutions */}
            <div>
              <div className="text-[10.5px] font-black uppercase tracking-wide text-amber-300/90 mb-1.5">
                Active Boss Evolutions ({purchasedEvos.length})
              </div>
              {purchasedEvos.length > 0 ? (
                <div className="space-y-1.5">
                  {purchasedEvos.map((evo) => (
                    <div
                      key={evo.id}
                      className="rounded-xl bg-amber-500/10 border border-amber-300/35 px-2.5 py-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-black text-amber-200">
                          👑 {evo.title}
                        </span>
                        <span className="text-[9.5px] uppercase font-bold text-amber-300/80">
                          {evo.kind}
                        </span>
                      </div>
                      <p className="text-[10.5px] text-purple-100/85 mt-0.5">{evo.description}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl bg-white/5 border border-white/10 px-2.5 py-2 text-[11px] text-purple-200/75">
                  None yet — defeat a Boss (every 5 rounds) to unlock 1 Apex Evolution pick!
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'critters' && (
          <div className="space-y-2.5 text-xs">
            {/* Era selector */}
            <div className="grid grid-cols-5 gap-1">
              {ERAS.map((era) => (
                <button
                  key={era.id}
                  onClick={() => setSelectedEra(era.id)}
                  className={`rounded-xl py-1 px-1 text-[10px] sm:text-[11px] font-black border transition-colors ${
                    selectedEra === era.id
                      ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                      : 'bg-white/5 border-white/10 text-purple-100/80 hover:bg-white/10'
                  }`}
                >
                  Era {era.id}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white/5 border border-white/10 px-2.5 py-1.5">
              <div>
                <div className="text-xs font-black text-amber-200">
                  {selectedEraDef.name}
                </div>
                <div className="text-[10px] text-purple-200/75">{selectedEraDef.subtitle}</div>
              </div>
              <button
                onClick={() => setShowScaled((s) => !s)}
                className="rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 px-2 py-1 text-[10px] font-black text-cyan-200"
              >
                {showScaled ? `Scaled: R${scaleRound}` : 'Base Stats'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {eraEnemies.map((def) => {
                const hp = showScaled ? Math.round(def.baseHp * scaleFactor.hpMult) : def.baseHp;
                const shield = showScaled
                  ? Math.round(def.shield * scaleFactor.hpMult)
                  : def.shield;
                const dmg = showScaled ? Math.round(def.damage * scaleFactor.dmgMult) : def.damage;

                return (
                  <div
                    key={def.id}
                    className={`rounded-xl p-2.5 border ${
                      def.isBoss
                        ? def.bossKind === 'era'
                          ? 'bg-rose-950/45 border-rose-400/50'
                          : 'bg-amber-950/40 border-amber-400/45'
                        : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1.5">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border-2"
                          style={{ backgroundColor: def.color, borderColor: def.accent }}
                        />
                        <span className="text-xs font-black text-amber-50 leading-tight">
                          {def.name}
                        </span>
                      </div>
                      {def.isBoss && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-black shrink-0 ${
                            def.bossKind === 'era'
                              ? 'bg-rose-500 text-white'
                              : 'bg-amber-400 text-slate-950'
                          }`}
                        >
                          {def.bossKind === 'era' ? 'ERA BOSS' : 'MINI-BOSS'}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-1 text-[9.5px] font-black">
                      <span className="rounded bg-black/35 px-1.5 py-0.5 text-emerald-300">
                        HP {hp.toLocaleString()}
                      </span>
                      <span className="rounded bg-black/35 px-1.5 py-0.5 text-sky-300">
                        SPD {def.speed}
                      </span>
                      <span className="rounded bg-black/35 px-1.5 py-0.5 text-orange-300">
                        ARM {def.armor}
                      </span>
                      {shield > 0 && (
                        <span className="rounded bg-black/35 px-1.5 py-0.5 text-blue-300">
                          SHD {shield.toLocaleString()}
                        </span>
                      )}
                      <span className="rounded bg-black/35 px-1.5 py-0.5 text-rose-300">
                        DMG {dmg}
                      </span>
                      {def.range > 0 && (
                        <span className="rounded bg-black/35 px-1.5 py-0.5 text-violet-300">
                          RNG {def.range}
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {def.targetsTowers && (
                        <span className="rounded bg-amber-500/20 border border-amber-300/35 px-1.5 py-0.5 text-[9px] font-black text-amber-200">
                          Targets Towers
                        </span>
                      )}
                      {def.range > 0 && (
                        <span className="rounded bg-violet-500/20 border border-violet-300/35 px-1.5 py-0.5 text-[9px] font-black text-violet-200">
                          Ranged
                        </span>
                      )}
                      {def.splitOnDeath && (
                        <span className="rounded bg-lime-500/20 border border-lime-300/35 px-1.5 py-0.5 text-[9px] font-black text-lime-200">
                          Splits on Death
                        </span>
                      )}
                      {def.id === 'boss_mega_possum' && (
                        <span className="rounded bg-pink-500/25 border border-pink-300/45 px-1.5 py-0.5 text-[9px] font-black text-pink-200">
                          Feigns Death at 40%
                        </span>
                      )}
                      {def.isBoss && (
                        <span className="rounded bg-rose-500/20 border border-rose-300/40 px-1.5 py-0.5 text-[9px] font-black text-rose-200">
                          Telegraphed Slam
                        </span>
                      )}
                    </div>

                    <p className="mt-1.5 text-[10.5px] text-purple-100/80 leading-snug">
                      <span className="font-black text-cyan-300">Counter:</span>{' '}
                      {getEnemyCounterTip(def)}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'basics' && (
          <div className="space-y-2 text-xs text-purple-100">
            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
              <div className="font-black text-amber-300 mb-0.5">☀️ Day → 😴 Cat Nap → 🌙 Night</div>
              <p>Place &amp; upgrade towers during Day using shared House Gold (same-day Undo is 100% free!). Tap <strong>Cat Nap!</strong> to heal up and start the night wave.</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
              <div className="font-black text-cyan-300 mb-0.5">🕹️ Mobile &amp; Desktop Controls</div>
              <p><strong>Hold &amp; drag anywhere</strong> on screen to move (Vampire Survivors style!) — or use <strong>WASD / Arrows</strong>. Basic paw-shots <strong>auto-fire</strong>! Tap your 2 Power buttons (or <strong>1 / 2</strong>) for big cooldown attacks.</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
              <div className="font-black text-pink-300 mb-0.5">🛡️ Countering Tough Critters</div>
              <p><strong>Armor</strong> mitigates small hits → melt it with <strong>Burn 🔥</strong> or Lasers. <strong>Shields</strong> block shots → shatter with <strong>Static ⚡</strong> or Hiss!</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
              <div className="font-black text-emerald-300 mb-0.5">👑 Upgrades &amp; 5-Round Bosses</div>
              <p>Every round gives a free 3-card Upgrade Draft. Every 5 rounds, defeating the Boss unlocks 1 build-tailored <strong>Apex Evolution</strong> bought with Banked XP!</p>
            </div>
            <div className="rounded-xl bg-white/5 border border-white/10 p-2.5">
              <div className="font-black text-amber-200 mb-0.5">🏡 Moving Up &amp; Co-op</div>
              <p>Every 10 rounds your family moves to a bigger home and refunds <strong>100% of old tower gold</strong>! Tap the Room Code pill to copy a one-tap co-op invite link.</p>
            </div>
          </div>
        )}

        {tab === 'combos' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {COMBO_DEFS.map((c) => (
              <div
                key={c.key}
                className="rounded-xl bg-white/5 border border-white/10 p-2.5"
              >
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <span className="text-xs font-black" style={{ color: c.color }}>
                    {c.name}
                  </span>
                  <span className="text-[10px] font-bold text-white/60 uppercase">
                    {c.tags[0]} + {c.tags[1]}
                  </span>
                </div>
                <p className="text-[11px] text-purple-100/85">{c.desc}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'fusions' && (
          <div className="space-y-2">
            <p className="text-[11px] text-purple-200/85 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              Place these pairs near each other to see a glowing synergy link — unlocking Fusion at Lv 5!
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TOWER_FUSIONS.map((f) => {
                const a = TOWER_DEFS[f.pair[0]];
                const b = TOWER_DEFS[f.pair[1]];
                return (
                  <div key={f.id} className="rounded-xl bg-white/5 border border-white/10 p-2.5">
                    <div className="text-xs font-black" style={{ color: f.color }}>
                      {f.icon} {f.name}
                    </div>
                    <div className="text-[10px] text-amber-200/90 mt-0.5">
                      {a.icon} {a.shortName} + {b.icon} {b.shortName}
                    </div>
                    <p className="text-[10.5px] text-purple-100/80 mt-0.5">{f.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
