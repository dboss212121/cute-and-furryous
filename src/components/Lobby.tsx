import React, { useState } from 'react';
import { Copy, Play, RefreshCw, Sparkles, Upload, Users } from 'lucide-react';
import { FUR_PALETTES, TAG_META } from '../game/constants';
import { ERAS } from '../game/eras';
import { ARCHETYPES, POWER_DEFS, POWER_LIST } from '../game/powers';
import type { ArchetypeId, EraId, FurId, PlayerInitConfig, PowerId, SavePayload } from '../game/types';

interface LobbyProps {
  savedGame: SavePayload | null;
  initialJoinCode: string;
  onStartSolo: (cfg: PlayerInitConfig, startEra: EraId, isSandbox: boolean) => void;
  onContinueSave: () => void;
  onImportSaveCode: (code: string) => boolean;
  onHostCoop: (cfg: PlayerInitConfig, startEra: EraId, isSandbox: boolean) => void;
  onJoinCoop: (code: string, cfg: PlayerInitConfig) => void;
  netError: string | null;
  busy: boolean;
}

const FUR_IDS: FurId[] = ['tabby', 'calico', 'tuxedo', 'void', 'snowball', 'cosmic'];

export const Lobby: React.FC<LobbyProps> = ({
  savedGame,
  initialJoinCode,
  onStartSolo,
  onContinueSave,
  onImportSaveCode,
  onHostCoop,
  onJoinCoop,
  netError,
  busy,
}) => {
  const [name, setName] = useState('Mittens');
  const [archetype, setArchetype] = useState<ArchetypeId>('fuzzball');
  const [fur, setFur] = useState<FurId>('calico');
  const [powers, setPowers] = useState<[PowerId, PowerId]>(['yarn_nova', 'static_pounce']);
  const [customMode, setCustomMode] = useState(false);
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [startEra, setStartEra] = useState<EraId>(1);
  const [joinCode, setJoinCode] = useState(initialJoinCode);
  const [showImport, setShowImport] = useState(false);
  const [importText, setImportText] = useState('');
  const [importMsg, setImportMsg] = useState('');

  const selectArchetype = (id: Exclude<ArchetypeId, 'custom'>) => {
    const def = ARCHETYPES.find((a) => a.id === id)!;
    setArchetype(id);
    setFur(def.fur);
    setPowers([...def.powers] as [PowerId, PowerId]);
    setName(def.name);
    setCustomMode(false);
  };

  const togglePower = (pid: PowerId) => {
    setCustomMode(true);
    setArchetype('custom');
    if (powers[0] === pid || powers[1] === pid) return;
    setPowers([powers[1], pid]);
  };

  const buildCfg = (): PlayerInitConfig => ({
    id: 'local',
    name: name.trim() || 'Kitten',
    fur,
    archetype: customMode ? 'custom' : archetype,
    powers,
  });

  const handleImport = () => {
    if (onImportSaveCode(importText)) {
      setImportMsg('PURR-FECT! Save loaded!');
    } else {
      setImportMsg('Hiss! Invalid save code (starts with KHTD1:)');
    }
  };

  const p0 = POWER_DEFS[powers[0]];
  const p1 = POWER_DEFS[powers[1]];

  return (
    <div className="fixed inset-0 overflow-y-auto bg-gradient-to-b from-[#1e1b2e] via-[#2b203a] to-[#1a1526] text-amber-50 p-3 sm:p-5">
      <div className="mx-auto max-w-2xl pb-8">
        {/* Title Banner */}
        <div className="text-center pt-2 pb-3">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/40 px-3 py-0.5 text-[11px] font-bold tracking-wide text-amber-200 mb-2">
            <span>🐾</span> PART 1: ROUNDS 1–50 • BOX TO COTTAGE
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-amber-100 drop-shadow">
            Kitten Home Tower Defense
          </h1>
          <p className="text-base sm:text-xl font-extrabold text-pink-300 mt-0.5">
            Cute and <span className="underline decoration-wavy decoration-amber-400">Furryous</span>
          </p>
          <p className="text-xs text-purple-200/80 mt-1">
            Day Build → Quick Cat Nap → Night Fight • Up to 4p PeerJS Co-op!
          </p>
        </div>

        {/* Kitten Creator Card */}
        <div className="rounded-2xl bg-[#261f35]/90 border border-white/10 p-3.5 shadow-xl mb-3">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h2 className="text-sm font-black uppercase tracking-wider text-amber-300">
              1. Pick Your Kitten
            </h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value.slice(0, 14))}
              placeholder="Kitten name"
              className="rounded-lg bg-black/30 border border-white/15 px-2.5 py-1 text-xs font-bold text-amber-100 w-32 focus:outline-none focus:border-amber-400"
            />
          </div>

          {/* 4 Archetypes */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
            {ARCHETYPES.map((arch) => {
              const active = !customMode && archetype === arch.id;
              const pal = FUR_PALETTES[arch.fur];
              return (
                <button
                  key={arch.id}
                  onClick={() => selectArchetype(arch.id)}
                  className={`rounded-xl p-2 text-left border transition-all active:scale-95 ${
                    active
                      ? 'bg-amber-500/25 border-amber-400 shadow-lg shadow-amber-500/10'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className="inline-block w-5 h-5 rounded-full border border-black/40 shrink-0"
                      style={{ backgroundColor: pal.body }}
                    />
                    <span className="text-[11px] font-black leading-tight truncate">
                      {arch.name}
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-amber-200/80">{arch.title}</div>
                  <div className="text-[9px] text-purple-200/75 mt-1 flex gap-1">
                    <span>{POWER_DEFS[arch.powers[0]].icon}</span>
                    <span>{POWER_DEFS[arch.powers[1]].icon}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Fur color row */}
          <div className="flex items-center gap-1.5 flex-wrap mb-3">
            <span className="text-[11px] font-bold text-purple-200/80 mr-1">Fur:</span>
            {FUR_IDS.map((fid) => {
              const pal = FUR_PALETTES[fid];
              return (
                <button
                  key={fid}
                  onClick={() => setFur(fid)}
                  title={pal.name}
                  className={`w-7 h-7 rounded-full border-2 transition-transform active:scale-90 ${
                    fur === fid ? 'border-amber-300 scale-110' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: pal.body }}
                />
              );
            })}
          </div>

          {/* Custom 2-of-8 Cooldown Powers */}
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] font-bold text-purple-200/90">
              2 Cooldown Powers (tap any 2 to mix &amp; match!):
            </span>
            <span className="text-[11px] font-black text-amber-300">
              {p0.icon} {p0.shortName} + {p1.icon} {p1.shortName}
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {POWER_LIST.map((pid) => {
              const def = POWER_DEFS[pid];
              const isSelected = powers[0] === pid || powers[1] === pid;
              return (
                <button
                  key={pid}
                  onClick={() => togglePower(pid)}
                  className={`rounded-lg p-1.5 text-left border transition-all active:scale-95 ${
                    isSelected
                      ? 'bg-pink-500/25 border-pink-400'
                      : 'bg-black/20 border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black">
                      {def.icon} {def.shortName}
                    </span>
                    <span className="text-[9px] text-white/60">{def.baseCooldown}s</span>
                  </div>
                  <div className="flex gap-1 mt-0.5 flex-wrap">
                    {def.tags.map((t) => (
                      <span
                        key={t}
                        className="text-[8.5px] font-bold px-1 rounded"
                        style={{ backgroundColor: TAG_META[t].bg, color: TAG_META[t].color }}
                      >
                        {TAG_META[t].icon} {t}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sandbox / Era Jump Toggle */}
        <div className="rounded-2xl bg-[#261f35]/90 border border-white/10 p-3 mb-3">
          <button
            onClick={() => setSandboxOpen((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-black text-cyan-300"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              Era Jump / Sandbox Test Drive (Optional)
            </span>
            <span className="text-amber-200">{sandboxOpen ? 'Hide ▲' : `Era ${startEra} ▼`}</span>
          </button>
          {sandboxOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5 mt-2.5">
              {ERAS.map((e) => (
                <button
                  key={e.id}
                  onClick={() => setStartEra(e.id)}
                  className={`rounded-xl p-2 text-left border text-[10px] transition-all ${
                    startEra === e.id
                      ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100'
                      : 'bg-black/25 border-white/10 text-purple-200/80'
                  }`}
                >
                  <div className="font-black">Era {e.id}: R{e.startRound}</div>
                  <div className="truncate">{e.name}</div>
                  {e.id > 1 && (
                    <div className="text-[9px] text-amber-300 mt-0.5">
                      Lv{e.sandboxLevel} • {e.sandboxGold}g
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Saved Campaign Continue */}
        {savedGame && (
          <div className="rounded-2xl bg-emerald-900/35 border border-emerald-400/40 p-3 mb-3 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-black text-emerald-300">Saved Campaign Found!</div>
              <div className="text-[11px] text-emerald-100/80">
                Round {savedGame.round} • Era {savedGame.era} • {savedGame.houseGold}g
              </div>
            </div>
            <button
              onClick={onContinueSave}
              className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-3.5 py-2 flex items-center gap-1.5 active:scale-95"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Continue
            </button>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
          <button
            disabled={busy}
            onClick={() => onStartSolo(buildCfg(), startEra, startEra > 1)}
            className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black py-3.5 px-4 shadow-lg flex items-center justify-center gap-2 text-sm active:scale-95 disabled:opacity-50"
          >
            <Play className="w-4 h-4 fill-current" />
            {startEra > 1 ? `Play Solo (Era ${startEra} Jump)` : 'Play Solo Campaign'}
          </button>
          <button
            disabled={busy}
            onClick={() => onHostCoop(buildCfg(), startEra, startEra > 1)}
            className="rounded-2xl bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-400 hover:to-purple-400 text-white font-black py-3.5 px-4 shadow-lg flex items-center justify-center gap-2 text-sm active:scale-95 disabled:opacity-50"
          >
            <Users className="w-4 h-4" />
            {busy ? 'Opening Room...' : 'Host Co-op (2–4p)'}
          </button>
        </div>

        {/* Join PeerJS Room */}
        <div className="rounded-2xl bg-[#261f35]/90 border border-white/10 p-3 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
          <div className="flex-1 flex items-center gap-2">
            <span className="text-xs font-black text-purple-200 whitespace-nowrap">Join Code:</span>
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="ABCD"
              className="flex-1 rounded-xl bg-black/35 border border-white/15 px-3 py-2 text-sm font-black tracking-widest uppercase text-amber-200 focus:outline-none focus:border-pink-400"
            />
          </div>
          <button
            disabled={busy || joinCode.trim().length < 4}
            onClick={() => onJoinCoop(joinCode.trim(), buildCfg())}
            className="rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-slate-950 font-black text-xs px-4 py-2.5 active:scale-95"
          >
            Join Friend’s House
          </button>
        </div>

        {netError && (
          <div className="mt-2.5 rounded-xl bg-rose-500/20 border border-rose-400/50 px-3 py-2 text-xs font-bold text-rose-200">
            😿 {netError}
          </div>
        )}

        {/* Import save code toggle */}
        <div className="mt-3 text-center">
          <button
            onClick={() => setShowImport((v) => !v)}
            className="text-[11px] font-bold text-purple-200/75 hover:text-amber-200 inline-flex items-center gap-1"
          >
            <Upload className="w-3 h-3" /> Import Save Code
          </button>
          {showImport && (
            <div className="mt-2 rounded-xl bg-black/30 border border-white/10 p-2.5 flex flex-col gap-2">
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={2}
                placeholder="Paste KHTD1:... save code here"
                className="w-full rounded-lg bg-black/40 border border-white/15 p-2 text-[10px] font-mono text-amber-100"
              />
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-amber-200">{importMsg}</span>
                <button
                  onClick={handleImport}
                  className="rounded-lg bg-amber-500 text-slate-950 font-black text-xs px-3 py-1"
                >
                  Load Code
                </button>
              </div>
            </div>
          )}
        </div>
        {/* Subtle note */}
        <div className="mt-3 flex items-center justify-center gap-1 text-[10px] text-purple-200/55">
          <Copy className="w-3 h-3" /> Share your room link during co-op so phones join in one tap!
        </div>
      </div>
    </div>
  );
};
