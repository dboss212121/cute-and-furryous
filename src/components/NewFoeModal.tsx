import React, { useEffect, useRef } from 'react';
import { Shield, Swords, X } from 'lucide-react';
import { getEnemyIntel, getRoundScaleFactor, type EnemyDef } from '../game/enemies';
import { getEnemySprite } from '../game/sprites';

interface NewFoeModalProps {
  foes: EnemyDef[];
  round: number;
  onClose: () => void;
}

const EnemySpritePreview: React.FC<{ def: EnemyDef }> = ({ def }) => {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const spr = getEnemySprite(def.shape, def.color, def.accent, 0, false, def.hat === 'laser');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const pad = 6;
    const sc = Math.min((canvas.width - pad * 2) / spr.width, (canvas.height - pad * 2) / spr.height);
    const dw = Math.round(spr.width * sc);
    const dh = Math.round(spr.height * sc);
    ctx.drawImage(spr, Math.round((canvas.width - dw) / 2), Math.round((canvas.height - dh) / 2), dw, dh);
  }, [def]);

  return (
    <canvas
      ref={ref}
      width={68}
      height={68}
      className="w-[68px] h-[68px] rounded-2xl bg-slate-950/70 border-2 border-white/20 shrink-0"
    />
  );
};

export const NewFoeModal: React.FC<NewFoeModalProps> = ({ foes, round, onClose }) => {
  if (foes.length === 0) return null;
  const scale = getRoundScaleFactor(round);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3">
      <div className="w-full max-w-lg max-h-[88vh] overflow-y-auto rounded-3xl bg-[#241d34] border-[3px] border-rose-400 p-4 shadow-[0_10px_0_#0f0a19] text-amber-50">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <div className="text-[10.5px] font-black uppercase tracking-widest text-rose-300">
              ⚠️ Intel Briefing • Round {round}
            </div>
            <h2 className="text-lg font-black text-amber-200 leading-tight">
              New Critter{foes.length > 1 ? 's' : ''} Incoming!
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl bg-white/10 hover:bg-white/20 p-1.5"
            aria-label="Close new foe briefing"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3">
          {foes.map((def) => {
            const intel = getEnemyIntel(def);
            const hp = Math.round(def.baseHp * scale.hpMult);
            const shield = Math.round(def.shield * scale.hpMult);
            const dmg = Math.round(def.damage * scale.dmgMult);
            return (
              <div
                key={def.id}
                className={`rounded-2xl p-3 border-2 ${
                  def.isBoss
                    ? 'bg-rose-950/55 border-amber-400'
                    : 'bg-white/5 border-white/15'
                }`}
              >
                <div className="flex items-center gap-3">
                  <EnemySpritePreview def={def} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-black text-amber-100 leading-tight">
                        {def.name}
                      </h3>
                      {def.isBoss && (
                        <span className="rounded px-1.5 py-0.5 text-[9.5px] font-black bg-amber-400 text-slate-950 shrink-0">
                          {def.bossKind === 'era' ? 'ERA BOSS' : 'MINI-BOSS'}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1 text-[9.5px] font-black">
                      <span className="rounded bg-black/40 px-1.5 py-0.5 text-emerald-300">
                        HP {hp.toLocaleString()}
                      </span>
                      <span className="rounded bg-black/40 px-1.5 py-0.5 text-sky-300">
                        SPD {def.speed}
                      </span>
                      <span className="rounded bg-black/40 px-1.5 py-0.5 text-orange-300">
                        ARM {def.armor}
                      </span>
                      {shield > 0 && (
                        <span className="rounded bg-black/40 px-1.5 py-0.5 text-blue-300">
                          SHD {shield.toLocaleString()}
                        </span>
                      )}
                      <span className="rounded bg-black/40 px-1.5 py-0.5 text-rose-300">
                        DMG {dmg}
                      </span>
                    </div>
                    {intel.traits.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {intel.traits.map((tr) => (
                          <span
                            key={tr}
                            className="rounded bg-purple-500/25 border border-purple-300/40 px-1.5 py-0.5 text-[9px] font-black text-purple-100"
                          >
                            {tr}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
                  <div className="rounded-xl bg-rose-950/45 border border-rose-400/30 p-2">
                    <div className="font-black text-rose-300 flex items-center gap-1 text-[10px] uppercase mb-0.5">
                      <Swords className="w-3 h-3" /> How It Attacks
                    </div>
                    <p className="text-purple-100/90 leading-snug">{intel.attackDesc}</p>
                  </div>
                  <div className="rounded-xl bg-emerald-950/45 border border-emerald-400/30 p-2">
                    <div className="font-black text-emerald-300 flex items-center gap-1 text-[10px] uppercase mb-0.5">
                      <Shield className="w-3 h-3" /> How To Defend
                    </div>
                    <p className="text-purple-100/90 leading-snug">{intel.defendTip}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={onClose}
          className="mt-3.5 w-full rounded-2xl bg-amber-400 hover:bg-amber-300 border-2 border-slate-950 py-2 text-sm font-black text-slate-950 active:scale-95"
        >
          Got it! Ready to Defend 🐾
        </button>
      </div>
    </div>
  );
};
