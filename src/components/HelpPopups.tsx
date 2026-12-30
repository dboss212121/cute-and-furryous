import React, { useState } from 'react';
import { HelpCircle, Sparkles, X } from 'lucide-react';
import { COMBO_DEFS } from '../game/powers';
import { TOWER_DEFS, TOWER_FUSIONS } from '../game/towers';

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

interface HowToPlayModalProps {
  open: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ open, onClose }) => {
  const [tab, setTab] = useState<'basics' | 'combos' | 'fusions'>('basics');
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
      <div className="w-full max-w-xl max-h-[88vh] overflow-y-auto rounded-3xl bg-[#241d34] border-2 border-amber-400/60 p-4 shadow-2xl text-amber-50">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-lg font-black text-amber-200 flex items-center gap-1.5">
            <HelpCircle className="w-5 h-5 text-amber-400" /> Kitten Field Guide
          </h2>
          <button onClick={onClose} className="rounded-xl bg-white/10 hover:bg-white/20 p-1.5">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-3 gap-1.5 mb-3">
          {[
            { id: 'basics' as const, label: 'Basics & Controls' },
            { id: 'combos' as const, label: '6 Status Combos' },
            { id: 'fusions' as const, label: 'Tower Fusions' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`rounded-xl py-1.5 text-[11px] font-black border ${
                tab === t.id
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-white/5 border-white/10 text-purple-100/80'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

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
              <p>Every round gives a free 3-card Upgrade Draft. Every 5 rounds, defeating the Boss unlocks build-tailored <strong>Apex Evolutions</strong> bought with Banked XP!</p>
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
