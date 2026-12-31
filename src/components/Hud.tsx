import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Copy, HelpCircle, Home, Moon, Save, Sparkles, Volume2, VolumeX, Lock, Wrench, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';
import { getHomeRepairCost, getTowerRepairCost } from '../game/constants';
import { getEraDef } from '../game/eras';
import { POWER_DEFS } from '../game/powers';
import { TOWER_DEFS, TOWER_LIST } from '../game/towers';
import type { GameState, KittenState, TowerId } from '../game/types';

interface HudProps {
  state: GameState;
  localKitten: KittenState;
  roomCode: string;
  muted: boolean;
  selectedTowerType: TowerId | null;
  onSelectTowerType: (id: TowerId | null) => void;
  onToggleMute: () => void;
  onOpenUpgrades: (tab: 'draft' | 'apex' | 'train') => void;
  onOpenHelp: () => void;
  onOpenComic: () => void;
  onOpenHome: () => void;
  onRepairAll: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitMap: () => void;
  onReadyNap: () => void;
  onCastPower: (slot: 0 | 1) => void;
  onMoveInput: (dx: number, dy: number) => void;
  onCopyInvite: () => void;
  onExportSave: () => void;
  onLeaveToLobby: () => void;
}

export const Hud: React.FC<HudProps> = ({
  state,
  localKitten,
  roomCode,
  muted,
  selectedTowerType,
  onSelectTowerType,
  onToggleMute,
  onOpenUpgrades,
  onOpenHelp,
  onOpenComic,
  onOpenHome,
  onRepairAll,
  onZoomIn,
  onZoomOut,
  onFitMap,
  onReadyNap,
  onCastPower,
  onMoveInput,
  onCopyInvite,
  onExportSave,
  onLeaveToLobby,
}) => {
  const eraDef = getEraDef(state.era);
  const readyCount = state.kittens.filter((k) => k.readyForNap).length;
  const totalPlayers = state.kittens.length;
  const draftCount = localKitten.pendingDrafts.length;
  const bossTokens = localKitten.bossEvolvesAvailable ?? 0;
  const hasApex = localKitten.apexUnlockedTier > 0;
  const hpFrac = Math.max(0, state.houseHp / Math.max(1, state.houseMaxHp));
  const xpFrac = Math.min(1, localKitten.xp / Math.max(1, localKitten.xpToNext));
  const upgradableTowers = state.towers.filter(
    (tw) => tw.level < 5 && state.houseGold >= TOWER_DEFS[tw.type].cost * [0, 1.0, 1.75, 2.8, 4.2][tw.level]
  ).length;
  const homeFixCost = getHomeRepairCost(state.houseHp, state.houseMaxHp);
  const towerFixCost = state.towers.reduce(
    (sum, tw) => sum + getTowerRepairCost(TOWER_DEFS[tw.type].cost, tw.hp, tw.maxHp),
    0
  );
  const totalFixCost = homeFixCost + towerFixCost;

  // Vampire Survivors floating tethered joystick with multi-layer stuck-input failsafes
  const [hasDraggedOnce, setHasDraggedOnce] = useState(false);
  const [floatStick, setFloatStick] = useState<{
    active: boolean;
    ox: number;
    oy: number;
    kx: number;
    ky: number;
  }>({ active: false, ox: 0, oy: 0, kx: 0, ky: 0 });
  const touchOriginRef = useRef<{ x: number; y: number; pointerId: number } | null>(null);
  const padRef = useRef<HTMLDivElement | null>(null);
  const onMoveInputRef = useRef(onMoveInput);
  onMoveInputRef.current = onMoveInput;

  const resetStick = useCallback(() => {
    const prev = touchOriginRef.current;
    touchOriginRef.current = null;
    if (prev && padRef.current) {
      try {
        if (padRef.current.hasPointerCapture(prev.pointerId)) {
          padRef.current.releasePointerCapture(prev.pointerId);
        }
      } catch {
        // Ignore release errors when pointer is already gone
      }
    }
    setFloatStick((p) => (p.active ? { active: false, ox: 0, oy: 0, kx: 0, ky: 0 } : p));
    onMoveInputRef.current(0, 0);
  }, []);

  // Reset stick immediately on phase transitions or unmount so unmounting mid-drag never sticks!
  useEffect(() => {
    if (state.phase !== 'night') resetStick();
    return () => resetStick();
  }, [state.phase, resetStick]);

  // Global window failsafe while active (catches missed pointerup, OS gestures, tab switch, blur)
  useEffect(() => {
    if (!floatStick.active) return;
    const onWinUp = (e: PointerEvent) => {
      if (!touchOriginRef.current || touchOriginRef.current.pointerId === e.pointerId) {
        resetStick();
      }
    };
    const onWinCancel = () => resetStick();
    const onVisChange = () => {
      if (document.hidden) resetStick();
    };
    window.addEventListener('pointerup', onWinUp, true);
    window.addEventListener('pointercancel', onWinCancel, true);
    window.addEventListener('blur', onWinCancel);
    document.addEventListener('visibilitychange', onVisChange);
    return () => {
      window.removeEventListener('pointerup', onWinUp, true);
      window.removeEventListener('pointercancel', onWinCancel, true);
      window.removeEventListener('blur', onWinCancel);
      document.removeEventListener('visibilitychange', onVisChange);
    };
  }, [floatStick.active, resetStick]);

  const handleStickStart = (e: React.PointerEvent<HTMLDivElement>) => {
    // Always let a fresh touch replace/negate any stale pointer so the stick can never lock up!
    if (touchOriginRef.current !== null && touchOriginRef.current.pointerId !== e.pointerId) {
      resetStick();
    }
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Some mobile WebViews throw on synthetic pointers; window listeners still handle release
    }
    touchOriginRef.current = { x: e.clientX, y: e.clientY, pointerId: e.pointerId };
    setHasDraggedOnce(true);
    setFloatStick({
      active: true,
      ox: e.clientX,
      oy: e.clientY,
      kx: e.clientX,
      ky: e.clientY,
    });
    onMoveInputRef.current(0, 0);
  };

  const handleStickMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const orig = touchOriginRef.current;
    if (!orig || orig.pointerId !== e.pointerId) return;
    // Failsafe: if mouse button is no longer held, immediately stop
    if (e.pointerType === 'mouse' && (e.buttons & 1) === 0) {
      resetStick();
      return;
    }
    const maxR = 44;
    const fullSpeedR = 26;
    const deadzone = 5;
    let dx = e.clientX - orig.x;
    let dy = e.clientY - orig.y;
    const d = Math.hypot(dx, dy);

    // Tether/pull origin behind finger like Vampire Survivors for instant direction reversal!
    if (d > maxR) {
      const pull = d - maxR;
      orig.x += (dx / d) * pull;
      orig.y += (dy / d) * pull;
      dx = e.clientX - orig.x;
      dy = e.clientY - orig.y;
    }

    const nd = Math.hypot(dx, dy);
    if (nd < deadzone) {
      onMoveInputRef.current(0, 0);
    } else {
      const mag = Math.min(1, (nd - deadzone) / (fullSpeedR - deadzone));
      onMoveInputRef.current((dx / nd) * mag, (dy / nd) * mag);
    }

    setFloatStick({
      active: true,
      ox: orig.x,
      oy: orig.y,
      kx: e.clientX,
      ky: e.clientY,
    });
  };

  const handleStickEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (touchOriginRef.current && touchOriginRef.current.pointerId !== e.pointerId) return;
    resetStick();
  };

  const p0 = POWER_DEFS[localKitten.powers[0].id];
  const p1 = POWER_DEFS[localKitten.powers[1].id];
  const cd0 = localKitten.powers[0].cooldownRemaining;
  const cd1 = localKitten.powers[1].cooldownRemaining;
  const maxCd0 = p0.baseCooldown * localKitten.powers[0].cooldownMult;
  const maxCd1 = p1.baseCooldown * localKitten.powers[1].cooldownMult;

  return (
    <>
      {/* TOP COMPACT BAR */}
      <div className="fixed top-0 left-0 right-0 z-20 pointer-events-none p-1.5 sm:p-2">
        <div className="mx-auto max-w-5xl flex items-center justify-between gap-1.5 flex-wrap pointer-events-auto">
          {/* Left: Era / Round / House HP */}
          <div className="flex items-center gap-2 rounded-xl bg-slate-950/85 backdrop-blur border border-white/15 px-2.5 py-1 shadow-lg">
            <div>
              <div className="text-[10px] font-black text-amber-300 leading-none">
                R{state.round}/{state.maxRound} • E{state.era} • {state.spawns.length}🚪
              </div>
              <div className="text-[9px] text-white/70 truncate max-w-[110px]">{eraDef.name}</div>
            </div>
            <div className="w-20 sm:w-28">
              <div className="flex justify-between text-[9px] font-bold">
                <span>HP</span>
                <span>{Math.ceil(state.houseHp)}/{state.houseMaxHp}</span>
              </div>
              <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                <div
                  className={`h-full transition-all ${
                    hpFrac > 0.5 ? 'bg-emerald-400' : hpFrac > 0.25 ? 'bg-amber-400' : 'bg-rose-500'
                  }`}
                  style={{ width: `${hpFrac * 100}%` }}
                />
              </div>
            </div>
          </div>

          {/* Center: Gold + Kitten Level/XP */}
          <div className="flex items-center gap-2 rounded-xl bg-slate-950/85 backdrop-blur border border-white/15 px-2.5 py-1 shadow-lg">
            <div className="text-xs font-black text-amber-300">🪙 {state.houseGold}g</div>
            <div className="h-4 w-px bg-white/15" />
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-black text-cyan-300">Lv{localKitten.level}</span>
              <div className="w-14 sm:w-20 h-1.5 rounded-full bg-white/15 overflow-hidden">
                <div className="h-full bg-cyan-400" style={{ width: `${xpFrac * 100}%` }} />
              </div>
              <span className="text-[10px] font-bold text-purple-200">{localKitten.bankedXp}xp</span>
            </div>
          </div>

          {/* Right: Room Code + Controls */}
          <div className="flex items-center gap-1">
            {roomCode && (
              <button
                onClick={onCopyInvite}
                className="rounded-xl bg-pink-600/85 hover:bg-pink-500 border border-pink-300/40 px-2 py-1.5 text-[10px] font-black flex items-center gap-1 shadow"
                title="Copy Co-op Invite Link"
              >
                <Copy className="w-3 h-3" /> {roomCode}
              </button>
            )}
            <button
              onClick={onOpenComic}
              className="rounded-xl bg-slate-950/85 border border-white/15 p-1.5 hover:bg-white/10"
              title="Story Comic"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
            </button>
            <button
              onClick={onOpenHelp}
              className="rounded-xl bg-slate-950/85 border border-white/15 p-1.5 hover:bg-white/10"
              title="How to Play & Combos"
            >
              <HelpCircle className="w-3.5 h-3.5 text-cyan-300" />
            </button>
            <button
              onClick={onExportSave}
              className="rounded-xl bg-slate-950/85 border border-white/15 p-1.5 hover:bg-white/10"
              title="Copy Save Code"
            >
              <Save className="w-3.5 h-3.5 text-emerald-300" />
            </button>
            <button
              onClick={onToggleMute}
              className="rounded-xl bg-slate-950/85 border border-white/15 p-1.5 hover:bg-white/10"
              title={muted ? 'Unmute' : 'Mute'}
            >
              {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-amber-200" />}
            </button>
            <button
              onClick={onLeaveToLobby}
              className="rounded-xl bg-slate-950/85 border border-white/15 p-1.5 hover:bg-white/10"
              title="Back to Lobby"
            >
              <Home className="w-3.5 h-3.5 text-white/80" />
            </button>
          </div>
        </div>

        {/* Day compact zoom controls (top-right) */}
        {state.phase === 'day' && (
          <div className="mx-auto max-w-5xl flex justify-end mt-1.5 pointer-events-none">
            <div className="pointer-events-auto inline-flex items-center gap-1 rounded-xl bg-slate-950/85 border border-white/15 p-1 shadow-lg">
              <button
                onClick={onZoomOut}
                className="rounded-lg bg-white/10 hover:bg-white/20 p-1 text-amber-200"
                title="Zoom Out"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={onFitMap}
                className="rounded-lg bg-white/10 hover:bg-white/20 px-1.5 py-0.5 text-[10px] font-black text-amber-100 flex items-center gap-0.5"
                title="Fit Map"
                aria-label="Fit map"
              >
                <Maximize2 className="w-3 h-3" /> Fit
              </button>
              <button
                onClick={onZoomIn}
                className="rounded-lg bg-white/10 hover:bg-white/20 p-1 text-amber-200"
                title="Zoom In"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Era / Boss banners */}
        {state.eraBannerTimer > 0 && (
          <div className="mx-auto mt-2 max-w-md rounded-xl bg-amber-500/95 text-slate-950 px-3 py-1.5 text-center text-xs font-black shadow-xl animate-bounce">
            🏡 {state.eraBannerText}
          </div>
        )}
        {state.bossBannerTimer > 0 && (
          <div className="mx-auto mt-2 max-w-md rounded-xl bg-rose-600/95 text-white px-3 py-1.5 text-center text-xs font-black shadow-xl border-2 border-amber-300">
            ⚠️ BOSS INCOMING: {state.bossBannerName.toUpperCase()}!
          </div>
        )}
      </div>

      {/* DAY PHASE BOTTOM DOCK: Towers + Upgrade Shop + Home + Repair All + Cat Nap! */}
      {state.phase === 'day' && (
        <div className="fixed bottom-0 left-0 right-0 z-20 p-1.5 sm:p-2 pointer-events-none">
          <div className="mx-auto max-w-4xl flex flex-col gap-1.5 pointer-events-auto">
            {/* Prominent Upgrade & Boss Evolve Call-Out Pills */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                {draftCount > 0 && (
                  <button
                    onClick={() => onOpenUpgrades('draft')}
                    className="rounded-xl px-3 py-1.5 text-xs font-black flex items-center gap-1.5 shadow-[0_3px_0_#0f0a19] border-2 border-emerald-200 bg-emerald-500 text-slate-950 animate-pulse active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> FREE UPGRADE! ({draftCount})
                  </button>
                )}
                {bossTokens > 0 && (
                  <button
                    onClick={() => onOpenUpgrades('apex')}
                    className="rounded-xl px-3 py-1.5 text-xs font-black flex items-center gap-1.5 shadow-[0_3px_0_#0f0a19] border-2 border-amber-300 bg-gradient-to-r from-amber-400 to-pink-500 text-slate-950 animate-bounce active:scale-95"
                  >
                    👑 BOSS EVOLVE! ({bossTokens} pick)
                  </button>
                )}
                {draftCount === 0 && bossTokens === 0 && (
                  <button
                    onClick={() => onOpenUpgrades(hasApex ? 'apex' : 'train')}
                    className="rounded-xl px-3 py-1.5 text-xs font-black flex items-center gap-1.5 shadow-[0_3px_0_#0f0a19] border-2 border-white/25 bg-slate-900/95 text-amber-200 active:scale-95"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> {hasApex ? 'Apex & XP Shop' : 'XP Training'}
                  </button>
                )}
                <button
                  onClick={onOpenHome}
                  className="rounded-xl px-2.5 py-1.5 text-xs font-black flex items-center gap-1 shadow-[0_3px_0_#0f0a19] border-2 border-purple-300/60 bg-purple-950/95 text-purple-100 hover:bg-purple-900 active:scale-95"
                >
                  <Home className="w-3.5 h-3.5 text-amber-300" /> Home
                </button>
                {totalFixCost > 0 && (
                  <button
                    disabled={state.houseGold < totalFixCost}
                    onClick={onRepairAll}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-black flex items-center gap-1 shadow-[0_3px_0_#0f0a19] border-2 active:scale-95 ${
                      state.houseGold >= totalFixCost
                        ? 'border-emerald-200 bg-emerald-600 text-white hover:bg-emerald-500'
                        : 'border-white/15 bg-slate-800 text-white/40'
                    }`}
                  >
                    <Wrench className="w-3.5 h-3.5" /> Fix All ({totalFixCost}g)
                  </button>
                )}
                {upgradableTowers > 0 && (
                  <span className="rounded-xl bg-amber-950/90 border border-amber-400/50 px-2.5 py-1 text-[10.5px] font-black text-amber-200">
                    ↑ {upgradableTowers} tower{upgradableTowers > 1 ? 's' : ''} ready — tap!
                  </span>
                )}
                {selectedTowerType && (
                  <button
                    onClick={() => onSelectTowerType(null)}
                    className="rounded-xl bg-slate-800/95 border-2 border-rose-300/60 px-2.5 py-1.5 text-[11px] font-bold text-rose-200"
                  >
                    Cancel Build ✕
                  </button>
                )}
              </div>

              <button
                onClick={onReadyNap}
                className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-black flex items-center gap-1.5 shadow-xl border-2 active:scale-95 ${
                  localKitten.readyForNap
                    ? 'bg-indigo-500 text-white border-indigo-200'
                    : 'bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 border-amber-100'
                }`}
              >
                <Moon className="w-4 h-4 fill-current" />
                {totalPlayers > 1
                  ? `Cat Nap! (${readyCount}/${totalPlayers})`
                  : 'Cat Nap! (Start Night)'}
              </button>
            </div>

            {/* Horizontal scrollable Tower build bar */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 rounded-2xl bg-slate-950/88 backdrop-blur border border-white/15 p-1.5 shadow-2xl">
              {TOWER_LIST.map((tid) => {
                const def = TOWER_DEFS[tid];
                const unlocked = state.round >= def.unlockRound;
                const affordable = state.houseGold >= def.cost;
                const selected = selectedTowerType === tid;
                return (
                  <button
                    key={tid}
                    disabled={!unlocked}
                    onClick={() => onSelectTowerType(selected ? null : tid)}
                    className={`shrink-0 rounded-xl px-2.5 py-1.5 border text-left transition-all active:scale-95 min-w-[78px] ${
                      !unlocked
                        ? 'bg-black/30 border-white/10 opacity-50'
                        : selected
                        ? 'bg-amber-500/35 border-amber-300 shadow-lg'
                        : affordable
                        ? 'bg-white/10 border-white/15 hover:bg-white/15'
                        : 'bg-white/5 border-rose-500/30 opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-base leading-none">{unlocked ? def.icon : '🔒'}</span>
                      <span className={`text-[10px] font-black ${affordable && unlocked ? 'text-amber-300' : 'text-white/60'}`}>
                        {unlocked ? `${def.cost}g` : `R${def.unlockRound}`}
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-white/90 mt-0.5 truncate max-w-[74px]">
                      {def.shortName}
                    </div>
                    {!unlocked && (
                      <div className="flex items-center gap-0.5 text-[8.5px] text-amber-200/70">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* NIGHT PHASE: Vampire Survivors Floating Tethered Joystick + 2 Cooldown Power Buttons */}
      {state.phase === 'night' && (
        <>
          {/* Full-viewport press-and-drag movement pad (below top bar & power buttons!) */}
          <div
            ref={padRef}
            data-testid="floating-joystick-pad"
            onPointerDown={handleStickStart}
            onPointerMove={handleStickMove}
            onPointerUp={handleStickEnd}
            onPointerCancel={handleStickEnd}
            onLostPointerCapture={resetStick}
            className="fixed inset-0 z-10 touch-none cursor-grab active:cursor-grabbing"
          />

          {/* Floating ring drawn right under thumb/cursor when pressed */}
          {floatStick.active && (
            <div data-testid="floating-joystick-visual" className="fixed inset-0 z-10 pointer-events-none">
              <div
                className="fixed w-[88px] h-[88px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-300/60 bg-slate-950/25"
                style={{ left: floatStick.ox, top: floatStick.oy }}
              />
              <div
                className="fixed w-10 h-10 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-amber-400/75 shadow-lg"
                style={{ left: floatStick.kx, top: floatStick.ky }}
              />
            </div>
          )}

          <div className="fixed bottom-0 left-0 right-0 z-20 pointer-events-none p-3 flex items-end justify-between">
            {/* Subtle drag hint until first drag (positioned cleanly above corner Mini-Map!) */}
            <div className="min-w-[80px]">
              {!hasDraggedOnce && (
                <div className="fixed bottom-[94px] sm:bottom-[110px] left-2.5 rounded-full bg-slate-950/85 border border-white/25 px-3 py-1 text-[10px] font-bold text-amber-200 shadow-lg">
                  👆 Hold &amp; drag anywhere to move
                </div>
              )}
            </div>

            {/* Wave progress pill */}
            <div className="hidden sm:flex items-center gap-2 rounded-full bg-slate-950/75 border border-white/15 px-3 py-1 text-[11px] font-bold text-amber-100">
              <span>Night {state.round}</span>
              <span>•</span>
              <span>{state.enemies.length + state.spawnQueue.length} critters left</span>
            </div>

            {/* 2 Cooldown Power Buttons (bottom-right) */}
            <div className="pointer-events-auto flex items-center gap-2.5">
              {[
                { slot: 0 as const, def: p0, cd: cd0, maxCd: maxCd0, keyLabel: '1', evolved: Boolean(localKitten.powers[0].evolvedId) },
                { slot: 1 as const, def: p1, cd: cd1, maxCd: maxCd1, keyLabel: '2', evolved: Boolean(localKitten.powers[1].evolvedId) },
              ].map(({ slot, def, cd, maxCd, keyLabel, evolved }) => {
                const ready = cd <= 0 && !localKitten.downed;
                const frac = maxCd > 0 ? Math.min(1, cd / maxCd) : 0;
                return (
                  <button
                    key={slot}
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      onCastPower(slot);
                    }}
                    disabled={!ready}
                    className={`relative w-[72px] h-[72px] sm:w-[82px] sm:h-[78px] rounded-2xl border-2 flex flex-col items-center justify-center shadow-xl overflow-hidden active:scale-90 transition-transform ${
                      ready
                        ? evolved
                          ? 'border-amber-300 shadow-amber-400/40'
                          : 'border-white/80'
                        : 'border-white/25 opacity-85'
                    }`}
                    style={{
                      backgroundColor: ready ? def.color : '#1e293b',
                    }}
                  >
                    {/* Cooldown wipe overlay */}
                    {!ready && (
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-black/65"
                        style={{ height: `${frac * 100}%` }}
                      />
                    )}
                    <span className="text-2xl relative z-10 leading-none">{def.icon}</span>
                    <span className="text-[8.5px] font-black relative z-10 text-slate-950 bg-white/85 px-1 rounded mt-0.5 leading-tight whitespace-nowrap">
                      {ready ? def.shortName : `${cd.toFixed(1)}s`}
                    </span>
                    <span className="hidden sm:block absolute top-0.5 right-0.5 z-10 text-[9px] font-black text-white bg-black/55 px-1 rounded">
                      {keyLabel}
                    </span>
                    {evolved && (
                      <span className="absolute top-0.5 left-1 z-10 text-[9px]">👑</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </>
  );
};
