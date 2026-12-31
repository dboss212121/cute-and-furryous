import React, { useCallback, useEffect, useRef, useState } from 'react';
import { CatNapBanner } from './components/CatNapBanner';
import { ComicStripModal } from './components/ComicStripModal';
import { CoachingPopup, HowToPlayModal, type TipId } from './components/HelpPopups';
import { HomeInspector } from './components/HomeInspector';
import { Hud } from './components/Hud';
import { Lobby } from './components/Lobby';
import { NewFoeModal } from './components/NewFoeModal';
import { RoundVictoryCard } from './components/RoundVictoryCard';
import { TowerInspector } from './components/TowerInspector';
import { UpgradeModal } from './components/UpgradeModal';
import { soundEngine } from './game/audio';
import { getComicForRound, type ComicStrip } from './game/comics';
import { TILE_SIZE } from './game/constants';
import { getNewEnemiesForRound, type EnemyDef } from './game/enemies';
import { GameEngine } from './game/engine';
import {
  computeWorldTransform,
  getFitScale,
  renderGame,
  type CameraState,
  type WorldTransform,
} from './game/renderer';
import { decodeSaveCode, encodeSaveCode, loadCampaign, saveCampaign } from './game/storage';
import type {
  EraId,
  GameState,
  NetMessage,
  PlayerInitConfig,
  SavePayload,
  TowerId,
} from './game/types';
import { PeerManager, type PeerRole } from './net/peerManager';

export default function App() {
  const [inGame, setInGame] = useState(false);
  const [savedGame, setSavedGame] = useState<SavePayload | null>(() => loadCampaign());
  const [uiState, setUiState] = useState<GameState | null>(null);
  const [role, setRole] = useState<PeerRole>('solo');
  const [roomCode, setRoomCode] = useState('');
  const [localId, setLocalId] = useState('local');
  const [netError, setNetError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [muted, setMuted] = useState(false);
  const [selectedTowerType, setSelectedTowerType] = useState<TowerId | null>(null);
  const [selectedTowerUid, setSelectedTowerUid] = useState<string | null>(null);
  const [homeOpen, setHomeOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [upgradeTab, setUpgradeTab] = useState<'draft' | 'apex' | 'train'>('draft');
  const [helpOpen, setHelpOpen] = useState(false);
  const [activeComic, setActiveComic] = useState<ComicStrip | null>(null);
  const [victoryCardOpen, setVictoryCardOpen] = useState(false);
  const [newFoeList, setNewFoeList] = useState<EnemyDef[]>([]);
  const [autoComics, setAutoComics] = useState<boolean>(() => {
    try {
      return localStorage.getItem('khtd_auto_comics_v1') !== 'false';
    } catch {
      return true;
    }
  });
  const [activeTip, setActiveTip] = useState<TipId | null>(null);
  const [seenTips, setSeenTips] = useState<Set<TipId>>(() => {
    try {
      const raw = localStorage.getItem('khtd_seen_tips_v1');
      if (raw) return new Set(JSON.parse(raw) as TipId[]);
    } catch {}
    return new Set();
  });
  const [tipsDisabled, setTipsDisabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem('khtd_tips_off_v1') === 'true';
    } catch {
      return false;
    }
  });
  const lastComicRoundRef = useRef(-1);
  const lastVictoryRoundRef = useRef(-1);
  const lastNewFoeRoundRef = useRef(-1);
  const lastAutoUpgradeRoundRef = useRef(-1);

  const initialJoinCode =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('join')?.toUpperCase() || ''
      : '';

  const engineRef = useRef<GameEngine | null>(null);
  const guestStateRef = useRef<GameState | null>(null);
  const peerRef = useRef<PeerManager | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const transformRef = useRef<WorldTransform | null>(null);
  const hoverCellRef = useRef<{ gx: number; gy: number } | null>(null);
  const selectedTowerTypeRef = useRef<TowerId | null>(null);
  const selectedTowerUidRef = useRef<string | null>(null);
  const homeOpenRef = useRef(false);
  const cameraRef = useRef<CameraState & { manualDay: boolean; lastEra: number }>({
    cx: 0,
    cy: 0,
    zoom: 1,
    manualDay: false,
    lastEra: 0,
  });
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const panStateRef = useRef<{
    startX: number;
    startY: number;
    startCx: number;
    startCy: number;
    moved: boolean;
    pinchDist: number;
    pinchZoom: number;
  }>({ startX: 0, startY: 0, startCx: 0, startCy: 0, moved: false, pinchDist: 0, pinchZoom: 1 });
  const localIdRef = useRef('local');
  const roleRef = useRef<PeerRole>('solo');
  const keysRef = useRef<Set<string>>(new Set());
  const stickRef = useRef({ dx: 0, dy: 0 });
  const lastSavedRoundRef = useRef(-1);

  useEffect(() => {
    selectedTowerTypeRef.current = selectedTowerType;
  }, [selectedTowerType]);
  useEffect(() => {
    selectedTowerUidRef.current = selectedTowerUid;
  }, [selectedTowerUid]);
  useEffect(() => {
    homeOpenRef.current = homeOpen;
  }, [homeOpen]);
  useEffect(() => {
    localIdRef.current = localId;
  }, [localId]);
  useEffect(() => {
    roleRef.current = role;
  }, [role]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 2400);
  }, []);

  const ensurePeer = useCallback(() => {
    if (!peerRef.current) {
      peerRef.current = new PeerManager({
        onStatus: (msg) => showToast(msg),
        onError: (msg) => setNetError(msg),
        onHostMessage: (peerId, msg) => {
          const eng = engineRef.current;
          if (!eng) return;
          if (msg.type === 'join_info') {
            const added = eng.addLateJoiningKitten({ ...msg.config, id: peerId, isHost: false });
            if (added) {
              peerRef.current?.sendToGuest(peerId, {
                type: 'welcome',
                playerId: peerId,
                state: eng.state,
              });
              showToast(`${added.name} joined the house! 🐾`);
            } else {
              peerRef.current?.sendToGuest(peerId, {
                type: 'error',
                message: 'House is full (max 4 kittens)!',
              });
            }
          } else if (msg.type === 'input') {
            eng.setPlayerInput(peerId, msg.dx, msg.dy);
          } else if (msg.type === 'cast_power') {
            eng.castPower(peerId, msg.slot);
          } else if (msg.type === 'place_tower') {
            eng.placeTower(peerId, msg.towerId, msg.gx, msg.gy);
          } else if (msg.type === 'upgrade_tower') {
            eng.upgradeTower(msg.towerUid, msg.branch, msg.fuse);
          } else if (msg.type === 'sell_tower') {
            eng.sellTower(msg.towerUid);
          } else if (msg.type === 'pick_draft') {
            eng.pickDraft(peerId, msg.draftIndex, msg.cardId);
          } else if (msg.type === 'upgrade_home') {
            eng.upgradeHome(msg.track);
          } else if (msg.type === 'repair_home') {
            eng.repairHome();
          } else if (msg.type === 'repair_tower') {
            eng.repairTower(msg.towerUid);
          } else if (msg.type === 'repair_all') {
            eng.repairAll();
          } else if (msg.type === 'buy_apex') {
            eng.buyApex(peerId, msg.apexId);
          } else if (msg.type === 'train_stat') {
            eng.trainStat(peerId, msg.stat);
          } else if (msg.type === 'ready_nap') {
            eng.setReadyForNap(peerId, msg.ready);
          } else if (msg.type === 'retry_era') {
            eng.retryCurrentEra();
          }
        },
        onGuestMessage: (msg) => {
          if (msg.type === 'welcome') {
            setLocalId(msg.playerId);
            localIdRef.current = msg.playerId;
            guestStateRef.current = msg.state;
            setUiState(msg.state);
            setInGame(true);
            setBusy(false);
          } else if (msg.type === 'state') {
            guestStateRef.current = msg.state;
          } else if (msg.type === 'sfx') {
            msg.names.forEach((s) => soundEngine.play(s));
          } else if (msg.type === 'error') {
            setNetError(msg.message);
            showToast(msg.message);
          }
        },
        onGuestLeft: (peerId) => {
          engineRef.current?.removeKitten(peerId);
        },
      });
    }
    return peerRef.current;
  }, [showToast]);

  const sendAction = useCallback((msg: NetMessage) => {
    const r = roleRef.current;
    if (r === 'guest') {
      peerRef.current?.sendToHost(msg);
      return;
    }
    const eng = engineRef.current;
    if (!eng) return;
    const pid = localIdRef.current;
    if (msg.type === 'place_tower') {
      const res = eng.placeTower(pid, msg.towerId, msg.gx, msg.gy);
      if (!res.ok && res.reason) showToast(res.reason);
    } else if (msg.type === 'upgrade_tower') {
      const res = eng.upgradeTower(msg.towerUid, msg.branch, msg.fuse);
      if (!res.ok && res.reason) showToast(res.reason);
    } else if (msg.type === 'sell_tower') {
      eng.sellTower(msg.towerUid);
    } else if (msg.type === 'upgrade_home') {
      const res = eng.upgradeHome(msg.track);
      if (!res.ok && res.reason) showToast(res.reason);
    } else if (msg.type === 'repair_home') {
      eng.repairHome();
    } else if (msg.type === 'repair_tower') {
      eng.repairTower(msg.towerUid);
    } else if (msg.type === 'repair_all') {
      eng.repairAll();
    } else if (msg.type === 'pick_draft') {
      eng.pickDraft(pid, msg.draftIndex, msg.cardId);
    } else if (msg.type === 'buy_apex') {
      eng.buyApex(pid, msg.apexId);
    } else if (msg.type === 'train_stat') {
      eng.trainStat(pid, msg.stat);
    } else if (msg.type === 'ready_nap') {
      eng.setReadyForNap(pid, msg.ready);
    } else if (msg.type === 'cast_power') {
      eng.castPower(pid, msg.slot);
    } else if (msg.type === 'retry_era') {
      eng.retryCurrentEra();
    }
  }, [showToast]);

  const startSolo = (cfg: PlayerInitConfig, startEra: EraId, isSandbox: boolean) => {
    soundEngine.unlock();
    soundEngine.play('meow');
    peerRef.current?.destroy();
    const eng = new GameEngine([{ ...cfg, id: 'local', isHost: true }], {
      startEra,
      isSandbox,
      seed: Date.now() & 0xfffffff,
    });
    engineRef.current = eng;
    setRole('solo');
    setRoomCode('');
    setLocalId('local');
    setNetError(null);
    setSelectedTowerType(null);
    setSelectedTowerUid(null);
    setUiState({ ...eng.state });
    setInGame(true);
    lastSavedRoundRef.current = -1;
    lastAutoUpgradeRoundRef.current = -1;
  };

  const continueSave = (customSave?: SavePayload) => {
    const save = customSave ?? savedGame;
    if (!save) return;
    soundEngine.unlock();
    soundEngine.play('meow');
    peerRef.current?.destroy();
    const eng = new GameEngine([], { save });
    engineRef.current = eng;
    const hostId = eng.state.kittens[0]?.id ?? 'local';
    setRole('solo');
    setRoomCode('');
    setLocalId(hostId);
    setNetError(null);
    setSelectedTowerType(null);
    setSelectedTowerUid(null);
    setUiState({ ...eng.state });
    setInGame(true);
    lastSavedRoundRef.current = eng.state.round;
    lastAutoUpgradeRoundRef.current = -1;
  };

  const handleImportSaveCode = (code: string): boolean => {
    const parsed = decodeSaveCode(code);
    if (!parsed) return false;
    saveCampaign(parsed);
    setSavedGame(parsed);
    continueSave(parsed);
    return true;
  };

  const hostCoop = async (cfg: PlayerInitConfig, startEra: EraId, isSandbox: boolean) => {
    soundEngine.unlock();
    setBusy(true);
    setNetError(null);
    try {
      const pm = ensurePeer();
      const code = await pm.startHost();
      const eng = new GameEngine([{ ...cfg, id: 'host', isHost: true }], {
        startEra,
        isSandbox,
        seed: Date.now() & 0xfffffff,
      });
      engineRef.current = eng;
      setRole('host');
      setRoomCode(code);
      setLocalId('host');
      setSelectedTowerType(null);
      setSelectedTowerUid(null);
      setUiState({ ...eng.state });
      setInGame(true);
      soundEngine.play('meow');
      showToast(`Room ${code} live! Tap code to copy invite!`);
    } catch (e) {
      setNetError(e instanceof Error ? e.message : 'Failed to host room');
    } finally {
      setBusy(false);
    }
  };

  const joinCoop = async (code: string, cfg: PlayerInitConfig) => {
    soundEngine.unlock();
    setBusy(true);
    setNetError(null);
    try {
      const pm = ensurePeer();
      setRole('guest');
      setRoomCode(code.toUpperCase());
      await pm.joinRoom(code, cfg);
    } catch (e) {
      setNetError(e instanceof Error ? e.message : 'Failed to join room');
      setBusy(false);
    }
  };

  const leaveToLobby = () => {
    if (engineRef.current && roleRef.current !== 'guest' && !engineRef.current.state.isSandbox) {
      const s = engineRef.current.exportSave();
      saveCampaign(s);
      setSavedGame(s);
    }
    peerRef.current?.destroy();
    engineRef.current = null;
    guestStateRef.current = null;
    setInGame(false);
    setRoomCode('');
    setSelectedTowerType(null);
    setSelectedTowerUid(null);
    setUpgradeOpen(false);
    setHelpOpen(false);
    setActiveComic(null);
    setActiveTip(null);
    lastAutoUpgradeRoundRef.current = -1;
    lastComicRoundRef.current = -1;
  };

  // Keyboard controls for desktop
  useEffect(() => {
    if (!inGame) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      keysRef.current.add(k);
      if (k === '1' || k === 'q') sendAction({ type: 'cast_power', playerId: localIdRef.current, slot: 0 });
      if (k === '2' || k === 'e') sendAction({ type: 'cast_power', playerId: localIdRef.current, slot: 1 });
      if (k === 'escape') {
        setSelectedTowerType(null);
        setSelectedTowerUid(null);
        setUpgradeOpen(false);
        setHelpOpen(false);
        setActiveComic(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [inGame, sendAction]);

  const dismissTip = useCallback((id: TipId) => {
    setActiveTip(null);
    setSeenTips((prev) => {
      const next = new Set(prev);
      next.add(id);
      try {
        localStorage.setItem('khtd_seen_tips_v1', JSON.stringify(Array.from(next)));
      } catch {}
      return next;
    });
  }, []);

  const skipAllTips = useCallback(() => {
    setTipsDisabled(true);
    setActiveTip(null);
    try {
      localStorage.setItem('khtd_tips_off_v1', 'true');
    } catch {}
  }, []);

  const handleToggleAutoComics = useCallback((val: boolean) => {
    setAutoComics(val);
    try {
      localStorage.setItem('khtd_auto_comics_v1', String(val));
    } catch {}
  }, []);

  // Reset transition modals on game exit
  useEffect(() => {
    if (!inGame) {
      setVictoryCardOpen(false);
      setNewFoeList([]);
      lastVictoryRoundRef.current = -1;
      lastNewFoeRoundRef.current = -1;
    }
  }, [inGame]);

  // Trigger Victory Card FIRST after clearing a night (calm pause instead of jarring instant comic!)
  useEffect(() => {
    if (!inGame || !uiState || uiState.phase !== 'day') return;
    if (uiState.round === 1) {
      // Initial game start opens Origin comic immediately
      if (lastComicRoundRef.current === 1) return;
      lastComicRoundRef.current = 1;
      if (autoComics) {
        const kName = uiState.kittens.find((k) => k.id === localId)?.name ?? uiState.kittens[0]?.name ?? 'Kitten';
        setActiveComic(getComicForRound(1, kName));
      }
      return;
    }
    if (uiState.roundSummary && lastVictoryRoundRef.current !== uiState.roundSummary.round) {
      lastVictoryRoundRef.current = uiState.roundSummary.round;
      setVictoryCardOpen(true);
    } else if (!uiState.roundSummary && lastComicRoundRef.current !== uiState.round) {
      // Sandbox jump / resumed save without roundSummary
      lastComicRoundRef.current = uiState.round;
      if (autoComics) {
        const kName = uiState.kittens.find((k) => k.id === localId)?.name ?? uiState.kittens[0]?.name ?? 'Kitten';
        setActiveComic(getComicForRound(uiState.round, kName));
      }
    }
  }, [inGame, uiState?.phase, uiState?.round, uiState?.roundSummary, autoComics, localId]);

  const handleVictoryContinue = useCallback(() => {
    setVictoryCardOpen(false);
    if (!uiState) return;
    lastComicRoundRef.current = uiState.round;
    if (autoComics) {
      const kName = uiState.kittens.find((k) => k.id === localId)?.name ?? uiState.kittens[0]?.name ?? 'Kitten';
      setActiveComic(getComicForRound(uiState.round, kName));
    } else {
      const incoming = getNewEnemiesForRound(uiState.round);
      if (incoming.length > 0 && lastNewFoeRoundRef.current !== uiState.round) {
        lastNewFoeRoundRef.current = uiState.round;
        setNewFoeList(incoming);
      }
    }
  }, [uiState, autoComics, localId]);

  // After Comic closes (on R2+), show New Foe Spotlight if a new critter debuts this round
  const handleCloseComic = useCallback(() => {
    setActiveComic(null);
    if (!uiState || uiState.round <= 1) return;
    const incoming = getNewEnemiesForRound(uiState.round);
    if (incoming.length > 0 && lastNewFoeRoundRef.current !== uiState.round) {
      lastNewFoeRoundRef.current = uiState.round;
      setNewFoeList(incoming);
    }
  }, [uiState]);

  // Auto-open Free Upgrade (or Boss Evolve) popup once Victory Card, Comic, & New Foe Spotlight are dismissed
  useEffect(() => {
    if (!inGame || !uiState || uiState.phase !== 'day') return;
    if (uiState.round <= 1) return;
    if (victoryCardOpen || activeComic || newFoeList.length > 0 || upgradeOpen || helpOpen) return;
    if (lastAutoUpgradeRoundRef.current === uiState.round) return;
    const lk = uiState.kittens.find((k) => k.id === localId) ?? uiState.kittens[0];
    if (!lk) return;
    if (lk.pendingDrafts.length > 0) {
      lastAutoUpgradeRoundRef.current = uiState.round;
      setUpgradeTab('draft');
      setUpgradeOpen(true);
    } else if ((lk.bossEvolvesAvailable ?? 0) > 0) {
      lastAutoUpgradeRoundRef.current = uiState.round;
      setUpgradeTab('apex');
      setUpgradeOpen(true);
    }
  }, [inGame, uiState?.phase, uiState?.round, victoryCardOpen, activeComic, newFoeList.length, upgradeOpen, helpOpen, localId]);

  // Show contextual coaching tips once comic/modals are closed (never stacked!)
  useEffect(() => {
    if (!inGame || !uiState || tipsDisabled || victoryCardOpen || activeComic || newFoeList.length > 0 || upgradeOpen || helpOpen || activeTip) return;
    const lk = uiState.kittens.find((k) => k.id === localId) ?? uiState.kittens[0];
    if (uiState.phase === 'day') {
      if (uiState.round === 1 && !seenTips.has('day1_build')) {
        setActiveTip('day1_build');
      } else if (lk && lk.apexUnlockedTier >= 1 && !seenTips.has('apex_unlock')) {
        setActiveTip('apex_unlock');
      } else if (uiState.round === 2 && !seenTips.has('day2_upgrades')) {
        setActiveTip('day2_upgrades');
      } else if (uiState.round % 5 === 0 && !seenTips.has('boss_warn')) {
        setActiveTip('boss_warn');
      } else if (uiState.round >= 6 && !seenTips.has('synergy_tip')) {
        setActiveTip('synergy_tip');
      }
    } else if (uiState.phase === 'night') {
      if (uiState.round === 1 && !seenTips.has('night1_fight')) {
        setActiveTip('night1_fight');
      }
    }
  }, [inGame, uiState?.phase, uiState?.round, tipsDisabled, victoryCardOpen, activeComic, newFoeList.length, upgradeOpen, helpOpen, activeTip, seenTips, localId]);

  // Failsafe: clear stuck movement inputs whenever leaving Night or opening a modal
  useEffect(() => {
    if (!inGame || uiState?.phase !== 'night' || victoryCardOpen || activeComic || newFoeList.length > 0 || upgradeOpen || helpOpen) {
      stickRef.current = { dx: 0, dy: 0 };
      keysRef.current.clear();
    }
    if (uiState?.phase !== 'day') {
      setHomeOpen(false);
    }
  }, [inGame, uiState?.phase, victoryCardOpen, activeComic, newFoeList.length, upgradeOpen, helpOpen]);

  // Main game & render loop
  useEffect(() => {
    if (!inGame) return;
    let rafId = 0;
    let lastTime = performance.now();
    let uiTimer = 0;
    let netTimer = 0;

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Compute combined movement input (thumbstick + WASD/arrows)
      let dx = stickRef.current.dx;
      let dy = stickRef.current.dy;
      if (keysRef.current.has('w') || keysRef.current.has('arrowup')) dy -= 1;
      if (keysRef.current.has('s') || keysRef.current.has('arrowdown')) dy += 1;
      if (keysRef.current.has('a') || keysRef.current.has('arrowleft')) dx -= 1;
      if (keysRef.current.has('d') || keysRef.current.has('arrowright')) dx += 1;
      if (Math.hypot(dx, dy) > 1) {
        const len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
      }

      if (roleRef.current === 'guest') {
        netTimer += dt;
        if (netTimer >= 0.05) {
          netTimer = 0;
          peerRef.current?.sendToHost({ type: 'input', playerId: localIdRef.current, dx, dy });
        }
      } else if (engineRef.current) {
        const eng = engineRef.current;
        eng.setPlayerInput(localIdRef.current, dx, dy);
        eng.step(dt);

        const sfxList = eng.consumeSfx();
        if (sfxList.length > 0) {
          sfxList.forEach((s) => soundEngine.play(s));
          if (roleRef.current === 'host') {
            peerRef.current?.broadcast({ type: 'sfx', names: sfxList });
          }
        }

        // Auto-save every new round (skip sandbox)
        if (
          eng.state.phase === 'day' &&
          !eng.state.isSandbox &&
          eng.state.round !== lastSavedRoundRef.current
        ) {
          lastSavedRoundRef.current = eng.state.round;
          const payload = eng.exportSave();
          saveCampaign(payload);
          setSavedGame(payload);
        }

        if (roleRef.current === 'host') {
          netTimer += dt;
          if (netTimer >= 0.055) {
            netTimer = 0;
            peerRef.current?.broadcast({ type: 'state', state: eng.state });
          }
        }
      }

      const activeState = roleRef.current === 'guest' ? guestStateRef.current : engineRef.current?.state ?? null;

      // Render canvas
      const canvas = canvasRef.current;
      if (canvas && activeState) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = window.innerWidth;
        const h = window.innerHeight;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
          canvas.width = Math.round(w * dpr);
          canvas.height = Math.round(h * dpr);
          canvas.style.width = `${w}px`;
          canvas.style.height = `${h}px`;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const topPad = w < 640 ? 74 : 58;
          const botPad = activeState.phase === 'day' ? 132 : 108;
          const worldW = activeState.gridW * TILE_SIZE;
          const worldH = activeState.gridH * TILE_SIZE;
          const fit = getFitScale(activeState, w, h, topPad, botPad);
          const cam = cameraRef.current;

          // Reset camera cleanly on Era switch
          if (cam.lastEra !== activeState.era) {
            cam.lastEra = activeState.era;
            cam.cx = worldW / 2;
            cam.cy = worldH / 2;
            cam.zoom = fit;
            cam.manualDay = false;
          }

          let activeCam: CameraState | null = null;
          if (activeState.phase === 'night') {
            // Smooth auto-follow camera on local kitten during Night (clamped to map edges!)
            // On mobile portrait, zoom comfortably so ~9 tiles span across and 24x24 sprites pop!
            const minNightZoom = w < 640 ? Math.min(1.1, w / (TILE_SIZE * 9.5)) : fit;
            const targetZoom = Math.max(fit, minNightZoom);
            cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 8);
            const lk = activeState.kittens.find((k) => k.id === localIdRef.current) ?? activeState.kittens[0];
            const targetCx = lk ? lk.x : worldW / 2;
            const targetCy = lk ? lk.y : worldH / 2;
            cam.cx += (targetCx - cam.cx) * Math.min(1, dt * 10);
            cam.cy += (targetCy - cam.cy) * Math.min(1, dt * 10);
            const halfW = w / 2 / cam.zoom;
            const halfH = Math.max(120, h - topPad - botPad) / 2 / cam.zoom;
            const pad = 28;
            cam.cx = halfW * 2 >= worldW + pad * 2 ? worldW / 2 : Math.max(halfW - pad, Math.min(worldW + pad - halfW, cam.cx));
            cam.cy = halfH * 2 >= worldH + pad * 2 ? worldH / 2 : Math.max(halfH - pad, Math.min(worldH + pad - halfH, cam.cy));
            activeCam = { cx: cam.cx, cy: cam.cy, zoom: cam.zoom };
          } else if (cam.manualDay && cam.zoom > fit * 1.02) {
            const halfW = w / 2 / cam.zoom;
            const halfH = Math.max(120, h - topPad - botPad) / 2 / cam.zoom;
            const pad = 44;
            cam.cx = halfW * 2 >= worldW + pad * 2 ? worldW / 2 : Math.max(halfW - pad, Math.min(worldW + pad - halfW, cam.cx));
            cam.cy = halfH * 2 >= worldH + pad * 2 ? worldH / 2 : Math.max(halfH - pad, Math.min(worldH + pad - halfH, cam.cy));
            activeCam = { cx: cam.cx, cy: cam.cy, zoom: cam.zoom };
          } else {
            cam.cx = worldW / 2;
            cam.cy = worldH / 2;
            cam.zoom = fit;
            activeCam = null;
          }

          const t = computeWorldTransform(activeState, w, h, topPad, botPad, activeCam);
          transformRef.current = t;
          renderGame(ctx, activeState, w, h, t, {
            selectedTowerType: selectedTowerTypeRef.current,
            selectedTowerUid: selectedTowerUidRef.current,
            selectedHome: homeOpenRef.current,
            hoverCell: hoverCellRef.current,
            localPlayerId: localIdRef.current,
          });
        }
      }

      // Throttled React HUD sync (~12Hz)
      uiTimer += dt;
      if (uiTimer >= 0.08 && activeState) {
        uiTimer = 0;
        setUiState({ ...activeState });
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [inGame]);

  const adjustDayZoom = (factor: number) => {
    const state = roleRef.current === 'guest' ? guestStateRef.current : engineRef.current?.state;
    if (!state) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const topPad = w < 640 ? 74 : 58;
    const botPad = 132;
    const fit = getFitScale(state, w, h, topPad, botPad);
    const cam = cameraRef.current;
    const nextZoom = Math.max(fit, Math.min(1.65, cam.zoom * factor));
    cam.zoom = nextZoom;
    cam.manualDay = nextZoom > fit * 1.02;
  };

  const resetFitZoom = () => {
    const state = roleRef.current === 'guest' ? guestStateRef.current : engineRef.current?.state;
    if (!state) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const fit = getFitScale(state, w, h, w < 640 ? 74 : 58, 132);
    cameraRef.current.cx = (state.gridW * TILE_SIZE) / 2;
    cameraRef.current.cy = (state.gridH * TILE_SIZE) / 2;
    cameraRef.current.zoom = fit;
    cameraRef.current.manualDay = false;
  };

  const pointerToGrid = (clientX: number, clientY: number) => {
    const t = transformRef.current;
    if (!t) return null;
    const wx = (clientX - t.offsetX) / t.scale;
    const wy = (clientY - t.offsetY) / t.scale;
    const gx = Math.floor(wx / TILE_SIZE);
    const gy = Math.floor(wy / TILE_SIZE);
    return { gx, gy, wx, wy };
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    soundEngine.unlock();
    const state = roleRef.current === 'guest' ? guestStateRef.current : engineRef.current?.state;
    if (!state || state.phase !== 'day') return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    const ptrs = activePointersRef.current;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const cam = cameraRef.current;
    if (ptrs.size === 2) {
      const [a, b] = Array.from(ptrs.values());
      panStateRef.current.pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
      panStateRef.current.pinchZoom = cam.zoom;
      panStateRef.current.moved = true;
    } else if (ptrs.size === 1) {
      panStateRef.current = {
        startX: e.clientX,
        startY: e.clientY,
        startCx: cam.cx,
        startCy: cam.cy,
        moved: false,
        pinchDist: 0,
        pinchZoom: cam.zoom,
      };
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const p = pointerToGrid(e.clientX, e.clientY);
    hoverCellRef.current = p ? { gx: p.gx, gy: p.gy } : null;

    const state = roleRef.current === 'guest' ? guestStateRef.current : engineRef.current?.state;
    if (!state || state.phase !== 'day') return;
    const ptrs = activePointersRef.current;
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const cam = cameraRef.current;
    if (ptrs.size >= 2) {
      const [a, b] = Array.from(ptrs.values());
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (panStateRef.current.pinchDist > 10) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        const fit = getFitScale(state, w, h, w < 640 ? 74 : 58, 132);
        const nextZoom = Math.max(fit, Math.min(1.65, panStateRef.current.pinchZoom * (d / panStateRef.current.pinchDist)));
        cam.zoom = nextZoom;
        cam.manualDay = nextZoom > fit * 1.02;
      }
      panStateRef.current.moved = true;
      return;
    }

    const dx = e.clientX - panStateRef.current.startX;
    const dy = e.clientY - panStateRef.current.startY;
    if (Math.hypot(dx, dy) > 8) {
      panStateRef.current.moved = true;
      if (cam.manualDay) {
        cam.cx = panStateRef.current.startCx - dx / cam.zoom;
        cam.cy = panStateRef.current.startCy - dy / cam.zoom;
      }
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ptrs = activePointersRef.current;
    const wasTracked = ptrs.has(e.pointerId);
    ptrs.delete(e.pointerId);
    if (!wasTracked || ptrs.size > 0 || panStateRef.current.moved) return;

    const state = roleRef.current === 'guest' ? guestStateRef.current : engineRef.current?.state;
    if (!state || state.phase !== 'day') return;
    const p = pointerToGrid(e.clientX, e.clientY);
    if (!p) return;

    // Tapping Home tile opens HomeInspector!
    if (p.gx === state.coreGx && p.gy === state.coreGy) {
      setHomeOpen(true);
      setSelectedTowerUid(null);
      setSelectedTowerType(null);
      return;
    }

    // Clicking existing tower selects it
    const existing = state.towers.find((tw) => tw.gx === p.gx && tw.gy === p.gy);
    if (existing) {
      setSelectedTowerUid(existing.id);
      setHomeOpen(false);
      setSelectedTowerType(null);
      return;
    }

    if (selectedTowerType) {
      sendAction({
        type: 'place_tower',
        playerId: localIdRef.current,
        towerId: selectedTowerType,
        gx: p.gx,
        gy: p.gy,
      });
    } else {
      setSelectedTowerUid(null);
      setHomeOpen(false);
    }
  };

  const handleCanvasWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const state = roleRef.current === 'guest' ? guestStateRef.current : engineRef.current?.state;
    if (!state || state.phase !== 'day') return;
    adjustDayZoom(e.deltaY < 0 ? 1.12 : 0.89);
  };

  const handleCopyInvite = () => {
    const url = `${window.location.origin}${window.location.pathname}?join=${roomCode}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast(`Copied invite link! Code: ${roomCode}`);
  };

  const handleExportSave = () => {
    if (!engineRef.current) {
      showToast('Host saves the campaign!');
      return;
    }
    const code = encodeSaveCode(engineRef.current.exportSave());
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast('Save code copied to clipboard! (KHTD1:...)');
  };

  if (!inGame || !uiState) {
    return (
      <Lobby
        savedGame={savedGame}
        initialJoinCode={initialJoinCode}
        onStartSolo={startSolo}
        onContinueSave={() => continueSave()}
        onImportSaveCode={handleImportSaveCode}
        onHostCoop={hostCoop}
        onJoinCoop={joinCoop}
        netError={netError}
        busy={busy}
      />
    );
  }

  const localKitten =
    uiState.kittens.find((k) => k.id === localId) ?? uiState.kittens[0];
  const selectedTower = selectedTowerUid
    ? uiState.towers.find((tw) => tw.id === selectedTowerUid) ?? null
    : null;

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#1e1b2e] select-none touch-none">
      <canvas
        ref={canvasRef}
        onPointerMove={handleCanvasPointerMove}
        onPointerDown={handleCanvasPointerDown}
        onPointerUp={handleCanvasPointerUp}
        onPointerCancel={(e) => activePointersRef.current.delete(e.pointerId)}
        onWheel={handleCanvasWheel}
        className="block w-full h-full touch-none"
      />

      {localKitten && (
        <Hud
          state={uiState}
          localKitten={localKitten}
          roomCode={roomCode}
          muted={muted}
          selectedTowerType={selectedTowerType}
          onSelectTowerType={(id) => {
            setSelectedTowerType(id);
            if (id) {
              setSelectedTowerUid(null);
              setHomeOpen(false);
            }
          }}
          onToggleMute={() => {
            const next = !muted;
            setMuted(next);
            soundEngine.muted = next;
          }}
          onOpenUpgrades={(tab) => {
            setUpgradeTab(tab);
            setUpgradeOpen(true);
            setHomeOpen(false);
            setSelectedTowerUid(null);
          }}
          onOpenHelp={() => setHelpOpen(true)}
          onOpenComic={() => setActiveComic(getComicForRound(uiState.round, localKitten.name))}
          onOpenHome={() => {
            setHomeOpen((v) => !v);
            setSelectedTowerUid(null);
            setSelectedTowerType(null);
          }}
          onRepairAll={() => sendAction({ type: 'repair_all', playerId: localId })}
          onZoomIn={() => adjustDayZoom(1.22)}
          onZoomOut={() => adjustDayZoom(0.82)}
          onFitMap={resetFitZoom}
          onReadyNap={() =>
            sendAction({
              type: 'ready_nap',
              playerId: localId,
              ready: !localKitten.readyForNap,
            })
          }
          onCastPower={(slot) => sendAction({ type: 'cast_power', playerId: localId, slot })}
          onMoveInput={(dx, dy) => {
            stickRef.current = { dx, dy };
          }}
          onCopyInvite={handleCopyInvite}
          onExportSave={handleExportSave}
          onLeaveToLobby={leaveToLobby}
        />
      )}

      <TowerInspector
        tower={selectedTower}
        state={uiState}
        onClose={() => setSelectedTowerUid(null)}
        onUpgrade={(towerUid, branch, fuse) =>
          sendAction({ type: 'upgrade_tower', playerId: localId, towerUid, branch, fuse })
        }
        onRepair={(towerUid) => sendAction({ type: 'repair_tower', playerId: localId, towerUid })}
        onSell={(towerUid) => sendAction({ type: 'sell_tower', playerId: localId, towerUid })}
      />

      <HomeInspector
        open={homeOpen}
        state={uiState}
        onClose={() => setHomeOpen(false)}
        onUpgradeHome={(track) => sendAction({ type: 'upgrade_home', playerId: localId, track })}
        onRepairHome={() => sendAction({ type: 'repair_home', playerId: localId })}
      />

      {localKitten && (
        <UpgradeModal
          open={upgradeOpen}
          tab={upgradeTab}
          kitten={localKitten}
          onChangeTab={setUpgradeTab}
          onClose={() => setUpgradeOpen(false)}
          onPickDraft={(draftIndex, cardId) => {
            const draftsBefore = localKitten.pendingDrafts.length;
            sendAction({ type: 'pick_draft', playerId: localId, draftIndex, cardId });
            if (draftsBefore <= 1) {
              if ((localKitten.bossEvolvesAvailable ?? 0) > 0) {
                setUpgradeTab('apex');
              } else {
                setUpgradeOpen(false);
              }
            }
          }}
          onBuyApex={(apexId) => sendAction({ type: 'buy_apex', playerId: localId, apexId })}
          onTrainStat={(stat) => sendAction({ type: 'train_stat', playerId: localId, stat })}
        />
      )}

      <CatNapBanner state={uiState} />

      {uiState.roundSummary && (
        <RoundVictoryCard
          open={victoryCardOpen && uiState.phase === 'day'}
          summary={uiState.roundSummary}
          nextRound={uiState.round}
          onContinue={handleVictoryContinue}
        />
      )}

      {localKitten && (
        <ComicStripModal
          comic={activeComic}
          kittenFur={localKitten.fur}
          kittenName={localKitten.name}
          autoComics={autoComics}
          onToggleAutoComics={handleToggleAutoComics}
          onClose={handleCloseComic}
        />
      )}

      <NewFoeModal
        foes={newFoeList}
        round={uiState.round}
        onClose={() => setNewFoeList([])}
      />

      <CoachingPopup
        tipId={!victoryCardOpen && !activeComic && newFoeList.length === 0 && !upgradeOpen && !helpOpen ? activeTip : null}
        onDismiss={() => activeTip && dismissTip(activeTip)}
        onSkipAll={skipAllTips}
      />

      {localKitten && (
        <HowToPlayModal
          open={helpOpen}
          onClose={() => setHelpOpen(false)}
          kitten={localKitten}
          currentEra={uiState.era}
          currentRound={uiState.round}
        />
      )}

      {/* Transient toast */}
      {toast && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 rounded-full bg-slate-950/95 border border-amber-300/60 px-4 py-1.5 text-xs font-black text-amber-200 shadow-xl pointer-events-none">
          {toast}
        </div>
      )}

      {/* Defeat Overlay */}
      {uiState.phase === 'defeat' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="max-w-sm w-full rounded-3xl bg-[#2a1a28] border-2 border-rose-400 p-5 text-center shadow-2xl">
            <div className="text-4xl mb-2">😿📦</div>
            <h2 className="text-2xl font-black text-rose-300">Oh No — Cat-astrophe!</h2>
            <p className="text-xs text-rose-100/85 mt-1.5">
              The critters reached Sam &amp; Maya on Round {uiState.round}! Your kittens get to retry from the start of Era {uiState.era} without losing your campaign!
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                onClick={() => sendAction({ type: 'retry_era', playerId: localId })}
                className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2.5 text-sm active:scale-95"
              >
                Retry Era {uiState.era}! 🐾
              </button>
              <button
                onClick={leaveToLobby}
                className="w-full rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold py-2 text-xs"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Round 50 Victory Overlay */}
      {uiState.phase === 'victory' && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
          <div className="max-w-md w-full rounded-3xl bg-gradient-to-b from-purple-900 to-slate-950 border-2 border-amber-300 p-5 text-center shadow-2xl">
            <div className="text-4xl mb-2">🎉👑🐾</div>
            <h2 className="text-2xl font-black text-amber-200">
              PURR-FECT VICTORY! (R50!)
            </h2>
            <p className="text-xs text-purple-100 mt-1.5">
              Sam, Maya &amp; your squad defended every home from the Cardboard Box all the way to the Fixer-Upper Cottage!
            </p>
            <div className="grid grid-cols-3 gap-2 my-3 text-center">
              <div className="rounded-xl bg-black/35 p-2">
                <div className="text-lg font-black text-amber-300">{uiState.totalKills}</div>
                <div className="text-[10px] text-white/70">Critters Booped</div>
              </div>
              <div className="rounded-xl bg-black/35 p-2">
                <div className="text-lg font-black text-pink-300">{uiState.totalCombos}</div>
                <div className="text-[10px] text-white/70">Synergy Combos</div>
              </div>
              <div className="rounded-xl bg-black/35 p-2">
                <div className="text-lg font-black text-cyan-300">Lv{localKitten?.level ?? 1}</div>
                <div className="text-[10px] text-white/70">Peak Kitten</div>
              </div>
            </div>
            <div className="rounded-xl bg-indigo-500/20 border border-indigo-300/40 p-2.5 text-[11px] text-indigo-100 mb-3">
              🚀 <strong>Part 2 Coming Soon:</strong> Suburban Home → Mansion → Skyscraper → Orbital Station → <strong>Moon House (R51–100)</strong> against Lunar-Suit Alien Rats with Lasers!
            </div>
            <button
              onClick={leaveToLobby}
              className="w-full rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black py-2.5 text-sm active:scale-95"
            >
              Back to Lobby &amp; Replay!
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
