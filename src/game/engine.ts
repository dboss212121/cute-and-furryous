import {
  COMBO_PUNS,
  COOP_COUNT_SCALE_PER_PLAYER,
  COOP_HP_SCALE_PER_PLAYER,
  createDefaultHomeUpgrades,
  ERA_MOVE_PUNS,
  getHomeRepairCost,
  getHomeUpgradeCost,
  getTowerRepairCost,
  HOME_ATTACK_RANGE,
  HOME_ATTACK_RATE,
  HOME_AURA_RADIUS,
  HOME_MAX_LEVEL,
  MAX_CAMPAIGN_ROUND,
  NAP_DURATION,
  PUN_POPUPS,
  SYNERGY_RADIUS_TILES,
  TILE_SIZE,
} from './constants';
import { buildWaveQueue, ENEMY_DEFS, getRoundScaleFactor } from './enemies';
import { getEraDef, getEraForRound, getNapQuipForRound, pickActiveSpawns } from './eras';
import {
  buildBlockedSet,
  canPlaceTower,
  computeDistanceField,
  getFlowDirection,
} from './pathfinding';
import { ARCHETYPES, comboKey, POWER_DEFS } from './powers';
import {
  findFusionForPair,
  getTowerComputedStats,
  getTowerUpgradeCost,
  TOWER_DEFS,
  TOWER_LIST,
} from './towers';
import type {
  EnemyState,
  EraCheckpoint,
  EraId,
  GameState,
  HomeUpgrades,
  KittenState,
  PlayerInitConfig,
  PowerSlot,
  SavePayload,
  StatusTag,
  SynergyLink,
  TowerId,
  TowerState,
} from './types';
import {
  APEX_EVOLUTIONS,
  applyApexEvolution,
  applyDraftCard,
  generateDraftCards,
  getStatTrainCost,
} from './upgrades';

function makeRng(seed: number): () => number {
  let s = seed >>> 0 || 1234567;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

function dist(ax: number, ay: number, bx: number, by: number): number {
  return Math.hypot(bx - ax, by - ay);
}

function cloneKitten(k: KittenState): KittenState {
  return JSON.parse(JSON.stringify(k)) as KittenState;
}

function makePowerSlot(id: PowerSlot['id']): PowerSlot {
  return {
    id,
    level: 1,
    damageMult: 1,
    cooldownMult: 1,
    areaMult: 1,
    extraCount: 0,
    cooldownRemaining: 0,
    evolvedId: null,
  };
}

export function createKitten(
  cfg: PlayerInitConfig,
  spawnX: number,
  spawnY: number,
  idx: number
): KittenState {
  const arch = ARCHETYPES.find((a) => a.id === cfg.archetype);
  const p0 = POWER_DEFS[cfg.powers[0]];
  const p1 = POWER_DEFS[cfg.powers[1]];
  const tagSet = new Set<StatusTag>([...p0.tags, ...p1.tags]);
  const baseHp = 115 + (arch?.hpBonus ?? 0);

  return {
    id: cfg.id,
    name: cfg.name.trim() || `Kitten ${idx + 1}`,
    fur: cfg.fur,
    archetype: cfg.archetype,
    isHost: Boolean(cfg.isHost),
    x: spawnX,
    y: spawnY,
    vx: 0,
    vy: 0,
    facing: 0,
    hp: baseHp,
    maxHp: baseHp,
    shield: 20,
    maxShield: 20,
    xp: 0,
    bankedXp: 0,
    level: 1,
    xpToNext: 38,
    powers: [makePowerSlot(cfg.powers[0]), makePowerSlot(cfg.powers[1])],
    stats: {
      attackDamage: 12 + (arch?.dmgBonus ?? 0),
      attackSpeed: 2.05,
      attackRange: 205,
      moveSpeed: 178 + (arch?.speedBonus ?? 0),
      critChance: 0.1 + (arch?.critBonus ?? 0),
      critMult: 1.75,
      comboDmgMult: 1.0,
      comboCdrRefund: 0.2,
      armorShred: 0,
      shieldMult: 1.0,
      lifesteal: 0,
      goldBonus: 0,
      xpBonus: 0,
      hasteTimer: 0,
    },
    basicShotMods: {
      splitCount: 0,
      pierce: 0,
      ricochet: 0,
      statusOnThird: null,
      gatlingApex: false,
      prismaticApex: false,
      shotsFired: 0,
    },
    attackCooldown: 0,
    pendingDrafts: [],
    apexUnlockedTier: 0,
    bossEvolvesAvailable: 0,
    purchasedApexIds: [],
    statTrainCounts: { dmg: 0, hp: 0, haste: 0, combo: 0 },
    downed: false,
    downedTimer: 0,
    reviveProgress: 0,
    selfRevivesLeft: 1,
    readyForNap: false,
    inputDx: 0,
    inputDy: 0,
    animTime: idx * 0.7,
    flashTimer: 0,
    dashTimer: 0,
    dashVx: 0,
    dashVy: 0,
    laserSweepTimer: 0,
    laserSweepAngle: 0,
    comboCount: 0,
    activeTags: Array.from(tagSet),
  };
}

export class GameEngine {
  state: GameState;
  private rng: () => number;
  private nextId = 1;
  private distField: Int16Array = new Int16Array(0);
  private waveGoldEarned = 0;
  private waveXpEarned = 0;
  private waveCombos = 0;
  private waveBossDefeated: string | undefined;

  constructor(
    configs: PlayerInitConfig[],
    options?: { startEra?: EraId; isSandbox?: boolean; seed?: number; save?: SavePayload }
  ) {
    const seed = options?.seed ?? 42069;
    this.rng = makeRng(seed);

    if (options?.save) {
      this.state = this.restoreFromSave(options.save);
      this.rebuildFlowField();
      this.recomputeSynergyLinks();
      return;
    }

    const eraId = options?.startEra ?? 1;
    const eraDef = getEraDef(eraId);
    const coreX = (eraDef.coreGx + 0.5) * TILE_SIZE;
    const coreY = (eraDef.coreGy + 0.5) * TILE_SIZE;

    const kittens = configs.map((cfg, i) => {
      const ang = (i / Math.max(1, configs.length)) * Math.PI * 2;
      const sx = coreX + Math.cos(ang) * 44;
      const sy = coreY + Math.sin(ang) * 38;
      return createKitten(cfg, sx, sy, i);
    });

    const isSandbox = Boolean(options?.isSandbox && eraId > 1);
    const startGold = eraDef.sandboxGold * (1 + (configs.length - 1) * 0.35);
    const initialSpawns = pickActiveSpawns(eraDef, eraDef.startRound, seed, '');

    this.state = {
      phase: 'day',
      era: eraId,
      round: eraDef.startRound,
      maxRound: MAX_CAMPAIGN_ROUND,
      gridW: eraDef.gridW,
      gridH: eraDef.gridH,
      tileSize: TILE_SIZE,
      coreGx: eraDef.coreGx,
      coreGy: eraDef.coreGy,
      spawns: initialSpawns.spawns,
      spawnPool: eraDef.spawnPool.map((s) => ({ ...s })),
      lastSpawnKey: initialSpawns.key,
      obstacles: eraDef.obstacles.map((o) => ({ ...o })),
      houseHp: 140 + (eraId - 1) * 40,
      houseMaxHp: 140 + (eraId - 1) * 40,
      houseGold: Math.round(startGold),
      homeUpgrades: createDefaultHomeUpgrades(),
      homeSpentGold: 0,
      homeHitFlash: 0,
      homeAttackCooldown: 0,
      kittens,
      towers: [],
      synergyLinks: [],
      enemies: [],
      projectiles: [],
      hazards: [],
      xpOrbs: [],
      floatingTexts: [],
      particles: [],
      beams: [],
      spawnQueue: [],
      waveElapsed: 0,
      napTimer: 0,
      napQuip: '',
      napTitle: '',
      eraBannerTimer: eraId > 1 ? 3.5 : 0,
      eraBannerText: eraId > 1 ? `Welcome to ${eraDef.name}!` : '',
      bossBannerTimer: 0,
      bossBannerName: '',
      roundSummary: null,
      totalCombos: 0,
      totalKills: 0,
      highestRoundCleared: eraDef.startRound - 1,
      isSandbox,
      tickCount: 0,
      eraCheckpoint: null,
      seed,
      lastBossDefeatedRound: 0,
      pendingSfx: [],
      eraGoldMultiplier: 1,
    };

    if (isSandbox) {
      for (const k of this.state.kittens) {
        this.scaleKittenForEraSandbox(k, eraId);
      }
    }

    this.saveEraCheckpoint();
    this.rebuildFlowField();
    this.recomputeSynergyLinks();
  }

  private scaleKittenForEraSandbox(k: KittenState, eraId: EraId): void {
    const def = getEraDef(eraId);
    k.level = def.sandboxLevel;
    k.xpToNext = Math.round(38 * Math.pow(1.24, k.level - 1));
    k.maxHp += (k.level - 1) * 10;
    k.hp = k.maxHp;
    k.maxShield += (k.level - 1) * 5;
    k.shield = k.maxShield;
    k.stats.attackDamage = Math.round(k.stats.attackDamage * Math.pow(1.075, k.level - 1));
    k.stats.attackSpeed *= 1 + (k.level - 1) * 0.015;
    k.bankedXp = def.sandboxBankedXp;
    k.apexUnlockedTier = def.sandboxApexTier;
    k.bossEvolvesAvailable = Math.min(3, Math.max(0, Math.ceil(def.sandboxApexTier / 2)));
    for (let i = 0; i < def.sandboxDrafts; i++) {
      k.pendingDrafts.push(generateDraftCards(k, def.startRound, this.rng));
    }
  }

  private restoreFromSave(save: SavePayload): GameState {
    const eraDef = getEraDef(save.era);
    const seed = 1337 + save.round;
    const picked = pickActiveSpawns(eraDef, save.round, seed, '');
    const safeTowers = save.towers
      .map((t) => ({ ...t }))
      .filter((t) => {
        if (t.gx < 0 || t.gy < 0 || t.gx >= eraDef.gridW || t.gy >= eraDef.gridH) return false;
        if (t.gx === eraDef.coreGx && t.gy === eraDef.coreGy) return false;
        if (eraDef.spawnPool.some((s) => Math.max(Math.abs(s.x - t.gx), Math.abs(s.y - t.gy)) <= 1)) return false;
        return true;
      });
    return {
      phase: 'day',
      era: save.era,
      round: save.round,
      maxRound: MAX_CAMPAIGN_ROUND,
      gridW: eraDef.gridW,
      gridH: eraDef.gridH,
      tileSize: TILE_SIZE,
      coreGx: eraDef.coreGx,
      coreGy: eraDef.coreGy,
      spawns: picked.spawns,
      spawnPool: eraDef.spawnPool.map((s) => ({ ...s })),
      lastSpawnKey: picked.key,
      obstacles: eraDef.obstacles.map((o) => ({ ...o })),
      houseHp: save.houseHp || 140,
      houseMaxHp: save.houseMaxHp || 140,
      houseGold: save.houseGold,
      homeUpgrades: save.homeUpgrades ? { ...save.homeUpgrades } : createDefaultHomeUpgrades(),
      homeSpentGold: save.homeSpentGold ?? 0,
      homeHitFlash: 0,
      homeAttackCooldown: 0,
      kittens: save.kittens.map((raw) => {
        const c = cloneKitten(raw);
        c.bossEvolvesAvailable = c.bossEvolvesAvailable ?? 0;
        return c;
      }),
      towers: safeTowers,
      synergyLinks: [],
      enemies: [],
      projectiles: [],
      hazards: [],
      xpOrbs: [],
      floatingTexts: [],
      particles: [],
      beams: [],
      spawnQueue: [],
      waveElapsed: 0,
      napTimer: 0,
      napQuip: '',
      napTitle: '',
      eraBannerTimer: 0,
      eraBannerText: '',
      bossBannerTimer: 0,
      bossBannerName: '',
      roundSummary: null,
      totalCombos: save.totalCombos || 0,
      totalKills: save.totalKills || 0,
      highestRoundCleared: save.highestRoundCleared || 0,
      isSandbox: false,
      tickCount: 0,
      eraCheckpoint: save.eraCheckpoint,
      seed,
      lastBossDefeatedRound: 0,
      pendingSfx: [],
      eraGoldMultiplier: 1,
    };
  }

  exportSave(): SavePayload {
    return {
      version: 1,
      savedAt: Date.now(),
      round: this.state.round,
      era: this.state.era,
      houseGold: this.state.houseGold,
      houseHp: this.state.houseHp,
      houseMaxHp: this.state.houseMaxHp,
      homeUpgrades: { ...this.state.homeUpgrades },
      homeSpentGold: this.state.homeSpentGold,
      kittens: this.state.kittens.map(cloneKitten),
      towers: this.state.towers.map((t) => ({ ...t })),
      eraCheckpoint: this.state.eraCheckpoint,
      highestRoundCleared: this.state.highestRoundCleared,
      totalCombos: this.state.totalCombos,
      totalKills: this.state.totalKills,
    };
  }

  private uid(prefix: string): string {
    return `${prefix}_${this.nextId++}`;
  }

  private sfx(name: string): void {
    if (this.state.pendingSfx.length < 12) {
      this.state.pendingSfx.push(name);
    }
  }

  public consumeSfx(): string[] {
    if (this.state.pendingSfx.length === 0) return [];
    const out = this.state.pendingSfx;
    this.state.pendingSfx = [];
    return out;
  }

  private spawnText(x: number, y: number, text: string, color: string, size = 14): void {
    if (this.state.floatingTexts.length > 48) {
      this.state.floatingTexts.shift();
    }
    this.state.floatingTexts.push({
      id: this.uid('ft'),
      x: x + (this.rng() - 0.5) * 16,
      y,
      vy: -42,
      text,
      color,
      size,
      life: 0.95,
      maxLife: 0.95,
    });
  }

  private spawnParticles(x: number, y: number, color: string, count = 6, speed = 80): void {
    for (let i = 0; i < count; i++) {
      if (this.state.particles.length > 140) this.state.particles.shift();
      const a = this.rng() * Math.PI * 2;
      const spd = speed * (0.4 + this.rng() * 0.8);
      this.state.particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: 2.5 + this.rng() * 3.5,
        color,
        life: 0.35 + this.rng() * 0.25,
        maxLife: 0.6,
      });
    }
  }

  private saveEraCheckpoint(): void {
    this.state.eraCheckpoint = {
      era: this.state.era,
      round: getEraDef(this.state.era).startRound,
      houseGold: this.state.houseGold,
      kittens: this.state.kittens.map(cloneKitten),
      maxRoundCleared: this.state.highestRoundCleared,
      unlockedTowers: TOWER_LIST.filter((id) => TOWER_DEFS[id].unlockRound <= this.state.round),
      homeUpgrades: { ...this.state.homeUpgrades },
      homeSpentGold: this.state.homeSpentGold,
    };
  }

  public addLateJoiningKitten(cfg: PlayerInitConfig): KittenState | null {
    if (this.state.kittens.length >= 4) return null;
    if (this.state.kittens.some((k) => k.id === cfg.id)) {
      return this.state.kittens.find((k) => k.id === cfg.id) ?? null;
    }
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    const k = createKitten(cfg, coreX + 36, coreY + 24, this.state.kittens.length);

    // Catch up to squad average level & XP budget
    const avgLevel = Math.round(
      this.state.kittens.reduce((s, p) => s + p.level, 0) / Math.max(1, this.state.kittens.length)
    );
    const maxApex = Math.max(...this.state.kittens.map((p) => p.apexUnlockedTier));
    if (avgLevel > 1) {
      k.level = avgLevel;
      k.xpToNext = Math.round(38 * Math.pow(1.24, k.level - 1));
      k.maxHp += (k.level - 1) * 10;
      k.hp = k.maxHp;
      k.maxShield += (k.level - 1) * 5;
      k.shield = k.maxShield;
      k.stats.attackDamage = Math.round(k.stats.attackDamage * Math.pow(1.07, k.level - 1));
      k.bankedXp = Math.max(40, Math.round(this.state.kittens[0].bankedXp * 0.9 + avgLevel * 6));
      k.apexUnlockedTier = maxApex;
      k.bossEvolvesAvailable = Math.min(2, Math.max(...this.state.kittens.map((p) => p.bossEvolvesAvailable ?? 0)));
      const draftsToGive = Math.min(8, Math.max(1, Math.floor((this.state.round - 1) / 2)));
      for (let i = 0; i < draftsToGive; i++) {
        k.pendingDrafts.push(generateDraftCards(k, this.state.round, this.rng));
      }
    }
    this.state.kittens.push(k);
    this.spawnText(k.x, k.y - 24, `${k.name} joined! MEOW!`, '#fde047', 16);
    this.sfx('meow');
    return k;
  }

  public removeKitten(playerId: string): void {
    const idx = this.state.kittens.findIndex((k) => k.id === playerId && !k.isHost);
    if (idx !== -1) {
      this.state.kittens.splice(idx, 1);
    }
  }

  public setPlayerInput(playerId: string, dx: number, dy: number): void {
    const k = this.state.kittens.find((p) => p.id === playerId);
    if (!k) return;
    const len = Math.hypot(dx, dy);
    if (len > 1) {
      k.inputDx = dx / len;
      k.inputDy = dy / len;
    } else {
      k.inputDx = dx;
      k.inputDy = dy;
    }
  }

  public placeTower(
    playerId: string,
    towerId: TowerId,
    gx: number,
    gy: number
  ): { ok: boolean; reason?: string; tower?: TowerState } {
    if (this.state.phase !== 'day') return { ok: false, reason: 'Build during Day!' };
    const def = TOWER_DEFS[towerId];
    if (def.unlockRound > this.state.round) {
      return { ok: false, reason: `Unlocks at Round ${def.unlockRound}!` };
    }
    if (this.state.houseGold < def.cost) {
      return { ok: false, reason: `Need ${def.cost}g!` };
    }
    const check = canPlaceTower(
      this.state.gridW,
      this.state.gridH,
      gx,
      gy,
      this.state.coreGx,
      this.state.coreGy,
      this.state.spawnPool,
      this.state.obstacles,
      this.state.towers
    );
    if (!check.ok) return check;

    this.state.houseGold -= def.cost;
    const tower: TowerState = {
      id: this.uid('tw'),
      type: towerId,
      gx,
      gy,
      x: (gx + 0.5) * TILE_SIZE,
      y: (gy + 0.5) * TILE_SIZE,
      level: 1,
      branch: null,
      fusionId: null,
      hp: def.baseHp,
      maxHp: def.baseHp,
      placedOnRound: this.state.round,
      cooldown: 0,
      targetId: null,
      totalSpent: def.cost,
      angle: 0,
      pulseTimer: 0.4,
      ownerId: playerId,
    };
    this.state.towers.push(tower);
    this.rebuildFlowField();
    this.recomputeSynergyLinks();
    this.spawnParticles(tower.x, tower.y, def.color, 8, 65);
    this.spawnText(tower.x, tower.y - 20, `${def.icon} ${def.shortName}!`, def.accent, 13);
    this.sfx('build');
    return { ok: true, tower };
  }

  public upgradeTower(
    towerUid: string,
    branch?: 'A' | 'B',
    fuse?: boolean
  ): { ok: boolean; reason?: string } {
    if (this.state.phase !== 'day') return { ok: false, reason: 'Upgrade during Day!' };
    const t = this.state.towers.find((x) => x.id === towerUid);
    if (!t) return { ok: false, reason: 'Tower not found!' };
    if (t.level >= 5) return { ok: false, reason: 'Already max level!' };

    // Choose branch at Lv 2 -> 3
    if (t.level === 2 && !branch) {
      return { ok: false, reason: 'Pick Branch A or B!' };
    }
    const cost = getTowerUpgradeCost(t.type, t.level);
    if (this.state.houseGold < cost) return { ok: false, reason: `Need ${cost}g!` };

    let chosenFusionId: string | null = null;
    if (t.level === 4 && fuse) {
      const link = this.state.synergyLinks.find((l) => l.aId === t.id || l.bId === t.id);
      if (link) chosenFusionId = link.fusionId;
    }

    this.state.houseGold -= cost;
    t.totalSpent += cost;
    t.level += 1;
    if (branch && t.level === 3) t.branch = branch;
    if (chosenFusionId) {
      t.fusionId = chosenFusionId;
      this.spawnText(t.x, t.y - 28, 'FUSION EVOLVED!!', '#fde047', 16);
      this.sfx('combo');
    } else {
      this.spawnText(t.x, t.y - 22, `Lv ${t.level}!`, '#fde68a', 14);
      this.sfx('upgrade');
    }
    const st = getTowerComputedStats(t);
    t.maxHp = st.maxHp;
    t.hp = st.maxHp;
    t.pulseTimer = 0.5;
    this.recomputeSynergyLinks();
    this.spawnParticles(t.x, t.y, '#fde047', 10, 90);
    return { ok: true };
  }

  public sellTower(towerUid: string): { ok: boolean; refund: number } {
    if (this.state.phase !== 'day') return { ok: false, refund: 0 };
    const idx = this.state.towers.findIndex((x) => x.id === towerUid);
    if (idx === -1) return { ok: false, refund: 0 };
    const t = this.state.towers[idx];
    const isSameDay = t.placedOnRound === this.state.round;
    const refund = isSameDay ? t.totalSpent : Math.round(t.totalSpent * 0.75);
    this.state.houseGold += refund;
    this.state.towers.splice(idx, 1);
    this.rebuildFlowField();
    this.recomputeSynergyLinks();
    this.spawnText(t.x, t.y - 16, `+${refund}g${isSameDay ? ' (UNDO)' : ''}`, '#fde047', 13);
    this.sfx('sell');
    return { ok: true, refund };
  }

  public upgradeHome(track: keyof HomeUpgrades): { ok: boolean; reason?: string } {
    if (this.state.phase !== 'day') return { ok: false, reason: 'Upgrade Home during Day!' };
    const cur = this.state.homeUpgrades[track];
    if (cur >= HOME_MAX_LEVEL) return { ok: false, reason: 'Already max level!' };
    const cost = getHomeUpgradeCost(track, cur);
    if (this.state.houseGold < cost) return { ok: false, reason: `Need ${cost}g!` };

    this.state.houseGold -= cost;
    this.state.homeSpentGold += cost;
    this.state.homeUpgrades[track] = cur + 1;

    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    if (track === 'health') {
      this.state.houseMaxHp += 50;
      this.state.houseHp = Math.min(this.state.houseMaxHp, this.state.houseHp + 50);
      this.spawnText(coreX, coreY - 28, '🏠 +50 MAX HP!', '#4ade80', 14);
    } else if (track === 'armor') {
      this.spawnText(coreX, coreY - 28, '🛡️ +5 HOME ARMOR!', '#60a5fa', 14);
    } else if (track === 'aura') {
      this.spawnText(coreX, coreY - 28, '✨ COZY AURA UP!', '#c084fc', 14);
    } else {
      this.spawnText(coreX, coreY - 28, '🥿 ASSIST +15 DMG!', '#fb923c', 14);
    }
    this.spawnParticles(coreX, coreY, '#fde047', 10, 90);
    this.sfx('upgrade');
    return { ok: true };
  }

  public repairHome(): { ok: boolean; cost: number } {
    if (this.state.phase !== 'day') return { ok: false, cost: 0 };
    const cost = getHomeRepairCost(this.state.houseHp, this.state.houseMaxHp);
    if (cost <= 0 || this.state.houseGold < cost) return { ok: false, cost };
    this.state.houseGold -= cost;
    this.state.houseHp = this.state.houseMaxHp;
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    this.spawnText(coreX, coreY - 24, `🏠 Repaired! (-${cost}g)`, '#4ade80', 13);
    this.sfx('upgrade');
    return { ok: true, cost };
  }

  public repairTower(towerUid: string): { ok: boolean; cost: number } {
    if (this.state.phase !== 'day') return { ok: false, cost: 0 };
    const t = this.state.towers.find((x) => x.id === towerUid);
    if (!t) return { ok: false, cost: 0 };
    const cost = getTowerRepairCost(TOWER_DEFS[t.type].cost, t.hp, t.maxHp);
    if (cost <= 0 || this.state.houseGold < cost) return { ok: false, cost };
    this.state.houseGold -= cost;
    t.hp = t.maxHp;
    this.spawnText(t.x, t.y - 20, `🔧 Repaired! (-${cost}g)`, '#4ade80', 12);
    this.sfx('build');
    return { ok: true, cost };
  }

  public getTotalRepairCost(): { total: number; homeCost: number; damagedTowers: number } {
    const homeCost = getHomeRepairCost(this.state.houseHp, this.state.houseMaxHp);
    let towerCost = 0;
    let damagedTowers = 0;
    for (const t of this.state.towers) {
      const c = getTowerRepairCost(TOWER_DEFS[t.type].cost, t.hp, t.maxHp);
      if (c > 0) {
        towerCost += c;
        damagedTowers++;
      }
    }
    return { total: homeCost + towerCost, homeCost, damagedTowers };
  }

  public repairAll(): { ok: boolean; cost: number } {
    if (this.state.phase !== 'day') return { ok: false, cost: 0 };
    const { total } = this.getTotalRepairCost();
    if (total <= 0 || this.state.houseGold < total) return { ok: false, cost: total };
    this.state.houseGold -= total;
    this.state.houseHp = this.state.houseMaxHp;
    for (const t of this.state.towers) t.hp = t.maxHp;
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    this.spawnText(coreX, coreY - 26, `🔧 All Repaired! (-${total}g)`, '#4ade80', 14);
    this.sfx('upgrade');
    return { ok: true, cost: total };
  }

  public pickDraft(playerId: string, draftIndex: number, cardId: string): boolean {
    const k = this.state.kittens.find((p) => p.id === playerId);
    if (!k) return false;
    const draft = k.pendingDrafts[draftIndex];
    if (!draft) return false;
    const card = draft.find((c) => c.id === cardId);
    if (!card) return false;
    applyDraftCard(k, card);
    k.pendingDrafts.splice(draftIndex, 1);
    this.spawnText(k.x, k.y - 26, `${card.title}!`, '#4ade80', 14);
    this.sfx('upgrade');
    return true;
  }

  public buyApex(playerId: string, apexId: string): boolean {
    const k = this.state.kittens.find((p) => p.id === playerId);
    if (!k) return false;
    const evo = APEX_EVOLUTIONS.find((e) => e.id === apexId);
    if (!evo || evo.tier > k.apexUnlockedTier) return false;
    const ok = applyApexEvolution(k, evo);
    if (ok) {
      this.spawnText(k.x, k.y - 30, `APEX: ${evo.title}!`, '#facc15', 16);
      this.spawnParticles(k.x, k.y, '#facc15', 14, 110);
      this.sfx('combo');
    }
    return ok;
  }

  public trainStat(
    playerId: string,
    stat: 'dmg' | 'hp' | 'haste' | 'combo'
  ): boolean {
    const k = this.state.kittens.find((p) => p.id === playerId);
    if (!k) return false;
    const count = k.statTrainCounts[stat];
    const cost = getStatTrainCost(stat, count);
    if (k.bankedXp < cost) return false;
    k.bankedXp -= cost;
    k.statTrainCounts[stat] = count + 1;
    if (stat === 'dmg') {
      k.stats.attackDamage = Math.round(k.stats.attackDamage * 1.1 + 2);
      this.spawnText(k.x, k.y - 24, '+Claw Power!', '#fb923c', 13);
    } else if (stat === 'hp') {
      k.maxHp += 30;
      k.hp = k.maxHp;
      k.maxShield += 15;
      k.shield = k.maxShield;
      this.spawnText(k.x, k.y - 24, '+Chonk HP!', '#4ade80', 13);
    } else if (stat === 'haste') {
      k.stats.attackSpeed *= 1.1;
      k.stats.moveSpeed = Math.min(320, k.stats.moveSpeed + 5);
      this.spawnText(k.x, k.y - 24, '+Zoomies!', '#c084fc', 13);
    } else {
      k.stats.comboDmgMult *= 1.1;
      k.stats.armorShred += 3;
      this.spawnText(k.x, k.y - 24, '+Synergy!', '#facc15', 13);
    }
    this.sfx('upgrade');
    return true;
  }

  public setReadyForNap(playerId: string, ready: boolean): void {
    if (this.state.phase !== 'day') return;
    const k = this.state.kittens.find((p) => p.id === playerId);
    if (!k) return;
    k.readyForNap = ready;
    if (this.state.kittens.every((p) => p.readyForNap)) {
      this.startNapPhase();
    }
  }

  public forceStartNap(): void {
    if (this.state.phase !== 'day') return;
    this.startNapPhase();
  }

  private startNapPhase(): void {
    this.state.phase = 'nap';
    this.state.napTimer = NAP_DURATION;
    this.state.roundSummary = null;
    const nq = getNapQuipForRound(this.state.round);
    this.state.napTitle = nq.title;
    this.state.napQuip = nq.quip;
    for (const k of this.state.kittens) {
      k.readyForNap = false;
      k.hp = k.maxHp;
      k.shield = k.maxShield;
      k.downed = false;
      k.downedTimer = 0;
      k.selfRevivesLeft = 1;
      k.powers[0].cooldownRemaining = 0;
      k.powers[1].cooldownRemaining = 0;
    }
    this.sfx('nap');
  }

  private startNightPhase(): void {
    this.state.phase = 'night';
    this.state.enemies = [];
    this.state.projectiles = [];
    this.state.hazards = [];
    this.state.xpOrbs = [];
    this.state.beams = [];
    this.state.waveElapsed = 0;
    this.waveGoldEarned = 0;
    this.waveXpEarned = 0;
    this.waveCombos = 0;
    this.waveBossDefeated = undefined;

    this.state.spawnQueue = buildWaveQueue(
      this.state.round,
      this.state.era,
      this.state.spawns.length,
      this.state.kittens.length,
      COOP_COUNT_SCALE_PER_PLAYER
    );
    this.rebuildFlowField();
    if (this.state.round % 5 === 0) {
      const bossEntry = this.state.spawnQueue.find((e) => e.isBoss);
      if (bossEntry) {
        this.state.bossBannerName = ENEMY_DEFS[bossEntry.defId]?.name ?? 'BOSS!';
        this.state.bossBannerTimer = 3.2;
        this.sfx('boss');
      }
    } else {
      this.sfx('night');
    }
  }

  public retryCurrentEra(): void {
    const cp = this.state.eraCheckpoint;
    const eraDef = getEraDef(this.state.era);
    this.state.phase = 'day';
    this.state.round = eraDef.startRound;
    this.state.homeUpgrades = cp?.homeUpgrades ? { ...cp.homeUpgrades } : createDefaultHomeUpgrades();
    this.state.homeSpentGold = cp?.homeSpentGold ?? 0;
    this.state.houseMaxHp = 140 + (this.state.era - 1) * 40 + this.state.homeUpgrades.health * 50;
    this.state.houseHp = this.state.houseMaxHp;
    this.state.homeHitFlash = 0;
    this.state.homeAttackCooldown = 0;
    const picked = pickActiveSpawns(eraDef, this.state.round, this.state.seed, '');
    this.state.spawns = picked.spawns;
    this.state.spawnPool = eraDef.spawnPool.map((s) => ({ ...s }));
    this.state.lastSpawnKey = picked.key;
    this.state.enemies = [];
    this.state.projectiles = [];
    this.state.hazards = [];
    this.state.xpOrbs = [];
    this.state.beams = [];
    this.state.spawnQueue = [];
    this.state.roundSummary = null;
    if (cp) {
      this.state.houseGold = cp.houseGold;
      this.state.kittens = cp.kittens.map(cloneKitten);
    }
    this.state.towers = [];
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    this.state.kittens.forEach((k, i) => {
      const ang = (i / Math.max(1, this.state.kittens.length)) * Math.PI * 2;
      k.x = coreX + Math.cos(ang) * 44;
      k.y = coreY + Math.sin(ang) * 38;
      k.hp = k.maxHp;
      k.shield = k.maxShield;
      k.downed = false;
      k.readyForNap = false;
    });
    this.rebuildFlowField();
    this.recomputeSynergyLinks();
    this.state.eraBannerText = `Retrying ${eraDef.name}! You got this!`;
    this.state.eraBannerTimer = 2.6;
  }

  public rebuildFlowField(): void {
    const blocked = buildBlockedSet(this.state.obstacles, this.state.towers);
    this.distField = computeDistanceField(
      this.state.gridW,
      this.state.gridH,
      this.state.coreGx,
      this.state.coreGy,
      blocked
    );
  }

  public recomputeSynergyLinks(): void {
    const links: SynergyLink[] = [];
    const maxPx = SYNERGY_RADIUS_TILES * TILE_SIZE;
    for (let i = 0; i < this.state.towers.length; i++) {
      for (let j = i + 1; j < this.state.towers.length; j++) {
        const a = this.state.towers[i];
        const b = this.state.towers[j];
        if (dist(a.x, a.y, b.x, b.y) <= maxPx) {
          const fusion = findFusionForPair(a.type, b.type);
          if (fusion) {
            links.push({
              aId: a.id,
              bId: b.id,
              ax: a.x,
              ay: a.y,
              bx: b.x,
              by: b.y,
              fusionId: fusion.id,
              fusionName: fusion.name,
              color: fusion.color,
              active: Boolean(a.fusionId === fusion.id || b.fusionId === fusion.id),
            });
          }
        }
      }
    }
    this.state.synergyLinks = links;
  }

  public castPower(playerId: string, slotIdx: 0 | 1): boolean {
    if (this.state.phase !== 'night') return false;
    const k = this.state.kittens.find((p) => p.id === playerId);
    if (!k || k.downed) return false;
    const slot = k.powers[slotIdx];
    if (slot.cooldownRemaining > 0) return false;

    const def = POWER_DEFS[slot.id];
    const cd = def.baseCooldown * slot.cooldownMult;
    slot.cooldownRemaining = cd;

    const levelDmgScale = 1 + (k.level - 1) * 0.085;
    const dmg = def.baseDamage * slot.damageMult * levelDmgScale;
    const radius = def.baseRadius * slot.areaMult;
    const evolved = Boolean(slot.evolvedId);

    // Find closest enemy for aim direction
    const target = this.findNearestEnemy(k.x, k.y, 420);
    const aimAngle = target ? Math.atan2(target.y - k.y, target.x - k.x) : k.facing;
    k.facing = aimAngle;

    this.spawnText(k.x, k.y - 26, `${def.icon} ${def.shortName.toUpperCase()}!`, def.color, 13);

    if (def.id === 'yarn_nova') {
      this.sfx('yarn');
      this.spawnParticles(k.x, k.y, def.color, 14, 130);
      for (const e of [...this.state.enemies]) {
        if (dist(k.x, k.y, e.x, e.y) <= radius) {
          this.damageEnemy(e, dmg, k.id, ['yarn'], { isHeavy: true });
        }
      }
      this.state.hazards.push({
        id: this.uid('hz'),
        x: k.x,
        y: k.y,
        radius: evolved ? radius * 1.1 : radius * 0.85,
        life: evolved ? 5.2 : 3.0,
        maxLife: evolved ? 5.2 : 3.0,
        tickTimer: 0.4,
        damagePerTick: evolved ? dmg * 0.34 : dmg * 0.14,
        tag: 'yarn',
        color: '#f472b6',
        sourceId: k.id,
        from: 'kitten',
        isVortex: evolved,
      });
    } else if (def.id === 'static_pounce') {
      this.sfx('zap');
      const dashDist = Math.min(200, target ? Math.max(60, dist(k.x, k.y, target.x, target.y)) : 150);
      k.dashTimer = 0.22;
      k.dashVx = Math.cos(aimAngle) * (dashDist / 0.22);
      k.dashVy = Math.sin(aimAngle) * (dashDist / 0.22);
      const landX = Math.max(24, Math.min(this.state.gridW * TILE_SIZE - 24, k.x + Math.cos(aimAngle) * dashDist));
      const landY = Math.max(24, Math.min(this.state.gridH * TILE_SIZE - 24, k.y + Math.sin(aimAngle) * dashDist));
      this.state.beams.push({ x1: k.x, y1: k.y, x2: landX, y2: landY, color: '#facc15', width: 8, life: 0.28, maxLife: 0.28 });
      let shieldBroken = false;
      for (const e of [...this.state.enemies]) {
        if (dist(landX, landY, e.x, e.y) <= radius) {
          const hadShield = e.shield > 0;
          this.damageEnemy(e, dmg, k.id, ['static'], { isHeavy: true, shieldMult: 2.5 });
          if (hadShield && e.shield <= 0) shieldBroken = true;
        }
      }
      if (evolved) {
        if (shieldBroken) slot.cooldownRemaining *= 0.65;
        for (let i = 0; i < 3; i++) {
          const ang = aimAngle + (i - 1) * 0.9;
          this.state.hazards.push({
            id: this.uid('hz'),
            x: landX + Math.cos(ang) * 44,
            y: landY + Math.sin(ang) * 44,
            radius: 56,
            life: 2.8,
            maxLife: 2.8,
            tickTimer: 0.35,
            damagePerTick: dmg * 0.3,
            tag: 'static',
            color: '#facc15',
            sourceId: k.id,
            from: 'kitten',
          });
        }
      }
    } else if (def.id === 'hairball_mortar') {
      this.sfx('boom');
      const tx = target ? target.x : k.x + Math.cos(aimAngle) * 140;
      const ty = target ? target.y : k.y + Math.sin(aimAngle) * 140;
      const drops = evolved ? 3 : 1;
      for (let d = 0; d < drops; d++) {
        const ox = d === 0 ? 0 : Math.cos(d * 2.1 + aimAngle) * 58;
        const oy = d === 0 ? 0 : Math.sin(d * 2.1 + aimAngle) * 58;
        const gx = tx + ox;
        const gy = ty + oy;
        this.spawnParticles(gx, gy, '#fb923c', 12, 110);
        for (const e of [...this.state.enemies]) {
          if (dist(gx, gy, e.x, e.y) <= radius) {
            this.damageEnemy(e, dmg * (d === 0 ? 1 : 0.72), k.id, ['burn'], {
              isHeavy: true,
              armorIgnore: 0.45,
            });
          }
        }
        this.state.hazards.push({
          id: this.uid('hz'),
          x: gx,
          y: gy,
          radius: radius * (d === 0 ? 0.95 : 0.72),
          life: 4.2,
          maxLife: 4.2,
          tickTimer: 0.35,
          damagePerTick: dmg * 0.24,
          tag: 'burn',
          color: '#fb923c',
          sourceId: k.id,
          from: 'kitten',
        });
      }
    } else if (def.id === 'mega_hiss') {
      this.sfx('hiss');
      this.spawnParticles(k.x + Math.cos(aimAngle) * 40, k.y + Math.sin(aimAngle) * 40, '#60a5fa', 12, 150);
      for (const e of [...this.state.enemies]) {
        const d = dist(k.x, k.y, e.x, e.y);
        if (d > radius) continue;
        const ea = Math.atan2(e.y - k.y, e.x - k.x);
        const diff = Math.abs(Math.atan2(Math.sin(ea - aimAngle), Math.cos(ea - aimAngle)));
        if (evolved || diff < 1.15) {
          this.damageEnemy(e, dmg, k.id, ['hiss'], { isHeavy: true });
          const push = evolved ? 95 : 68;
          if (!e.isBoss) {
            e.x += Math.cos(ea) * push;
            e.y += Math.sin(ea) * push;
            e.stunTimer = Math.max(e.stunTimer, evolved ? 0.7 : 0.35);
          } else if (e.telegraphTimer > 0) {
            // Interrupt boss telegraph!
            e.telegraphTimer = 0;
            this.spawnText(e.x, e.y - 36, 'INTERRUPTED!', '#60a5fa', 15);
          }
        }
      }
    } else if (def.id === 'catnip_cloud') {
      this.sfx('catnip');
      const cx = target ? target.x : k.x;
      const cy = target ? target.y : k.y;
      this.state.hazards.push({
        id: this.uid('hz'),
        x: cx,
        y: cy,
        radius,
        life: evolved ? 7.8 : 4.8,
        maxLife: evolved ? 7.8 : 4.8,
        tickTimer: 0.4,
        damagePerTick: dmg * 0.4,
        tag: 'catnip',
        color: '#4ade80',
        sourceId: k.id,
        from: 'kitten',
        isCloud: true,
      });
      if (evolved) {
        for (const ally of this.state.kittens) {
          ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * 0.25);
        }
      }
      for (const e of [...this.state.enemies]) {
        if (dist(cx, cy, e.x, e.y) <= radius) {
          this.damageEnemy(e, dmg, k.id, ['catnip']);
        }
      }
    } else if (def.id === 'zoomies_3am') {
      this.sfx('zoomies');
      for (const ally of this.state.kittens) {
        if (dist(k.x, k.y, ally.x, ally.y) <= radius * 1.4 || ally.id === k.id) {
          ally.stats.hasteTimer = evolved ? 6.5 : 5.0;
          ally.shield = Math.min(ally.maxShield + 35, ally.shield + 30);
          this.spawnText(ally.x, ally.y - 24, 'ZOOMIES!!', '#c084fc', 15);
        }
      }
      if (evolved) {
        for (let i = 0; i < 6; i++) {
          const ang = (i / 6) * Math.PI * 2;
          this.state.projectiles.push({
            id: this.uid('pr'),
            x: k.x,
            y: k.y,
            vx: Math.cos(ang) * 320,
            vy: Math.sin(ang) * 320,
            radius: 6,
            damage: 24 * levelDmgScale * slot.damageMult,
            color: '#c084fc',
            from: 'kitten',
            sourceId: k.id,
            tags: ['static', 'zoomies'],
            pierceLeft: 1,
            ricochetLeft: 1,
            hitIds: [],
            life: 1.0,
            kind: 'spark',
          });
        }
      }
    } else if (def.id === 'claw_flurry') {
      this.sfx('slash');
      if (evolved && target) {
        k.x += (target.x - k.x) * 0.65;
        k.y += (target.y - k.y) * 0.65;
      }
      const swipes = evolved ? 12 : 6;
      const inRange = this.state.enemies.filter((e) => dist(k.x, k.y, e.x, e.y) <= radius);
      this.spawnParticles(k.x, k.y, '#fb7185', 14, 130);
      for (let i = 0; i < swipes; i++) {
        const foe = inRange[i % Math.max(1, inRange.length)];
        if (foe && foe.hp > 0) {
          this.damageEnemy(foe, dmg, k.id, ['hiss', 'catnip'], { bonusCrit: 0.25 });
        }
      }
    } else if (def.id === 'laser_sweep') {
      this.sfx('laser');
      k.laserSweepTimer = 0.45;
      k.laserSweepAngle = aimAngle;
      const endX = k.x + Math.cos(aimAngle) * radius;
      const endY = k.y + Math.sin(aimAngle) * radius;
      this.state.beams.push({
        x1: k.x,
        y1: k.y,
        x2: endX,
        y2: endY,
        color: '#ef4444',
        width: evolved ? 18 : 10,
        life: 0.42,
        maxLife: 0.42,
      });
      for (const e of [...this.state.enemies]) {
        if (this.pointToSegmentDist(e.x, e.y, k.x, k.y, endX, endY) <= (evolved ? 38 : 22) + e.radius) {
          this.damageEnemy(e, dmg, k.id, ['burn', 'static'], {
            isHeavy: true,
            armorIgnore: 0.6,
            shieldMult: 2.0,
          });
        }
      }
      if (evolved && target) {
        this.state.hazards.push({
          id: this.uid('hz'),
          x: target.x,
          y: target.y,
          radius: 75,
          life: 2.6,
          maxLife: 2.6,
          tickTimer: 0.3,
          damagePerTick: dmg * 0.38,
          tag: 'burn',
          color: '#ef4444',
          sourceId: k.id,
          from: 'kitten',
        });
      }
    }
    return true;
  }

  private pointToSegmentDist(
    px: number,
    py: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): number {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return dist(px, py, x1, y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    return dist(px, py, x1 + t * dx, y1 + t * dy);
  }

  public step(dt: number): void {
    const clampedDt = Math.min(0.05, Math.max(0, dt));
    this.state.tickCount++;

    if (this.state.eraBannerTimer > 0) this.state.eraBannerTimer -= clampedDt;
    if (this.state.bossBannerTimer > 0) this.state.bossBannerTimer -= clampedDt;
    if (this.state.homeHitFlash > 0) this.state.homeHitFlash = Math.max(0, this.state.homeHitFlash - clampedDt);

    // Update floating texts, particles, beams even during Day/Nap
    for (let i = this.state.floatingTexts.length - 1; i >= 0; i--) {
      const f = this.state.floatingTexts[i];
      f.y += f.vy * clampedDt;
      f.vy *= 0.94;
      f.life -= clampedDt;
      if (f.life <= 0) this.state.floatingTexts.splice(i, 1);
    }
    for (let i = this.state.particles.length - 1; i >= 0; i--) {
      const p = this.state.particles[i];
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.9;
      p.vy *= 0.9;
      p.life -= clampedDt;
      if (p.life <= 0) this.state.particles.splice(i, 1);
    }
    for (let i = this.state.beams.length - 1; i >= 0; i--) {
      this.state.beams[i].life -= clampedDt;
      if (this.state.beams[i].life <= 0) this.state.beams.splice(i, 1);
    }
    for (const t of this.state.towers) {
      if (t.pulseTimer > 0) t.pulseTimer -= clampedDt;
    }

    if (this.state.phase === 'day') {
      for (const k of this.state.kittens) {
        k.animTime += clampedDt;
        this.moveKitten(k, clampedDt);
      }
      return;
    }

    if (this.state.phase === 'nap') {
      this.state.napTimer -= clampedDt;
      for (const k of this.state.kittens) k.animTime += clampedDt;
      if (this.state.napTimer <= 0) {
        this.startNightPhase();
      }
      return;
    }

    if (this.state.phase !== 'night') return;

    this.state.waveElapsed += clampedDt;

    // 1. Spawn scheduled enemies
    while (
      this.state.spawnQueue.length > 0 &&
      this.state.spawnQueue[0].delay <= this.state.waveElapsed
    ) {
      const entry = this.state.spawnQueue.shift()!;
      this.spawnEnemy(entry.defId, entry.spawnIndex, entry.isBoss, entry.bossKind);
    }

    // 2. Update kittens
    for (const k of this.state.kittens) {
      k.animTime += clampedDt;
      if (k.flashTimer > 0) k.flashTimer -= clampedDt;
      if (k.laserSweepTimer > 0) k.laserSweepTimer -= clampedDt;
      if (k.stats.hasteTimer > 0) k.stats.hasteTimer -= clampedDt;
      if (k.powers[0].cooldownRemaining > 0) k.powers[0].cooldownRemaining = Math.max(0, k.powers[0].cooldownRemaining - clampedDt);
      if (k.powers[1].cooldownRemaining > 0) k.powers[1].cooldownRemaining = Math.max(0, k.powers[1].cooldownRemaining - clampedDt);

      if (k.downed) {
        k.downedTimer -= clampedDt;
        // Teammate proximity revive
        const helper = this.state.kittens.find(
          (a) => !a.downed && a.id !== k.id && dist(a.x, a.y, k.x, k.y) < 58
        );
        if (helper) {
          k.reviveProgress += clampedDt * 0.65;
          if (k.reviveProgress >= 1) this.reviveKitten(k, 0.7);
        } else if (k.downedTimer <= 0) {
          this.reviveKitten(k, 0.55);
        }
        continue;
      }

      this.moveKitten(k, clampedDt);

      // Basic auto-attack paw shot (+ Home Cozy Aura when nearby!)
      const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
      const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
      const auraLv = this.state.homeUpgrades?.aura ?? 0;
      const inHomeAura = auraLv > 0 && dist(k.x, k.y, coreX, coreY) <= HOME_AURA_RADIUS;
      const hasteMult = (k.stats.hasteTimer > 0 ? 1.55 : 1.0) * (inHomeAura ? 1 + auraLv * 0.1 : 1.0);
      k.attackCooldown -= clampedDt * hasteMult;
      if (k.attackCooldown <= 0) {
        const target = this.findNearestEnemy(k.x, k.y, k.stats.attackRange);
        if (target) {
          this.fireBasicShot(k, target);
          k.attackCooldown = 1 / k.stats.attackSpeed;
        }
      }
    }

    // 3. Update towers + Home Family Assist defense
    this.updateTowers(clampedDt);
    this.updateHomeDefense(clampedDt);

    // 4. Update hazards
    this.updateHazards(clampedDt);

    // 5. Update projectiles
    this.updateProjectiles(clampedDt);

    // 6. Update enemies
    this.updateEnemies(clampedDt);

    // 7. Update XP orbs
    this.updateXpOrbs(clampedDt);

    // 8. Check defeat / victory
    const allDown = this.state.kittens.every((k) => k.downed);
    if (this.state.houseHp <= 0 || allDown) {
      this.state.phase = 'defeat';
      this.sfx('defeat');
      return;
    }

    if (this.state.spawnQueue.length === 0 && this.state.enemies.length === 0) {
      this.completeRound();
    }
  }

  private reviveKitten(k: KittenState, hpFrac: number): void {
    k.downed = false;
    k.downedTimer = 0;
    k.reviveProgress = 0;
    k.hp = Math.round(k.maxHp * hpFrac);
    k.shield = k.maxShield;
    this.spawnText(k.x, k.y - 24, 'BACK ON PAWS!', '#4ade80', 14);
    this.sfx('meow');
  }

  private moveKitten(k: KittenState, dt: number): void {
    if (k.dashTimer > 0) {
      k.dashTimer -= dt;
      k.x += k.dashVx * dt;
      k.y += k.dashVy * dt;
    } else {
      const haste = k.stats.hasteTimer > 0 ? 1.38 : 1.0;
      const spd = k.stats.moveSpeed * haste;
      k.vx = k.inputDx * spd;
      k.vy = k.inputDy * spd;
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      if (Math.hypot(k.vx, k.vy) > 10) {
        k.facing = Math.atan2(k.vy, k.vx);
      }
    }
    const maxW = this.state.gridW * TILE_SIZE - 18;
    const maxH = this.state.gridH * TILE_SIZE - 18;
    k.x = Math.max(18, Math.min(maxW, k.x));
    k.y = Math.max(18, Math.min(maxH, k.y));
  }

  private fireBasicShot(k: KittenState, target: EnemyState): void {
    const baseAngle = Math.atan2(target.y - k.y, target.x - k.x);
    k.facing = baseAngle;
    k.basicShotMods.shotsFired++;

    const count = 1 + k.basicShotMods.splitCount;
    const spread = 0.14;
    const isThird = k.basicShotMods.shotsFired % 3 === 0;
    const tags: StatusTag[] = [];
    if (isThird && k.basicShotMods.prismaticApex) {
      const all: StatusTag[] = ['yarn', 'static', 'catnip', 'burn', 'hiss'];
      tags.push(all[Math.floor(this.rng() * all.length)]);
    } else if (isThird && k.basicShotMods.statusOnThird) {
      tags.push(k.basicShotMods.statusOnThird);
    }

    const levelScale = 1 + (k.level - 1) * 0.045;
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    const auraLv = this.state.homeUpgrades?.aura ?? 0;
    const auraDmgMult = auraLv > 0 && dist(k.x, k.y, coreX, coreY) <= HOME_AURA_RADIUS ? 1 + auraLv * 0.1 : 1.0;
    const dmg = k.stats.attackDamage * levelScale * auraDmgMult * (count > 1 ? 0.85 : 1);

    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spread;
      const ang = baseAngle + offset;
      this.state.projectiles.push({
        id: this.uid('pr'),
        x: k.x + Math.cos(ang) * 14,
        y: k.y + Math.sin(ang) * 14,
        vx: Math.cos(ang) * 410,
        vy: Math.sin(ang) * 410,
        radius: 5,
        damage: dmg,
        color: tags.length > 0 ? '#fde047' : '#fef3c7',
        from: 'kitten',
        sourceId: k.id,
        tags,
        pierceLeft: k.basicShotMods.pierce,
        ricochetLeft: k.basicShotMods.ricochet,
        hitIds: [],
        life: 0.72,
        shieldMult: k.stats.shieldMult,
        kind: 'paw',
      });
    }
    this.sfx('pew');
  }

  private updateHomeDefense(dt: number): void {
    const atkLv = this.state.homeUpgrades?.attack ?? 0;
    if (atkLv <= 0) return;
    this.state.homeAttackCooldown -= dt;
    if (this.state.homeAttackCooldown > 0) return;
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    const target = this.findNearestEnemy(coreX, coreY, HOME_ATTACK_RANGE);
    if (!target) return;
    const ang = Math.atan2(target.y - coreY, target.x - coreX);
    const auraLv = this.state.homeUpgrades?.aura ?? 0;
    const dmg = 15 * atkLv * (1 + auraLv * 0.1);
    this.state.projectiles.push({
      id: this.uid('pr'),
      x: coreX + Math.cos(ang) * 18,
      y: coreY + Math.sin(ang) * 18,
      vx: Math.cos(ang) * 320,
      vy: Math.sin(ang) * 320,
      radius: 6,
      damage: dmg,
      color: '#fb923c',
      from: 'tower',
      sourceId: 'home_assist',
      tags: ['hiss'],
      pierceLeft: 0,
      ricochetLeft: 0,
      hitIds: [],
      life: 0.9,
      kind: 'acorn',
    });
    this.state.homeAttackCooldown = 1 / (HOME_ATTACK_RATE * (1 + auraLv * 0.1));
    this.sfx('pew');
  }

  private updateTowers(dt: number): void {
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    const homeAuraLv = this.state.homeUpgrades?.aura ?? 0;
    for (const t of this.state.towers) {
      const def = TOWER_DEFS[t.type];
      const baseSt = getTowerComputedStats(t);
      const inHomeAura = homeAuraLv > 0 && dist(t.x, t.y, coreX, coreY) <= HOME_AURA_RADIUS;
      const homeAuraMult = inHomeAura ? 1 + homeAuraLv * 0.1 : 1.0;
      const st = inHomeAura
        ? { ...baseSt, damage: baseSt.damage * homeAuraMult, fireRate: baseSt.fireRate * homeAuraMult }
        : baseSt;
      // Branch A Double-Walled Bunker slow regen
      if (t.type === 'cardboard_fort' && t.branch === 'A' && t.hp < t.maxHp) {
        t.hp = Math.min(t.maxHp, t.hp + 8 * dt);
      }

      // Check nearby Catnip Diffuser haste aura
      let rateBonus = 1;
      for (const other of this.state.towers) {
        if (other.id !== t.id && other.type === 'catnip_diffuser' && other.branch === 'A') {
          if (dist(t.x, t.y, other.x, other.y) <= getTowerComputedStats(other).range) {
            rateBonus = 1.25;
          }
        }
      }

      t.cooldown -= dt * rateBonus;
      if (t.cooldown > 0) continue;

      if (def.isAura) {
        // Buff kittens + mark enemies
        let didAct = false;
        for (const k of this.state.kittens) {
          if (!k.downed && dist(t.x, t.y, k.x, k.y) <= st.range) {
            k.stats.hasteTimer = Math.max(k.stats.hasteTimer, 1.8);
            didAct = true;
          }
        }
        for (const e of [...this.state.enemies]) {
          if (dist(t.x, t.y, e.x, e.y) <= st.range) {
            this.damageEnemy(e, st.damage, t.id, st.tags);
            didAct = true;
          }
        }
        if (didAct) {
          t.cooldown = 1 / st.fireRate;
          t.pulseTimer = 0.45;
        }
        continue;
      }

      if (def.isMelee || def.isBarricade) {
        const hitList = this.state.enemies.filter((e) => dist(t.x, t.y, e.x, e.y) <= st.range);
        if (hitList.length > 0) {
          for (const e of hitList) {
            this.damageEnemy(e, st.damage, t.id, st.tags, {
              bonusCrit: t.type === 'scratching_post' && t.branch === 'A' ? 0.15 : 0,
            });
            if (def.isBarricade && t.branch === 'B' && !e.isBoss) {
              const ang = Math.atan2(e.y - t.y, e.x - t.x);
              e.x += Math.cos(ang) * 24;
              e.y += Math.sin(ang) * 24;
            }
          }
          t.cooldown = 1 / st.fireRate;
          t.pulseTimer = 0.3;
        }
        continue;
      }

      const target = this.findNearestEnemy(t.x, t.y, st.range);
      if (!target) continue;
      t.targetId = target.id;
      t.angle = Math.atan2(target.y - t.y, target.x - t.x);
      t.cooldown = 1 / st.fireRate;
      t.pulseTimer = 0.22;

      if (t.type === 'static_carpet') {
        const chains = (t.branch === 'A' ? 5 : 2) + (t.fusionId ? 2 : 0);
        const hitSet = new Set<string>();
        let cur: EnemyState | null = target;
        let lx = t.x;
        let ly = t.y;
        for (let c = 0; c < chains && cur; c++) {
          hitSet.add(cur.id);
          this.state.beams.push({
            x1: lx,
            y1: ly,
            x2: cur.x,
            y2: cur.y,
            color: t.fusionId ? '#fde047' : '#facc15',
            width: t.fusionId ? 4.5 : 3,
            life: 0.16,
            maxLife: 0.16,
          });
          this.damageEnemy(cur, st.damage * Math.pow(0.84, c), t.id, st.tags, {
            shieldMult: t.branch === 'B' ? 3.2 : 2.5,
          });
          lx = cur.x;
          ly = cur.y;
          cur = this.findNearestEnemyExcluding(lx, ly, 115, hitSet);
        }
        this.sfx('zap');
      } else if (def.isBeam) {
        const beamTargets = [target];
        if (t.branch === 'B') {
          const second = this.findNearestEnemyExcluding(t.x, t.y, st.range, new Set([target.id]));
          if (second) beamTargets.push(second);
        }
        for (const bt of beamTargets) {
          this.state.beams.push({
            x1: t.x,
            y1: t.y,
            x2: bt.x,
            y2: bt.y,
            color: t.fusionId ? '#fb923c' : '#ef4444',
            width: t.fusionId ? 5 : 3.5,
            life: 0.15,
            maxLife: 0.15,
          });
          this.damageEnemy(bt, st.damage, t.id, st.tags, {
            armorIgnore: t.branch === 'A' ? 0.65 : 0.4,
            isHeavy: true,
          });
        }
      } else if (def.isAoe) {
        const ang = t.angle;
        this.state.projectiles.push({
          id: this.uid('pr'),
          x: t.x + Math.cos(ang) * 14,
          y: t.y + Math.sin(ang) * 14,
          vx: Math.cos(ang) * 320,
          vy: Math.sin(ang) * 320,
          radius: 8,
          damage: st.damage,
          color: t.fusionId ? '#38bdf8' : '#60a5fa',
          from: 'tower',
          sourceId: t.id,
          tags: st.tags,
          pierceLeft: 0,
          ricochetLeft: 0,
          hitIds: [],
          life: 1.1,
          aoeRadius: t.branch === 'A' ? 105 : 74,
          isHeavy: true,
          armorIgnore: 0.35,
          kind: 'tuna',
        });
        this.sfx('boom');
      } else {
        // Yarn dispenser
        const shots = t.branch === 'B' ? 2 : 1;
        for (let s = 0; s < shots; s++) {
          const ang = t.angle + (s - (shots - 1) / 2) * 0.2;
          this.state.projectiles.push({
            id: this.uid('pr'),
            x: t.x + Math.cos(ang) * 12,
            y: t.y + Math.sin(ang) * 12,
            vx: Math.cos(ang) * 330,
            vy: Math.sin(ang) * 330,
            radius: 6,
            damage: st.damage,
            color: t.fusionId ? '#fde047' : '#f472b6',
            from: 'tower',
            sourceId: t.id,
            tags: st.tags,
            pierceLeft: 0,
            ricochetLeft: t.branch === 'B' ? 1 : 0,
            hitIds: [],
            life: 0.85,
            aoeRadius: t.branch === 'A' ? 48 : undefined,
            kind: 'yarn',
          });
        }
      }
    }
  }

  private updateHazards(dt: number): void {
    for (let i = this.state.hazards.length - 1; i >= 0; i--) {
      const h = this.state.hazards[i];
      h.life -= dt;
      h.tickTimer -= dt;
      if (h.life <= 0) {
        this.state.hazards.splice(i, 1);
        continue;
      }
      if (h.isVortex && h.from !== 'enemy') {
        for (const e of this.state.enemies) {
          if (e.isBoss) continue;
          const d = dist(h.x, h.y, e.x, e.y);
          if (d < h.radius * 1.15 && d > 10) {
            e.x += ((h.x - e.x) / d) * 38 * dt;
            e.y += ((h.y - e.y) / d) * 38 * dt;
          }
        }
      }
      if (h.tickTimer <= 0) {
        h.tickTimer = 0.45;
        if (h.from === 'enemy') {
          for (const k of this.state.kittens) {
            if (!k.downed && dist(h.x, h.y, k.x, k.y) <= h.radius) {
              this.damageKitten(k, h.damagePerTick);
            }
          }
        } else {
          for (const e of [...this.state.enemies]) {
            if (dist(h.x, h.y, e.x, e.y) <= h.radius + e.radius * 0.4) {
              this.damageEnemy(e, h.damagePerTick, h.sourceId, [h.tag], { armorIgnore: 0.3 });
            }
          }
        }
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (let i = this.state.projectiles.length - 1; i >= 0; i--) {
      const p = this.state.projectiles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.state.projectiles.splice(i, 1);
        continue;
      }

      if (p.from === 'enemy') {
        let hit = false;
        for (const k of this.state.kittens) {
          if (!k.downed && dist(p.x, p.y, k.x, k.y) <= p.radius + 14) {
            this.damageKitten(k, p.damage);
            if (p.kind === 'gas') {
              this.state.hazards.push({
                id: this.uid('hz'),
                x: p.x,
                y: p.y,
                radius: 44,
                life: 2.2,
                maxLife: 2.2,
                tickTimer: 0.4,
                damagePerTick: p.damage * 0.35,
                tag: 'catnip',
                color: '#84cc16',
                sourceId: p.sourceId,
                from: 'enemy',
              });
            }
            hit = true;
            break;
          }
        }
        if (!hit) {
          const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
          const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
          if (dist(p.x, p.y, coreX, coreY) <= 24) {
            this.damageHouse(p.damage);
            hit = true;
          }
        }
        if (hit) this.state.projectiles.splice(i, 1);
        continue;
      }

      // Friendly projectile
      let consumed = false;
      for (const e of [...this.state.enemies]) {
        if (p.hitIds.includes(e.id)) continue;
        if (dist(p.x, p.y, e.x, e.y) <= p.radius + e.radius) {
          p.hitIds.push(e.id);
          if (p.aoeRadius) {
            this.spawnParticles(p.x, p.y, p.color, 8, 95);
            for (const sub of [...this.state.enemies]) {
              if (dist(p.x, p.y, sub.x, sub.y) <= p.aoeRadius) {
                this.damageEnemy(sub, p.damage, p.sourceId, p.tags, {
                  isHeavy: p.isHeavy,
                  armorIgnore: p.armorIgnore,
                  shieldMult: p.shieldMult,
                });
              }
            }
            consumed = true;
            break;
          }

          this.damageEnemy(e, p.damage, p.sourceId, p.tags, {
            isHeavy: p.isHeavy,
            armorIgnore: p.armorIgnore,
            shieldMult: p.shieldMult,
          });

          if (p.ricochetLeft > 0) {
            p.ricochetLeft--;
            const next = this.findNearestEnemyExcluding(p.x, p.y, 145, new Set(p.hitIds));
            if (next) {
              const spd = Math.hypot(p.vx, p.vy);
              const ang = Math.atan2(next.y - p.y, next.x - p.x);
              p.vx = Math.cos(ang) * spd;
              p.vy = Math.sin(ang) * spd;
              p.life = Math.max(p.life, 0.45);
              break;
            }
          }
          if (p.pierceLeft > 0) {
            p.pierceLeft--;
            p.damage = Math.max(1, p.damage * 0.7);
          } else {
            consumed = true;
            break;
          }
        }
      }
      if (consumed) {
        this.state.projectiles.splice(i, 1);
      }
    }
  }

  private damageEnemy(
    e: EnemyState,
    rawDmg: number,
    sourceId: string,
    tags: StatusTag[],
    opts?: {
      isHeavy?: boolean;
      armorIgnore?: number;
      shieldMult?: number;
      bonusCrit?: number;
      isTrueDamage?: boolean;
      fromCombo?: boolean;
    }
  ): void {
    if (e.hp <= 0) return;
    const kitten = this.state.kittens.find((k) => k.id === sourceId);
    let dmg = rawDmg;

    // Crit check
    const marked = Boolean(e.statuses.catnip);
    const critChance = (kitten?.stats.critChance ?? 0.08) + (opts?.bonusCrit ?? 0) + (marked ? 0.16 : 0);
    const isCrit = this.rng() < critChance;
    if (isCrit) {
      dmg *= (kitten?.stats.critMult ?? 1.65) + (marked ? 0.3 : 0);
    } else if (marked) {
      dmg *= 1.18;
    }

    // Apply burn shred bonus
    if (tags.includes('burn')) {
      e.armorShred = Math.min(e.armor, e.armorShred + 2.5);
    }
    if (kitten?.stats.armorShred) {
      e.armorShred = Math.min(e.armor, e.armorShred + kitten.stats.armorShred * 0.2);
    }

    // Mitigation (unless true damage)
    if (!opts?.isTrueDamage) {
      if (e.shield > 0) {
        const sMult =
          (opts?.shieldMult ?? 1) * (tags.includes('static') ? 2.5 : tags.includes('hiss') ? 1.5 : 1);
        const sDmg = dmg * sMult;
        if (sDmg >= e.shield) {
          dmg = (sDmg - e.shield) / Math.max(1, sMult);
          e.shield = 0;
          this.spawnText(e.x, e.y - e.radius - 10, 'SHIELD BREAK!', '#facc15', 13);
          this.spawnParticles(e.x, e.y, '#38bdf8', 7, 90);
        } else {
          e.shield -= sDmg;
          e.hitFlash = 0.09;
          return;
        }
      }

      const effArmor = Math.max(0, e.armor - e.armorShred) * (1 - (opts?.armorIgnore ?? 0));
      const reduction = opts?.isHeavy ? effArmor / (effArmor + 110) : effArmor / (effArmor + 48);
      dmg = Math.max(1, dmg * (1 - reduction));
    }

    e.hp -= dmg;
    e.hitFlash = 0.1;

    if (kitten && kitten.stats.lifesteal > 0 && !kitten.downed) {
      kitten.hp = Math.min(kitten.maxHp, kitten.hp + dmg * kitten.stats.lifesteal);
    }

    // Status tag application & synergy combo detonation!
    if (!opts?.fromCombo && tags.length > 0 && e.hp > 0) {
      for (const tag of tags) {
        // Check against existing statuses for combo detonation!
        const existingKeys = Object.keys(e.statuses) as StatusTag[];
        for (const ex of existingKeys) {
          if (ex === tag) continue;
          const ck = comboKey(ex, tag);
          if (COMBO_PUNS[ck]) {
            this.triggerCombo(e, ex, tag, ck, kitten ?? null, sourceId);
            delete e.statuses[ex];
            break;
          }
        }
        e.statuses[tag] = { timer: 4.0, stacks: 1, power: 1, sourceId };
      }
    }

    // Mega-Possum Rex feign death gag at 40% HP!
    if (e.defId === 'boss_mega_possum' && !e.feignedDeath && e.hp > 0 && e.hp <= e.maxHp * 0.4) {
      e.feignedDeath = true;
      e.stunTimer = 1.6;
      e.shield = Math.round(e.maxShield * 0.6);
      e.speed *= 1.25;
      this.spawnText(e.x, e.y - 42, 'PLAYING DEAD... SIKE!!', '#fb7185', 16);
    }

    if (e.hp <= 0) {
      this.killEnemy(e, kitten ?? null);
    }
  }

  private triggerCombo(
    e: EnemyState,
    _a: StatusTag,
    _b: StatusTag,
    key: string,
    kitten: KittenState | null,
    sourceId: string
  ): void {
    this.state.totalCombos++;
    this.waveCombos++;
    const mult = (kitten?.stats.comboDmgMult ?? 1.0) * (1 + (this.state.era - 1) * 0.25);
    const base = (26 + this.state.round * 2.2) * mult;

    if (kitten) {
      kitten.comboCount++;
      if (kitten.stats.comboCdrRefund > 0) {
        kitten.powers[0].cooldownRemaining = Math.max(
          0,
          kitten.powers[0].cooldownRemaining - kitten.stats.comboCdrRefund
        );
        kitten.powers[1].cooldownRemaining = Math.max(
          0,
          kitten.powers[1].cooldownRemaining - kitten.stats.comboCdrRefund
        );
      }
    }

    this.spawnText(e.x, e.y - e.radius - 14, COMBO_PUNS[key] ?? 'COMBO!', '#fde047', 15);
    this.sfx('combo');

    if (key === 'static+yarn') {
      const chains = kitten?.purchasedApexIds.includes('combo_superconductor') ? 8 : 4;
      const seen = new Set<string>([e.id]);
      let cur: EnemyState | null = e;
      for (let i = 0; i < chains && cur; i++) {
        this.damageEnemy(cur, base * 0.9, sourceId, [], { shieldMult: 2.5, fromCombo: true });
        const next = this.findNearestEnemyExcluding(cur.x, cur.y, 140, seen);
        if (next) {
          this.state.beams.push({
            x1: cur.x,
            y1: cur.y,
            x2: next.x,
            y2: next.y,
            color: '#fde047',
            width: 4,
            life: 0.22,
            maxLife: 0.22,
          });
          seen.add(next.id);
        }
        cur = next;
      }
    } else if (key === 'burn+catnip') {
      this.spawnParticles(e.x, e.y, '#fb923c', 12, 130);
      for (const foe of [...this.state.enemies]) {
        if (dist(e.x, e.y, foe.x, foe.y) <= 105) {
          foe.armorShred = Math.min(foe.armor, foe.armorShred + 8);
          this.damageEnemy(foe, base * 1.1, sourceId, [], { armorIgnore: 0.5, fromCombo: true });
        }
      }
      if (kitten?.purchasedApexIds.includes('combo_nip_napalm')) {
        this.state.hazards.push({
          id: this.uid('hz'),
          x: e.x,
          y: e.y,
          radius: 75,
          life: 2.5,
          maxLife: 2.5,
          tickTimer: 0.4,
          damagePerTick: base * 0.35,
          tag: 'burn',
          color: '#fb923c',
          sourceId,
          from: 'kitten',
        });
      }
    } else if (key === 'hiss+yarn') {
      const bonus = kitten?.purchasedApexIds.includes('combo_pinball_paw') ? 1.85 : 1.0;
      for (const foe of [...this.state.enemies]) {
        if (dist(e.x, e.y, foe.x, foe.y) <= 85) {
          foe.stunTimer = Math.max(foe.stunTimer, 0.8 * bonus);
          this.damageEnemy(foe, base * bonus, sourceId, [], { isHeavy: true, fromCombo: true });
        }
      }
    } else if (key === 'burn+static') {
      this.damageEnemy(e, base * 1.75, sourceId, [], { isTrueDamage: true, fromCombo: true });
      this.spawnParticles(e.x, e.y, '#f43f5e', 10, 120);
    } else if (key === 'catnip+static') {
      for (const ally of this.state.kittens) {
        if (dist(e.x, e.y, ally.x, ally.y) <= 170) {
          ally.stats.hasteTimer = Math.max(ally.stats.hasteTimer, 2.5);
        }
      }
      for (const foe of [...this.state.enemies]) {
        if (dist(e.x, e.y, foe.x, foe.y) <= 95) {
          this.damageEnemy(foe, base * 0.85, sourceId, [], { shieldMult: 2.0, fromCombo: true });
        }
      }
    } else if (key === 'burn+hiss') {
      for (const foe of [...this.state.enemies]) {
        if (dist(e.x, e.y, foe.x, foe.y) <= 115) {
          this.damageEnemy(foe, base * 0.95, sourceId, [], { armorIgnore: 0.45, fromCombo: true });
        }
      }
    }
  }

  private killEnemy(e: EnemyState, _killer: KittenState | null): void {
    const idx = this.state.enemies.indexOf(e);
    if (idx === -1) return;
    this.state.enemies.splice(idx, 1);
    this.state.totalKills++;

    const goldBonus =
      this.state.kittens.reduce((s, k) => s + k.stats.goldBonus, 0) /
      Math.max(1, this.state.kittens.length);
    const goldGain = Math.round(e.goldValue * (1 + goldBonus));
    this.state.houseGold += goldGain;
    this.waveGoldEarned += goldGain;

    this.state.xpOrbs.push({
      id: this.uid('xp'),
      x: e.x,
      y: e.y,
      value: e.xpValue,
      life: 14,
    });

    this.spawnParticles(e.x, e.y, e.isBoss ? '#fde047' : '#fda4af', e.isBoss ? 22 : 7, e.isBoss ? 160 : 80);

    if (e.isBoss) {
      this.waveBossDefeated = e.name;
      this.state.lastBossDefeatedRound = this.state.round;
      this.spawnText(e.x, e.y - 28, `${e.name} DEFEATED!`, '#fde047', 18);
      this.sfx('boss_die');
    } else if (this.rng() < 0.14) {
      const pun = PUN_POPUPS[Math.floor(this.rng() * PUN_POPUPS.length)];
      this.spawnText(e.x, e.y - 16, pun, '#fef08a', 12);
    }

    if (e.splitOnDeath) {
      for (let s = 0; s < 2; s++) {
        this.spawnEnemy('field_mouse', 0, false, undefined, e.x + (s === 0 ? -14 : 14), e.y);
      }
      this.spawnText(e.x, e.y - 18, 'UNZIPPED!', '#fde68a', 13);
    }
  }

  private spawnEnemy(
    defId: string,
    spawnIndex: number,
    isBoss?: boolean,
    bossKind?: 'mini' | 'era',
    overrideX?: number,
    overrideY?: number
  ): void {
    const def = ENEMY_DEFS[defId] ?? ENEMY_DEFS.field_mouse;
    const sp = this.state.spawns[spawnIndex % this.state.spawns.length];
    const scale = getRoundScaleFactor(this.state.round);
    const coopHp = 1 + (this.state.kittens.length - 1) * COOP_HP_SCALE_PER_PLAYER;
    const x = overrideX ?? (sp.x + 0.5) * TILE_SIZE;
    const y = overrideY ?? (sp.y + 0.5) * TILE_SIZE;

    const maxHp = Math.round(def.baseHp * scale.hpMult * coopHp);
    const maxShield = Math.round(def.shield * scale.hpMult * (1 + (this.state.kittens.length - 1) * 0.35));

    this.state.enemies.push({
      id: this.uid('en'),
      defId: def.id,
      name: def.name,
      x,
      y,
      vx: 0,
      vy: 0,
      hp: maxHp,
      maxHp,
      armor: def.armor,
      armorShred: 0,
      shield: maxShield,
      maxShield,
      speed: def.speed,
      radius: def.radius,
      damage: Math.round(def.damage * scale.dmgMult),
      range: def.range,
      attackCooldown: 0.6,
      goldValue: Math.round(def.gold * scale.goldMult),
      xpValue: Math.round(def.xp * (1 + (this.state.era - 1) * 0.14)),
      isBoss: Boolean(isBoss || def.isBoss),
      bossKind: bossKind ?? def.bossKind,
      bossPhase: 1,
      splitOnDeath: def.splitOnDeath,
      targetsTowers: def.targetsTowers,
      telegraphTimer: 0,
      telegraphMax: 1.4,
      telegraphX: x,
      telegraphY: y,
      telegraphRadius: 72,
      telegraphDamage: Math.round(def.damage * 1.4),
      statuses: {},
      hitFlash: 0,
      stunTimer: 0,
      animSeed: this.rng() * 10,
    });
  }

  private updateEnemies(dt: number): void {
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;

    for (let i = this.state.enemies.length - 1; i >= 0; i--) {
      const e = this.state.enemies[i];
      if (e.hitFlash > 0) e.hitFlash -= dt;

      // Status timers & burn DoT
      for (const tag of Object.keys(e.statuses) as StatusTag[]) {
        const entry = e.statuses[tag]!;
        entry.timer -= dt;
        if (tag === 'burn') {
          e.hp -= (4 + this.state.round * 0.7) * dt;
        }
        if (entry.timer <= 0) delete e.statuses[tag];
      }
      if (e.hp <= 0) {
        this.killEnemy(e, null);
        continue;
      }

      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
        continue;
      }

      // Boss telegraphed slam attack
      if (e.isBoss) {
        if (e.telegraphTimer > 0) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            this.spawnParticles(e.telegraphX, e.telegraphY, '#ef4444', 18, 160);
            this.sfx('boom');
            for (const k of this.state.kittens) {
              if (!k.downed && dist(e.telegraphX, e.telegraphY, k.x, k.y) <= e.telegraphRadius) {
                this.damageKitten(k, e.telegraphDamage);
              }
            }
          }
          continue;
        } else if (this.rng() < dt * 0.28) {
          const targetK = this.state.kittens.find((k) => !k.downed && dist(e.x, e.y, k.x, k.y) < 230);
          if (targetK) {
            e.telegraphTimer = 1.35;
            e.telegraphMax = 1.35;
            e.telegraphX = targetK.x;
            e.telegraphY = targetK.y;
            e.telegraphRadius = e.bossKind === 'era' ? 76 : 62;
            e.telegraphDamage = Math.round(e.damage * 1.45);
            continue;
          }
        }
      }

      e.attackCooldown -= dt;

      // Nearby Cardboard Fort taunt or tower-targeting enemies
      let towerTarget: TowerState | null = null;
      for (const t of this.state.towers) {
        const d = dist(e.x, e.y, t.x, t.y);
        if (t.type === 'cardboard_fort' && d < 74) {
          towerTarget = t;
          break;
        }
        if (e.targetsTowers && d < 92) {
          towerTarget = t;
          break;
        }
      }

      const slowMult = e.statuses.yarn ? 0.58 : 1.0;
      const moveSpd = e.speed * slowMult;

      if (towerTarget) {
        const d = dist(e.x, e.y, towerTarget.x, towerTarget.y);
        if (d <= e.radius + 22) {
          if (e.attackCooldown <= 0) {
            towerTarget.hp -= e.damage;
            e.attackCooldown = 1.1;
            if (towerTarget.hp <= 0) {
              const tIdx = this.state.towers.indexOf(towerTarget);
              if (tIdx !== -1) {
                this.spawnText(towerTarget.x, towerTarget.y - 16, 'CHOMPED!', '#fb7185', 12);
                this.state.towers.splice(tIdx, 1);
                this.rebuildFlowField();
                this.recomputeSynergyLinks();
              }
            }
          }
          continue;
        } else {
          e.x += ((towerTarget.x - e.x) / d) * moveSpd * dt;
          e.y += ((towerTarget.y - e.y) / d) * moveSpd * dt;
          continue;
        }
      }

      // Check ranged attack on nearby kitten or core
      if (e.range > 0) {
        const nearestK = this.state.kittens.find(
          (k) => !k.downed && dist(e.x, e.y, k.x, k.y) <= e.range
        );
        const coreDist = dist(e.x, e.y, coreX, coreY);
        const targetPos = nearestK ?? (coreDist <= e.range ? { x: coreX, y: coreY } : null);
        if (targetPos) {
          if (e.attackCooldown <= 0) {
            const ang = Math.atan2(targetPos.y - e.y, targetPos.x - e.x);
            this.state.projectiles.push({
              id: this.uid('ep'),
              x: e.x,
              y: e.y,
              vx: Math.cos(ang) * 230,
              vy: Math.sin(ang) * 230,
              radius: 5,
              damage: e.damage,
              color: e.defId.includes('laser') ? '#ef4444' : e.defId.includes('skunk') ? '#84cc16' : '#fbbf24',
              from: 'enemy',
              sourceId: e.id,
              tags: [],
              pierceLeft: 0,
              ricochetLeft: 0,
              hitIds: [],
              life: 1.5,
              kind: e.defId.includes('laser') ? 'laser' : e.defId.includes('skunk') ? 'gas' : 'acorn',
            });
            e.attackCooldown = 1.65;
          }
          continue;
        }
      }

      // Check melee against nearby kitten
      const closeK = this.state.kittens.find(
        (k) => !k.downed && dist(e.x, e.y, k.x, k.y) <= e.radius + 20
      );
      if (closeK) {
        if (e.attackCooldown <= 0) {
          this.damageKitten(closeK, e.damage);
          e.attackCooldown = 1.05;
        }
        continue;
      }

      // Check House Core reach
      const coreDist = dist(e.x, e.y, coreX, coreY);
      if (coreDist <= e.radius + 26) {
        if (e.attackCooldown <= 0) {
          this.damageHouse(e.damage * (e.isBoss ? 1.25 : 0.85));
          e.attackCooldown = 1.15;
          if (!e.isBoss) {
            // Knock slightly back so they nibble rhythmically
            e.x += ((e.x - coreX) / Math.max(1, coreDist)) * 12;
            e.y += ((e.y - coreY) / Math.max(1, coreDist)) * 12;
          }
        }
        continue;
      }

      // Follow flow field toward core
      const gx = Math.floor(e.x / TILE_SIZE);
      const gy = Math.floor(e.y / TILE_SIZE);
      const dir = getFlowDirection(this.distField, this.state.gridW, this.state.gridH, gx, gy);
      let dx = coreX - e.x;
      let dy = coreY - e.y;
      if (dir && (dir.x !== 0 || dir.y !== 0)) {
        const tx = (gx + dir.x + 0.5) * TILE_SIZE;
        const ty = (gy + dir.y + 0.5) * TILE_SIZE;
        dx = tx - e.x;
        dy = ty - e.y;
      }
      const len = Math.max(1, Math.hypot(dx, dy));
      e.vx = (dx / len) * moveSpd;
      e.vy = (dy / len) * moveSpd;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
  }

  private damageKitten(k: KittenState, raw: number): void {
    if (k.downed) return;
    let dmg = raw;
    if (k.shield > 0) {
      if (dmg >= k.shield) {
        dmg -= k.shield;
        k.shield = 0;
      } else {
        k.shield -= dmg;
        k.flashTimer = 0.12;
        return;
      }
    }
    k.hp -= dmg;
    k.flashTimer = 0.14;
    if (k.hp <= 0) {
      k.hp = 0;
      if (this.state.kittens.length === 1 && k.selfRevivesLeft > 0) {
        k.selfRevivesLeft--;
        k.hp = Math.round(k.maxHp * 0.6);
        k.shield = k.maxShield;
        this.spawnText(k.x, k.y - 26, '9-LIVES SAVE!! 🐾', '#fde047', 16);
        this.sfx('meow');
      } else {
        k.downed = true;
        k.downedTimer = 10.0;
        k.reviveProgress = 0;
        this.spawnText(k.x, k.y - 24, 'DOWN! MEOW!', '#fb7185', 14);
      }
    }
  }

  private damageHouse(dmg: number): void {
    const blocked = (this.state.homeUpgrades?.armor ?? 0) * 5;
    const actual = Math.max(1, dmg - blocked);
    this.state.houseHp = Math.max(0, this.state.houseHp - actual);
    this.state.homeHitFlash = 1.2;
    const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
    const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
    this.spawnText(
      coreX,
      coreY - 26,
      blocked > 0 ? `-${Math.round(actual)} (🛡️${blocked})` : `-${Math.round(actual)}`,
      '#f43f5e',
      14
    );
  }

  private updateXpOrbs(dt: number): void {
    for (let i = this.state.xpOrbs.length - 1; i >= 0; i--) {
      const orb = this.state.xpOrbs[i];
      orb.life -= dt;
      // Magnet toward nearest living kitten
      const nearest = this.state.kittens
        .filter((k) => !k.downed)
        .sort((a, b) => dist(a.x, a.y, orb.x, orb.y) - dist(b.x, b.y, orb.x, orb.y))[0];
      if (nearest) {
        const d = dist(orb.x, orb.y, nearest.x, nearest.y);
        if (d < 260 || orb.life < 2) {
          orb.x += ((nearest.x - orb.x) / Math.max(1, d)) * 280 * dt;
          orb.y += ((nearest.y - orb.y) / Math.max(1, d)) * 280 * dt;
        }
        if (d < 28 || orb.life <= 0) {
          this.grantXpToAll(orb.value);
          this.state.xpOrbs.splice(i, 1);
          continue;
        }
      } else if (orb.life <= 0) {
        this.state.xpOrbs.splice(i, 1);
      }
    }
  }

  private grantXpToAll(baseVal: number): void {
    this.waveXpEarned += baseVal;
    for (const k of this.state.kittens) {
      const gain = Math.round(baseVal * (1 + k.stats.xpBonus));
      k.xp += gain;
      k.bankedXp += gain;
      while (k.xp >= k.xpToNext) {
        k.xp -= k.xpToNext;
        k.level += 1;
        k.xpToNext = Math.round(k.xpToNext * 1.24 + 8);
        k.maxHp += 10;
        k.hp = k.maxHp;
        k.maxShield += 5;
        k.shield = k.maxShield;
        k.stats.attackDamage += 2;
        this.spawnText(k.x, k.y - 30, `LEVEL ${k.level}!`, '#fde047', 16);
      }
    }
  }

  private completeRound(): void {
    // Scoop up leftover XP orbs
    for (const orb of this.state.xpOrbs) this.grantXpToAll(orb.value);
    this.state.xpOrbs = [];

    const clearedRound = this.state.round;
    this.state.highestRoundCleared = Math.max(this.state.highestRoundCleared, clearedRound);

    // Round clear bonus gold
    const clearBonus = Math.round(18 + clearedRound * 2.8);
    this.state.houseGold += clearBonus;
    this.waveGoldEarned += clearBonus;

    // Only kittens auto-heal between rounds; Home & Towers must be repaired or upgraded!
    for (const k of this.state.kittens) {
      k.pendingDrafts.push(generateDraftCards(k, clearedRound, this.rng));
      k.hp = k.maxHp;
      k.shield = k.maxShield;
      k.downed = false;
      k.readyForNap = false;
    }

    let unlockedApexTier: number | undefined;
    if (clearedRound % 5 === 0) {
      const nextTier = Math.floor(clearedRound / 5);
      for (const k of this.state.kittens) {
        if (k.apexUnlockedTier < nextTier) k.apexUnlockedTier = nextTier;
        // Strictly 1 Boss Evolve pick earned per boss defeated!
        k.bossEvolvesAvailable = (k.bossEvolvesAvailable ?? 0) + 1;
      }
      unlockedApexTier = nextTier;
    }

    // Check R50 Victory!
    if (clearedRound >= this.state.maxRound) {
      this.state.phase = 'victory';
      this.state.roundSummary = {
        round: clearedRound,
        goldEarned: this.waveGoldEarned,
        xpEarned: this.waveXpEarned,
        combosTriggered: this.waveCombos,
        bossDefeated: this.waveBossDefeated,
        unlockedApexTier,
      };
      this.sfx('victory');
      return;
    }

    const nextRound = clearedRound + 1;
    const unlockedTowerDef = Object.values(TOWER_DEFS).find((t) => t.unlockRound === nextRound);

    // Check Era move vs spawn rotation!
    let movedToEra: string | undefined;
    let liquidatedGold: number | undefined;
    let newSpawnsCount: number | undefined;
    const prevSpawnCount = this.state.spawns.length;
    const nextEra = getEraForRound(nextRound);
    this.state.round = nextRound;
    if (nextEra !== this.state.era) {
      const towerRefund = this.state.towers.reduce((sum, t) => sum + t.totalSpent, 0);
      liquidatedGold = towerRefund + this.state.homeSpentGold;
      this.state.houseGold += liquidatedGold;
      this.state.towers = [];
      this.state.homeUpgrades = createDefaultHomeUpgrades();
      this.state.homeSpentGold = 0;
      this.state.homeHitFlash = 0;
      this.state.homeAttackCooldown = 0;
      this.state.era = nextEra;
      const newEraDef = getEraDef(nextEra);
      this.state.gridW = newEraDef.gridW;
      this.state.gridH = newEraDef.gridH;
      this.state.coreGx = newEraDef.coreGx;
      this.state.coreGy = newEraDef.coreGy;
      const picked = pickActiveSpawns(newEraDef, nextRound, this.state.seed, '');
      this.state.spawns = picked.spawns;
      this.state.spawnPool = newEraDef.spawnPool.map((s) => ({ ...s }));
      this.state.lastSpawnKey = picked.key;
      this.state.obstacles = newEraDef.obstacles.map((o) => ({ ...o }));
      this.state.houseMaxHp = 140 + (nextEra - 1) * 40;
      this.state.houseHp = this.state.houseMaxHp;
      movedToEra = newEraDef.name;
      this.state.eraBannerText = ERA_MOVE_PUNS[nextEra] ?? `Moved to ${newEraDef.name}!`;
      this.state.eraBannerTimer = 4.2;

      const coreX = (this.state.coreGx + 0.5) * TILE_SIZE;
      const coreY = (this.state.coreGy + 0.5) * TILE_SIZE;
      this.state.kittens.forEach((k, i) => {
        const ang = (i / Math.max(1, this.state.kittens.length)) * Math.PI * 2;
        k.x = coreX + Math.cos(ang) * 44;
        k.y = coreY + Math.sin(ang) * 38;
      });
      this.saveEraCheckpoint();
    } else {
      const eraDef = getEraDef(this.state.era);
      const picked = pickActiveSpawns(eraDef, nextRound, this.state.seed, this.state.lastSpawnKey);
      this.state.spawns = picked.spawns;
      this.state.lastSpawnKey = picked.key;
      if (picked.spawns.length > prevSpawnCount) {
        newSpawnsCount = picked.spawns.length;
        this.state.eraBannerText = `New Critter Door! (${newSpawnsCount} active!)`;
        this.state.eraBannerTimer = 3.2;
      }
    }

    this.state.roundSummary = {
      round: clearedRound,
      goldEarned: this.waveGoldEarned,
      xpEarned: this.waveXpEarned,
      combosTriggered: this.waveCombos,
      bossDefeated: this.waveBossDefeated,
      unlockedTower: unlockedTowerDef ? `${unlockedTowerDef.icon} ${unlockedTowerDef.name}` : undefined,
      unlockedApexTier,
      movedToEra,
      liquidatedGold,
      newSpawnsCount,
    };

    this.state.phase = 'day';
    this.rebuildFlowField();
    this.recomputeSynergyLinks();
    this.sfx('victory');
  }

  private findNearestEnemy(x: number, y: number, range: number): EnemyState | null {
    let best: EnemyState | null = null;
    let bestD = range;
    for (const e of this.state.enemies) {
      const d = dist(x, y, e.x, e.y);
      if (d <= bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }

  private findNearestEnemyExcluding(
    x: number,
    y: number,
    range: number,
    exclude: Set<string>
  ): EnemyState | null {
    let best: EnemyState | null = null;
    let bestD = range;
    for (const e of this.state.enemies) {
      if (exclude.has(e.id)) continue;
      const d = dist(x, y, e.x, e.y);
      if (d <= bestD) {
        bestD = d;
        best = e;
      }
    }
    return best;
  }
}
