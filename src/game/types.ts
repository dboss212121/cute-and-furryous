export type StatusTag = 'yarn' | 'static' | 'catnip' | 'hiss' | 'zoomies' | 'burn';

export type PowerId =
  | 'yarn_nova'
  | 'static_pounce'
  | 'hairball_mortar'
  | 'mega_hiss'
  | 'catnip_cloud'
  | 'zoomies_3am'
  | 'claw_flurry'
  | 'laser_sweep';

export type TowerId =
  | 'cardboard_fort'
  | 'scratching_post'
  | 'yarn_dispenser'
  | 'catnip_diffuser'
  | 'static_carpet'
  | 'laser_pointer'
  | 'tuna_cannon';

export type Phase = 'day' | 'nap' | 'night' | 'victory' | 'defeat';

export type EraId = 1 | 2 | 3 | 4 | 5;

export type FurId = 'tabby' | 'tuxedo' | 'calico' | 'void' | 'snowball' | 'cosmic';

export type ArchetypeId = 'scratchalot' | 'fuzzball' | 'purrnace' | 'captain3am' | 'custom';

export interface Vec2 {
  x: number;
  y: number;
}

export interface PowerSlot {
  id: PowerId;
  level: number;
  damageMult: number;
  cooldownMult: number;
  areaMult: number;
  extraCount: number;
  cooldownRemaining: number;
  evolvedId: string | null;
}

export interface KittenStats {
  attackDamage: number;
  attackSpeed: number; // shots per second
  attackRange: number; // in pixels
  moveSpeed: number; // px/s
  critChance: number; // 0..0.9
  critMult: number; // e.g. 1.75
  comboDmgMult: number;
  comboCdrRefund: number; // seconds refunded per combo
  armorShred: number;
  shieldMult: number;
  lifesteal: number;
  goldBonus: number; // fraction
  xpBonus: number; // fraction
  hasteTimer: number;
}

export interface BasicShotMods {
  splitCount: number; // extra side projectiles
  pierce: number;
  ricochet: number;
  statusOnThird: StatusTag | null;
  gatlingApex: boolean;
  prismaticApex: boolean;
  shotsFired: number;
}

export interface UpgradeCard {
  id: string;
  title: string;
  subtitle: string;
  category: 'shot' | 'power1' | 'power2' | 'combo' | 'stat' | 'apex';
  tags: StatusTag[];
  rarity: 'common' | 'rare' | 'apex';
  xpCost: number;
  tailoredFor?: string;
  applyKey: string;
}

export interface ApexEvolutionDef {
  id: string;
  title: string;
  description: string;
  cost: number;
  tier: number; // 1..10 unlocked every 5 rounds
  kind: 'power' | 'combo' | 'shot';
  powerId?: PowerId;
  comboTags?: [StatusTag, StatusTag];
  tags: StatusTag[];
  pun: string;
}

export interface KittenState {
  id: string;
  name: string;
  fur: FurId;
  archetype: ArchetypeId;
  isHost: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  xp: number; // total earned
  bankedXp: number; // spendable on Apex & stat training
  level: number;
  xpToNext: number;
  powers: [PowerSlot, PowerSlot];
  stats: KittenStats;
  basicShotMods: BasicShotMods;
  attackCooldown: number;
  pendingDrafts: UpgradeCard[][];
  apexUnlockedTier: number; // increments when boss dies every 5 rounds
  bossEvolvesAvailable: number; // strictly +1 per boss defeated, -1 per evolution picked
  purchasedApexIds: string[];
  statTrainCounts: { dmg: number; hp: number; haste: number; combo: number };
  downed: boolean;
  downedTimer: number;
  reviveProgress: number;
  selfRevivesLeft: number;
  readyForNap: boolean;
  inputDx: number;
  inputDy: number;
  animTime: number;
  flashTimer: number;
  dashTimer: number;
  dashVx: number;
  dashVy: number;
  laserSweepTimer: number;
  laserSweepAngle: number;
  comboCount: number;
  activeTags: StatusTag[];
}

export interface TowerState {
  id: string;
  type: TowerId;
  gx: number;
  gy: number;
  x: number;
  y: number;
  level: number; // 1..5
  branch: 'A' | 'B' | null;
  fusionId: string | null;
  hp: number;
  maxHp: number;
  placedOnRound: number;
  cooldown: number;
  targetId: string | null;
  totalSpent: number;
  angle: number;
  pulseTimer: number;
  ownerId: string;
}

export interface SynergyLink {
  aId: string;
  bId: string;
  ax: number;
  ay: number;
  bx: number;
  by: number;
  fusionId: string;
  fusionName: string;
  color: string;
  active: boolean;
}

export interface StatusEntry {
  timer: number;
  stacks: number;
  power: number;
  sourceId: string;
}

export interface EnemyState {
  id: string;
  defId: string;
  name: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  armor: number; // flat+pct mitigation base
  armorShred: number;
  shield: number;
  maxShield: number;
  speed: number;
  radius: number;
  damage: number;
  range: number;
  attackCooldown: number;
  goldValue: number;
  xpValue: number;
  isBoss: boolean;
  bossKind?: 'mini' | 'era';
  bossPhase: number;
  feignedDeath?: boolean;
  splitOnDeath?: boolean;
  targetsTowers?: boolean;
  telegraphTimer: number;
  telegraphMax: number;
  telegraphX: number;
  telegraphY: number;
  telegraphRadius: number;
  telegraphDamage: number;
  statuses: Partial<Record<StatusTag, StatusEntry>>;
  hitFlash: number;
  stunTimer: number;
  animSeed: number;
}

export interface Projectile {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  color: string;
  from: 'kitten' | 'tower' | 'enemy';
  sourceId: string;
  tags: StatusTag[];
  pierceLeft: number;
  ricochetLeft: number;
  hitIds: string[];
  life: number;
  aoeRadius?: number;
  isCrit?: boolean;
  isHeavy?: boolean;
  armorIgnore?: number;
  shieldMult?: number;
  kind?: 'paw' | 'yarn' | 'tuna' | 'acorn' | 'laser' | 'gas' | 'shard' | 'spark';
}

export interface HazardZone {
  id: string;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  tickTimer: number;
  damagePerTick: number;
  tag: StatusTag;
  color: string;
  sourceId: string;
  from: 'kitten' | 'tower' | 'enemy';
  isVortex?: boolean;
  isCloud?: boolean;
}

export interface XpOrb {
  id: string;
  x: number;
  y: number;
  value: number;
  life: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  size: number;
  life: number;
  maxLife: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface BeamEffect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  life: number;
  maxLife: number;
}

export interface WaveSpawnEntry {
  defId: string;
  delay: number;
  spawnIndex: number;
  isBoss?: boolean;
  bossKind?: 'mini' | 'era';
}

export interface EraCheckpoint {
  era: EraId;
  round: number;
  houseGold: number;
  kittens: KittenState[];
  maxRoundCleared: number;
  unlockedTowers: TowerId[];
  homeUpgrades?: HomeUpgrades;
  homeSpentGold?: number;
}

export interface HomeUpgrades {
  health: number; // 0..5 (+50 Max HP / lv)
  armor: number;  // 0..5 (+5 flat dmg reduction / lv)
  aura: number;   // 0..5 (+10% Dmg & Attack Speed nearby / lv)
  attack: number; // 0..5 (+15 dmg slow Family Assist shot / lv)
}

export interface GameState {
  phase: Phase;
  era: EraId;
  round: number; // 1..50
  maxRound: number; // 50
  gridW: number;
  gridH: number;
  tileSize: number;
  coreGx: number;
  coreGy: number;
  spawns: Vec2[]; // active grid coords for THIS round
  spawnPool: Vec2[]; // all possible door slots for this Era
  lastSpawnKey: string;
  obstacles: Vec2[]; // unbuildable pillars/furniture
  houseHp: number;
  houseMaxHp: number;
  houseGold: number;
  homeUpgrades: HomeUpgrades;
  homeSpentGold: number;
  homeHitFlash: number;
  homeAttackCooldown: number;
  kittens: KittenState[];
  towers: TowerState[];
  synergyLinks: SynergyLink[];
  enemies: EnemyState[];
  projectiles: Projectile[];
  hazards: HazardZone[];
  xpOrbs: XpOrb[];
  floatingTexts: FloatingText[];
  particles: Particle[];
  beams: BeamEffect[];
  spawnQueue: WaveSpawnEntry[];
  waveElapsed: number;
  napTimer: number;
  napQuip: string;
  napTitle: string;
  eraBannerTimer: number;
  eraBannerText: string;
  bossBannerTimer: number;
  bossBannerName: string;
  roundSummary: {
    round: number;
    goldEarned: number;
    xpEarned: number;
    combosTriggered: number;
    bossDefeated?: string;
    unlockedTower?: string;
    unlockedApexTier?: number;
    movedToEra?: string;
    liquidatedGold?: number;
    newSpawnsCount?: number;
  } | null;
  totalCombos: number;
  totalKills: number;
  highestRoundCleared: number;
  isSandbox: boolean;
  tickCount: number;
  eraCheckpoint: EraCheckpoint | null;
  seed: number;
  lastBossDefeatedRound: number;
  pendingSfx: string[];
  eraGoldMultiplier: number;
}

export interface PlayerInitConfig {
  id: string;
  name: string;
  fur: FurId;
  archetype: ArchetypeId;
  powers: [PowerId, PowerId];
  isHost?: boolean;
}

export interface SavePayload {
  version: number;
  savedAt: number;
  round: number;
  era: EraId;
  houseGold: number;
  houseHp: number;
  houseMaxHp: number;
  homeUpgrades?: HomeUpgrades;
  homeSpentGold?: number;
  kittens: KittenState[];
  towers: TowerState[];
  eraCheckpoint: EraCheckpoint | null;
  highestRoundCleared: number;
  totalCombos: number;
  totalKills: number;
}

export type NetMessage =
  | { type: 'join_info'; config: PlayerInitConfig }
  | { type: 'welcome'; playerId: string; state: GameState }
  | { type: 'state'; state: GameState }
  | { type: 'input'; playerId: string; dx: number; dy: number }
  | { type: 'cast_power'; playerId: string; slot: 0 | 1 }
  | { type: 'place_tower'; playerId: string; towerId: TowerId; gx: number; gy: number }
  | { type: 'upgrade_tower'; playerId: string; towerUid: string; branch?: 'A' | 'B'; fuse?: boolean }
  | { type: 'sell_tower'; playerId: string; towerUid: string }
  | { type: 'upgrade_home'; playerId: string; track: keyof HomeUpgrades }
  | { type: 'repair_home'; playerId: string }
  | { type: 'repair_tower'; playerId: string; towerUid: string }
  | { type: 'repair_all'; playerId: string }
  | { type: 'pick_draft'; playerId: string; draftIndex: number; cardId: string }
  | { type: 'buy_apex'; playerId: string; apexId: string }
  | { type: 'train_stat'; playerId: string; stat: 'dmg' | 'hp' | 'haste' | 'combo' }
  | { type: 'ready_nap'; playerId: string; ready: boolean }
  | { type: 'retry_era'; playerId: string }
  | { type: 'sfx'; names: string[] }
  | { type: 'error'; message: string };
