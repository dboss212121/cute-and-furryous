import type { FurId, StatusTag } from './types';

export const TILE_SIZE = 48;
export const SYNERGY_RADIUS_TILES = 2.65;
export const NAP_DURATION = 1.25;
export const MAX_CAMPAIGN_ROUND = 50;
export const MAX_PLAYERS = 4;

export const COOP_HP_SCALE_PER_PLAYER = 0.55;
export const COOP_COUNT_SCALE_PER_PLAYER = 0.25;

export const TAG_META: Record<
  StatusTag,
  { label: string; color: string; bg: string; icon: string; desc: string }
> = {
  yarn: {
    label: 'Yarn Slow',
    color: '#f472b6',
    bg: 'rgba(244,114,182,0.2)',
    icon: '🧶',
    desc: 'Slows critters 40% & tangles them',
  },
  static: {
    label: 'Static Zap',
    color: '#facc15',
    bg: 'rgba(250,204,21,0.2)',
    icon: '⚡',
    desc: 'Shreds Shields (2.5x) & shocks',
  },
  catnip: {
    label: 'Catnip Mark',
    color: '#4ade80',
    bg: 'rgba(74,222,128,0.2)',
    icon: '🌿',
    desc: 'Marked critters take +30% crit dmg',
  },
  hiss: {
    label: 'Hiss Force',
    color: '#60a5fa',
    bg: 'rgba(96,165,250,0.2)',
    icon: '💨',
    desc: 'Knocks back & interrupts casts',
  },
  zoomies: {
    label: 'Zoomies',
    color: '#c084fc',
    bg: 'rgba(192,132,252,0.2)',
    icon: '✨',
    desc: 'Boosts attack & move speed',
  },
  burn: {
    label: 'Hairball Burn',
    color: '#fb923c',
    bg: 'rgba(251,146,60,0.2)',
    icon: '🔥',
    desc: 'Melts Armor & deals DoT',
  },
};

export const FUR_PALETTES: Record<
  FurId,
  { name: string; body: string; belly: string; stripe: string; earInner: string; nose: string }
> = {
  tabby: {
    name: 'Marmalade Tabby',
    body: '#f59e0b',
    belly: '#fef3c7',
    stripe: '#b45309',
    earInner: '#fda4af',
    nose: '#fb7185',
  },
  tuxedo: {
    name: 'Sir Tuxedo',
    body: '#27272a',
    belly: '#f4f4f5',
    stripe: '#18181b',
    earInner: '#f9a8d4',
    nose: '#fda4af',
  },
  calico: {
    name: 'Confetti Calico',
    body: '#fef3c7',
    belly: '#ffffff',
    stripe: '#ea580c',
    earInner: '#fca5a5',
    nose: '#fb7185',
  },
  void: {
    name: 'Void Bean',
    body: '#1e1b4b',
    belly: '#312e81',
    stripe: '#4338ca',
    earInner: '#c084fc',
    nose: '#e879f9',
  },
  snowball: {
    name: 'Mochi Snow',
    body: '#f8fafc',
    belly: '#ffffff',
    stripe: '#cbd5e1',
    earInner: '#fda4af',
    nose: '#fb7185',
  },
  cosmic: {
    name: 'Ube Cosmic',
    body: '#a78bfa',
    belly: '#ede9fe',
    stripe: '#6d28d9',
    earInner: '#f9a8d4',
    nose: '#fde047',
  },
};

export const PUN_POPUPS = [
  'PURR-FECT!',
  'PAW-SOME!',
  'CAT-ASTROPHIC!',
  'FUR-OCIOUS!',
  'MEOW-VELOUS!',
  'HISS-TERICAL!',
  'CLAW-SOME!',
  'LITTER-ALLY REKT!',
  'FUR-GET ABOUT IT!',
  'CAT-NAPPED!',
  'PURR-FORMANCE!',
  'OH MY GATO!',
];

export const COMBO_PUNS: Record<string, string> = {
  'static+yarn': 'THUNDER-YARN!! ⚡🧶',
  'burn+catnip': 'CATNIP INFERNO!! 🔥🌿',
  'hiss+yarn': 'YARN BOWLING!! 💨🧶',
  'burn+static': 'OVERLOAD PURR-GE!! ⚡🔥',
  'catnip+static': 'ZOOMIE SHOCK!! 🌿⚡',
  'burn+hiss': 'SPICY HAIRBALL!! 🔥💨',
};

export const KO_PUNS = [
  'Needs belly rubs!',
  'Used a spare life!',
  'Tangled in yarn!',
  'Took a cat-tastrophe!',
];

export const ERA_MOVE_PUNS: Record<number, string> = {
  2: 'Sam & Maya found a slightly waterproof tarp! PURR-motion!',
  3: 'Free keys to a rattling Camper Van! Road trip, fur-iends!',
  4: 'A real Basement Studio with a heater! Claw-ssic upgrade!',
  5: 'Fixer-Upper Cottage unlocked! Furryous homeowners at last!',
};

export const SAVE_STORAGE_KEY = 'khtd_cute_and_furryous_save_v1';

export const HOME_AURA_RADIUS = 185; // ~3.85 tiles around Home
export const HOME_ATTACK_RANGE = 225;
export const HOME_ATTACK_RATE = 0.45; // slow weak turret assists
export const HOME_MAX_LEVEL = 5;

export const HOME_UPGRADE_META: Record<
  'health' | 'armor' | 'aura' | 'attack',
  { label: string; icon: string; desc: string; costs: number[]; color: string }
> = {
  health: {
    label: 'Reinforced Walls',
    icon: '🧱',
    desc: '+50 Max HP (+50 heal now)',
    costs: [40, 60, 90, 125, 170],
    color: '#4ade80',
  },
  armor: {
    label: 'Home Armor',
    icon: '🛡️',
    desc: '+5 flat dmg block per hit',
    costs: [45, 70, 100, 140, 185],
    color: '#60a5fa',
  },
  aura: {
    label: 'Cozy Aura',
    icon: '✨',
    desc: '+10% Dmg & Spd near Home',
    costs: [50, 80, 115, 155, 200],
    color: '#c084fc',
  },
  attack: {
    label: 'Family Assist',
    icon: '🥿',
    desc: '+15 Dmg slow pew from Home',
    costs: [50, 80, 115, 155, 200],
    color: '#fb923c',
  },
};

export function createDefaultHomeUpgrades() {
  return { health: 0, armor: 0, aura: 0, attack: 0 };
}

export function getHomeUpgradeCost(track: 'health' | 'armor' | 'aura' | 'attack', currentLevel: number): number {
  return HOME_UPGRADE_META[track].costs[currentLevel] ?? 200;
}

export function getTowerRepairCost(baseCost: number, hp: number, maxHp: number): number {
  if (hp >= maxHp) return 0;
  const missingFrac = (maxHp - hp) / Math.max(1, maxHp);
  return Math.max(5, Math.round((baseCost * 0.15 * missingFrac) / 5) * 5);
}

export function getHomeRepairCost(hp: number, maxHp: number): number {
  if (hp >= maxHp) return 0;
  const missing = maxHp - hp;
  return Math.max(5, Math.round((missing / 5) / 5) * 5);
}
