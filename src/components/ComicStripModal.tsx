import React from 'react';
import { BookOpen } from 'lucide-react';
import type { ComicCritterKind, ComicMood, ComicPanel, ComicStrip } from '../game/comics';
import { FUR_PALETTES } from '../game/constants';
import type { FurId } from '../game/types';

interface ComicStripModalProps {
  comic: ComicStrip | null;
  kittenFur: FurId;
  kittenName: string;
  autoComics: boolean;
  onToggleAutoComics: (val: boolean) => void;
  onClose: () => void;
}

const MOOD_BG: Record<ComicMood, { top: string; bot: string; floor: string }> = {
  sunny: { top: '#fef3c7', bot: '#fde68a', floor: '#d97706' },
  alley: { top: '#4338ca', bot: '#6d28d9', floor: '#57534e' },
  cozy: { top: '#fef3c7', bot: '#fed7aa', floor: '#92400e' },
  tent: { top: '#bae6fd', bot: '#dcfce7', floor: '#15803d' },
  van: { top: '#fbcfe8', bot: '#fef3c7', floor: '#475569' },
  studio: { top: '#e0e7ff', bot: '#fef9c3', floor: '#78350f' },
  cottage: { top: '#bae6fd', bot: '#fef9c3', floor: '#16a34a' },
  spooky: { top: '#1e1b4b', bot: '#3b0764', floor: '#334155' },
  boss: { top: '#7f1d1d', bot: '#450a0a', floor: '#292524' },
};

const CRITTER_COLORS: Record<ComicCritterKind, string> = {
  none: '#9ca3af',
  mouse: '#9ca3af',
  cheese_mouse: '#fde047',
  tincan_mouse: '#94a3b8',
  rat: '#57534e',
  squirrel: '#ea580c',
  raccoon: '#475569',
  crow: '#1e293b',
  skunk: '#18181b',
  possum: '#a8a29e',
  coyote: '#a16207',
  badger: '#44403c',
  laser_rat: '#64748b',
  mecha: '#dc2626',
};

const PanelScene: React.FC<{ panel: ComicPanel; fur: FurId }> = ({ panel, fur }) => {
  const bg = MOOD_BG[panel.mood] ?? MOOD_BG.cozy;
  const pal = FUR_PALETTES[fur] ?? FUR_PALETTES.tabby;
  const isDark = panel.mood === 'alley' || panel.mood === 'spooky' || panel.mood === 'boss';

  return (
    <svg
      viewBox="0 0 320 175"
      className="w-full h-auto block rounded-xl border-[3px] border-slate-900 bg-white"
      role="img"
      aria-label={panel.caption}
    >
      <defs>
        <linearGradient id={`bg_${panel.mood}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bg.top} />
          <stop offset="100%" stopColor={bg.bot} />
        </linearGradient>
      </defs>
      {/* Sky/Wall */}
      <rect x="0" y="0" width="320" height="175" fill={`url(#bg_${panel.mood})`} />
      {/* Sun or Moon */}
      {isDark ? (
        <g>
          <circle cx="270" cy="34" r="16" fill="#fef08a" />
          <circle cx="262" cy="28" r="14" fill={bg.top} />
          <circle cx="48" cy="28" r="2" fill="#fff" />
          <circle cx="110" cy="20" r="1.5" fill="#fff" />
          <circle cx="215" cy="24" r="2" fill="#fff" />
        </g>
      ) : (
        <circle cx="275" cy="34" r="18" fill="#fde047" opacity="0.9" />
      )}
      {/* Ground */}
      <rect x="0" y="128" width="320" height="47" fill={bg.floor} />
      <line x1="0" y1="128" x2="320" y2="128" stroke="#18181b" strokeWidth="3" />

      {/* Background Prop */}
      {panel.prop === 'box' && (
        <g transform="translate(88,68)">
          <rect x="0" y="14" width="90" height="58" rx="4" fill="#d97706" stroke="#18181b" strokeWidth="3" />
          <polygon points="0,14 -16,0 32,0 32,14" fill="#f59e0b" stroke="#18181b" strokeWidth="2.5" />
          <polygon points="90,14 106,0 58,0 58,14" fill="#f59e0b" stroke="#18181b" strokeWidth="2.5" />
          <text x="45" y="48" textAnchor="middle" fill="#fef3c7" fontSize="13" fontWeight="900">HOME</text>
        </g>
      )}
      {panel.prop === 'tarp' && (
        <g transform="translate(70,56)">
          <polygon points="0,72 60,10 120,72" fill="#0284c7" stroke="#18181b" strokeWidth="3" />
          <circle cx="28" cy="40" r="4" fill="#fde047" />
          <circle cx="60" cy="22" r="4" fill="#f472b6" />
          <circle cx="92" cy="40" r="4" fill="#4ade80" />
        </g>
      )}
      {panel.prop === 'van' && (
        <g transform="translate(55,66)">
          <rect x="0" y="12" width="132" height="52" rx="12" fill="#ec4899" stroke="#18181b" strokeWidth="3" />
          <rect x="86" y="20" width="32" height="22" rx="4" fill="#bae6fd" stroke="#18181b" strokeWidth="2.5" />
          <circle cx="28" cy="64" r="12" fill="#18181b" />
          <circle cx="28" cy="64" r="5" fill="#cbd5e1" />
          <circle cx="104" cy="64" r="12" fill="#18181b" />
          <circle cx="104" cy="64" r="5" fill="#cbd5e1" />
        </g>
      )}
      {panel.prop === 'fence' && (
        <g fill="#f8fafc" stroke="#18181b" strokeWidth="2">
          {[12, 34, 56, 78, 240, 262, 284].map((fx) => (
            <rect key={fx} x={fx} y="96" width="14" height="36" rx="2" />
          ))}
        </g>
      )}
      {panel.prop === 'pancakes' && (
        <g transform="translate(135,108)">
          <ellipse cx="22" cy="18" rx="24" ry="7" fill="#fef3c7" stroke="#18181b" strokeWidth="2.2" />
          <ellipse cx="22" cy="12" rx="20" ry="6" fill="#d97706" stroke="#18181b" strokeWidth="2" />
          <ellipse cx="22" cy="6" rx="19" ry="6" fill="#f59e0b" stroke="#18181b" strokeWidth="2" />
          <rect x="17" y="0" width="10" height="5" fill="#fde047" stroke="#18181b" strokeWidth="1.5" />
        </g>
      )}
      {panel.prop === 'coffee' && (
        <g transform="translate(154,104)">
          <rect x="0" y="6" width="18" height="20" rx="4" fill="#f8fafc" stroke="#18181b" strokeWidth="2.5" />
          <path d="M18,10 Q25,14 18,22" fill="none" stroke="#18181b" strokeWidth="2.5" />
          <path d="M6,2 Q8,-4 6,-9 M12,2 Q14,-4 12,-9" fill="none" stroke="#fff" strokeWidth="2" opacity="0.8" />
        </g>
      )}
      {panel.prop === 'medal' && (
        <g transform="translate(150,76)">
          <line x1="0" y1="0" x2="10" y2="20" stroke="#ef4444" strokeWidth="5" />
          <line x1="20" y1="0" x2="10" y2="20" stroke="#3b82f6" strokeWidth="5" />
          <circle cx="10" cy="24" r="11" fill="#fde047" stroke="#18181b" strokeWidth="2.5" />
          <text x="10" y="28" textAnchor="middle" fontSize="11" fontWeight="900">★</text>
        </g>
      )}
      {panel.prop === 'yarn' && (
        <g transform="translate(214,114)">
          <circle cx="14" cy="14" r="15" fill="#ec4899" stroke="#18181b" strokeWidth="2.5" />
          <path d="M4,8 Q16,22 26,10 M6,22 Q18,6 24,20" fill="none" stroke="#fbcfe8" strokeWidth="2" />
        </g>
      )}
      {panel.prop === 'tuna' && (
        <g transform="translate(148,106)">
          <rect x="0" y="6" width="32" height="20" rx="4" fill="#3b82f6" stroke="#18181b" strokeWidth="2.5" />
          <ellipse cx="16" cy="6" rx="16" ry="5" fill="#cbd5e1" stroke="#18181b" strokeWidth="2" />
          <text x="16" y="20" textAnchor="middle" fontSize="8" fill="#fff" fontWeight="900">TUNA</text>
        </g>
      )}
      {panel.prop === 'heater' && (
        <g transform="translate(226,90)">
          <rect x="0" y="0" width="34" height="42" rx="5" fill="#f8fafc" stroke="#18181b" strokeWidth="2.5" />
          <line x1="7" y1="10" x2="27" y2="10" stroke="#fb923c" strokeWidth="3" />
          <line x1="7" y1="19" x2="27" y2="19" stroke="#fb923c" strokeWidth="3" />
          <line x1="7" y1="28" x2="27" y2="28" stroke="#fb923c" strokeWidth="3" />
        </g>
      )}
      {panel.prop === 'laserdot' && (
        <g>
          <circle cx="242" cy="126" r="10" fill="#ef4444" opacity="0.35" />
          <circle cx="242" cy="126" r="4.5" fill="#ef4444" />
        </g>
      )}

      {/* Sam */}
      {panel.showSam && (
        <g transform="translate(52,82)">
          <rect x="-14" y="18" width="28" height="32" rx="8" fill="#3b82f6" stroke="#18181b" strokeWidth="2.5" />
          <circle cx="0" cy="4" r="16" fill="#fed7aa" stroke="#18181b" strokeWidth="2.5" />
          <path d="M-16,1 Q0,-22 16,1 Z" fill="#1d4ed8" stroke="#18181b" strokeWidth="2.5" />
          <circle cx="-5" cy="4" r="2.2" fill="#18181b" />
          <circle cx="5" cy="4" r="2.2" fill="#18181b" />
          <path d={panel.familyHappy ? 'M-6,10 Q0,16 6,10' : 'M-4,11 L4,11'} fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* Maya */}
      {panel.showMaya && (
        <g transform="translate(96,84)">
          <circle cx="14" cy="-12" r="8" fill="#78350f" stroke="#18181b" strokeWidth="2.2" />
          <rect x="-13" y="18" width="26" height="30" rx="8" fill="#ec4899" stroke="#18181b" strokeWidth="2.5" />
          <circle cx="0" cy="4" r="15.5" fill="#fed7aa" stroke="#18181b" strokeWidth="2.5" />
          <path d="M-16,2 Q0,-20 16,2" fill="#78350f" stroke="#18181b" strokeWidth="2.5" />
          <circle cx="-5" cy="4" r="2.2" fill="#18181b" />
          <circle cx="5" cy="4" r="2.2" fill="#18181b" />
          <path d={panel.familyHappy ? 'M-6,10 Q0,16 6,10' : 'M-4,11 L4,11'} fill="none" stroke="#18181b" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* Player's Kitten! */}
      {panel.showKitten && (
        <g transform={panel.critter ? 'translate(84,110)' : 'translate(182,110)'}>
          <path d="M-16,12 Q-30,0 -24,-12" fill="none" stroke={pal.body} strokeWidth="6" strokeLinecap="round" />
          <polygon points="-14,-8 -18,-26 -4,-14" fill={pal.body} stroke="#18181b" strokeWidth="2.5" />
          <polygon points="14,-8 18,-26 4,-14" fill={pal.body} stroke="#18181b" strokeWidth="2.5" />
          <ellipse cx="0" cy="4" rx="20" ry="18" fill={pal.body} stroke="#18181b" strokeWidth="2.8" />
          <ellipse cx="0" cy="11" rx="11" ry="8" fill={pal.belly} />
          {panel.kittenHappy ? (
            <>
              <path d="M-9,0 Q-6,-5 -3,0" fill="none" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M3,0 Q6,-5 9,0" fill="none" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="-7" cy="0" r="3" fill="#18181b" />
              <circle cx="7" cy="0" r="3" fill="#18181b" />
              <circle cx="-6" cy="-1.2" r="1.2" fill="#fff" />
              <circle cx="8" cy="-1.2" r="1.2" fill="#fff" />
            </>
          )}
          <circle cx="0" cy="5" r="2.6" fill={pal.nose} />
          <path d="M-14,4 L-24,2 M-14,8 L-24,10 M14,4 L24,2 M14,8 L24,10" stroke="#18181b" strokeWidth="1.4" />
        </g>
      )}

      {/* Goofy Critter */}
      {panel.critter && panel.critter !== 'none' && (
        <g transform="translate(232,106)">
          {/* Tail */}
          <path d="M18,10 Q38,2 34,-14" fill="none" stroke={panel.critter === 'squirrel' ? '#ea580c' : '#fda4af'} strokeWidth={panel.critter === 'squirrel' ? 9 : 4} strokeLinecap="round" />
          {/* Ears */}
          <circle cx="-16" cy="-18" r="10" fill={CRITTER_COLORS[panel.critter]} stroke="#18181b" strokeWidth="2.5" />
          <circle cx="16" cy="-18" r="10" fill={CRITTER_COLORS[panel.critter]} stroke="#18181b" strokeWidth="2.5" />
          {/* Body */}
          {panel.critter === 'mecha' ? (
            <rect x="-24" y="-22" width="48" height="44" rx="10" fill={CRITTER_COLORS[panel.critter]} stroke="#fde047" strokeWidth="3.5" />
          ) : (
            <circle cx="0" cy="0" r="24" fill={CRITTER_COLORS[panel.critter]} stroke="#18181b" strokeWidth="3" />
          )}
          {/* Eyes/mask */}
          {panel.critterHat === 'mask' || panel.critter === 'raccoon' ? (
            <rect x="-18" y="-9" width="36" height="11" rx="4" fill="#18181b" />
          ) : null}
          {panel.critterHat === 'laser' || panel.critter === 'mecha' ? (
            <rect x="-16" y="-8" width="32" height="8" rx="3" fill="#ef4444" />
          ) : (
            <>
              <circle cx="-8" cy="-3" r="5" fill="#fff" />
              <circle cx="8" cy="-3" r="5" fill="#fff" />
              <circle cx="-9" cy="-3" r="2.6" fill="#18181b" />
              <circle cx="7" cy="-3" r="2.6" fill="#18181b" />
            </>
          )}
          <circle cx="0" cy="7" r="3.5" fill="#fb7185" />
          {/* Hats */}
          {panel.critterHat === 'tincan' && (
            <rect x="-15" y="-32" width="30" height="15" rx="3" fill="#cbd5e1" stroke="#18181b" strokeWidth="2.5" />
          )}
          {panel.critterHat === 'helmet' && (
            <path d="M-18,-10 A18,18 0 0,1 18,-10 Z" fill="#b91c1c" stroke="#18181b" strokeWidth="2.5" />
          )}
          {panel.critterHat === 'crown' && (
            <polygon points="-14,-18 -14,-36 -5,-26 0,-38 5,-26 14,-36 14,-18" fill="#facc15" stroke="#18181b" strokeWidth="2.5" />
          )}
        </g>
      )}

      {/* SFX Burst */}
      {panel.sfx && (
        <g transform="translate(274,142) rotate(-10)">
          <rect x="-32" y="-12" width="64" height="22" rx="6" fill="#fde047" stroke="#18181b" strokeWidth="2.5" />
          <text x="0" y="3" textAnchor="middle" fill="#18181b" fontSize="11" fontWeight="900">
            {panel.sfx}
          </text>
        </g>
      )}

      {/* Top Caption Banner */}
      <rect x="8" y="7" width="188" height="19" rx="4" fill="#fef08a" stroke="#18181b" strokeWidth="2" />
      <text x="14" y="20" fill="#18181b" fontSize="9.5" fontWeight="900">
        {panel.caption}
      </text>
    </svg>
  );
};

export const ComicStripModal: React.FC<ComicStripModalProps> = ({
  comic,
  kittenFur,
  kittenName,
  autoComics,
  onToggleAutoComics,
  onClose,
}) => {
  if (!comic) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
      <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto rounded-3xl bg-[#fffbeb] border-[4px] border-slate-900 p-3.5 sm:p-5 shadow-[0_10px_0_#18181b] text-slate-900">
        {/* Comic Header */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className="rounded-lg border-2 border-slate-900 px-2 py-0.5 text-[10px] font-black tracking-wide text-slate-950"
              style={{ backgroundColor: comic.badgeColor }}
            >
              {comic.badge}
            </span>
            <h2 className="text-base sm:text-xl font-black tracking-tight text-slate-950 leading-tight">
              {comic.title}
            </h2>
          </div>
          <BookOpen className="w-5 h-5 text-slate-700 shrink-0" />
        </div>

        {/* 1 or 2 Comic Panels */}
        <div
          className={`grid gap-3 ${
            comic.panels.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1 max-w-md mx-auto'
          }`}
        >
          {comic.panels.map((p, i) => (
            <div key={i} className="flex flex-col gap-1.5">
              <PanelScene panel={p} fur={kittenFur} />
              {p.speech && (
                <div className="rounded-2xl bg-white border-[2.5px] border-slate-900 px-3 py-2 text-xs font-bold text-slate-900 shadow-[0_3px_0_#18181b]">
                  <span className="text-[10px] font-black uppercase text-pink-600 mr-1.5">
                    {p.speaker === 'Kitten' ? kittenName : p.speaker}:
                  </span>
                  “{p.speech}”
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer Controls */}
        <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
          <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={autoComics}
              onChange={(e) => onToggleAutoComics(e.target.checked)}
              className="rounded border-slate-900 accent-amber-500"
            />
            Show story comics automatically
          </label>

          <button
            onClick={onClose}
            className="rounded-2xl bg-amber-400 hover:bg-amber-300 border-[3px] border-slate-900 shadow-[0_4px_0_#18181b] active:translate-y-0.5 active:shadow-none px-5 py-2 text-sm font-black text-slate-950 transition-all"
          >
            {comic.buttonText}
          </button>
        </div>
      </div>
    </div>
  );
};
