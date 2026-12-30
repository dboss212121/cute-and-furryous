import type { ArchetypeId, FurId, PowerId, StatusTag } from './types';

export interface PowerDef {
  id: PowerId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  tags: StatusTag[];
  baseCooldown: number;
  baseDamage: number;
  baseRadius: number;
  description: string;
  pun: string;
  kind: 'ring' | 'dash' | 'mortar' | 'cone' | 'cloud' | 'buff' | 'flurry' | 'beam';
}

export const POWER_DEFS: Record<PowerId, PowerDef> = {
  yarn_nova: {
    id: 'yarn_nova',
    name: 'Yarn Nova',
    shortName: 'Yarn Nova',
    icon: '🧶',
    color: '#f472b6',
    tags: ['yarn'],
    baseCooldown: 7.5,
    baseDamage: 24,
    baseRadius: 130,
    description: 'Explodes in pink yarn rings, slowing & tangling critters!',
    pun: 'Knot today, rats!',
    kind: 'ring',
  },
  static_pounce: {
    id: 'static_pounce',
    name: 'Static Pounce',
    shortName: 'Zap Dash',
    icon: '⚡',
    color: '#facc15',
    tags: ['static'],
    baseCooldown: 6.5,
    baseDamage: 38,
    baseRadius: 95,
    description: 'Zap-dash toward enemies, shattering Shields (2.5x)!',
    pun: 'Paw-sitively shocking!',
    kind: 'dash',
  },
  hairball_mortar: {
    id: 'hairball_mortar',
    name: 'Hairball Mortar',
    shortName: 'Hairball',
    icon: '🔥',
    color: '#fb923c',
    tags: ['burn'],
    baseCooldown: 8.5,
    baseDamage: 34,
    baseRadius: 92,
    description: 'Lobs a flaming hairball leaving an armor-melting fire pool.',
    pun: 'Better out than in!',
    kind: 'mortar',
  },
  mega_hiss: {
    id: 'mega_hiss',
    name: 'Mega Hiss',
    shortName: 'Mega Hiss',
    icon: '💨',
    color: '#60a5fa',
    tags: ['hiss'],
    baseCooldown: 6.0,
    baseDamage: 26,
    baseRadius: 165,
    description: 'Blasts a cone of pure cattitude, knocking back & interrupting.',
    pun: 'Hiss-terical!',
    kind: 'cone',
  },
  catnip_cloud: {
    id: 'catnip_cloud',
    name: 'Catnip Cloud',
    shortName: 'Catnip',
    icon: '🌿',
    color: '#4ade80',
    tags: ['catnip'],
    baseCooldown: 9.0,
    baseDamage: 14,
    baseRadius: 135,
    description: 'Spreads chaotic herb fog marking critters for massive crits.',
    pun: 'High on fur-midable vibes!',
    kind: 'cloud',
  },
  zoomies_3am: {
    id: 'zoomies_3am',
    name: '3AM Zoomies',
    shortName: 'Zoomies',
    icon: '✨',
    color: '#c084fc',
    tags: ['zoomies'],
    baseCooldown: 11.0,
    baseDamage: 0,
    baseRadius: 160,
    description: 'Grants huge move & attack haste to self and nearby kittens!',
    pun: 'WHY ARE WE RUNNING?!',
    kind: 'buff',
  },
  claw_flurry: {
    id: 'claw_flurry',
    name: 'Claw Flurry',
    shortName: 'Flurry',
    icon: '🐾',
    color: '#fb7185',
    tags: ['hiss', 'catnip'],
    baseCooldown: 8.0,
    baseDamage: 16,
    baseRadius: 115,
    description: 'Unleashes 6 rapid claw swipes around you with bonus crit!',
    pun: 'Slap-slap-slap-SLAP!',
    kind: 'flurry',
  },
  laser_sweep: {
    id: 'laser_sweep',
    name: 'Laser Sweep',
    shortName: 'Laser',
    icon: '🔴',
    color: '#ef4444',
    tags: ['burn', 'static'],
    baseCooldown: 9.5,
    baseDamage: 48,
    baseRadius: 230,
    description: 'Sweeps a piercing red-dot beam melting armor & shields.',
    pun: 'Caught the red dot!',
    kind: 'beam',
  },
};

export const POWER_LIST: PowerId[] = [
  'yarn_nova',
  'static_pounce',
  'hairball_mortar',
  'mega_hiss',
  'catnip_cloud',
  'zoomies_3am',
  'claw_flurry',
  'laser_sweep',
];

export interface ArchetypeDef {
  id: Exclude<ArchetypeId, 'custom'>;
  name: string;
  title: string;
  fur: FurId;
  powers: [PowerId, PowerId];
  desc: string;
  hpBonus: number;
  dmgBonus: number;
  speedBonus: number;
  critBonus: number;
}

export const ARCHETYPES: ArchetypeDef[] = [
  {
    id: 'scratchalot',
    name: 'Sir Scratchalot',
    title: 'Alley Knight',
    fur: 'tabby',
    powers: ['mega_hiss', 'claw_flurry'],
    desc: 'Brawler who knocks critters silly & shreds with rapid crits.',
    hpBonus: 25,
    dmgBonus: 2,
    speedBonus: 0,
    critBonus: 0.05,
  },
  {
    id: 'fuzzball',
    name: 'Princess Fuzzball',
    title: 'Yarn Mage',
    fur: 'calico',
    powers: ['yarn_nova', 'static_pounce'],
    desc: 'Crowd-control queen! Combines Yarn + Static for Thunder-Yarn chains.',
    hpBonus: 0,
    dmgBonus: 1,
    speedBonus: 12,
    critBonus: 0.04,
  },
  {
    id: 'purrnace',
    name: 'Prof. Purr-nace',
    title: 'Hairball Alchemist',
    fur: 'tuxedo',
    powers: ['hairball_mortar', 'catnip_cloud'],
    desc: 'Armor-melting wizard triggering Catnip Inferno explosions!',
    hpBonus: 0,
    dmgBonus: 3,
    speedBonus: -5,
    critBonus: 0.06,
  },
  {
    id: 'captain3am',
    name: 'Captain 3AM',
    title: 'Zoomie Scout',
    fur: 'cosmic',
    powers: ['zoomies_3am', 'laser_sweep'],
    desc: 'Speed demon beaming down armored rats at supersonic paw-speed.',
    hpBonus: -10,
    dmgBonus: 1,
    speedBonus: 28,
    critBonus: 0.08,
  },
];

export interface ComboDef {
  key: string; // sorted 'tagA+tagB'
  name: string;
  tags: [StatusTag, StatusTag];
  color: string;
  desc: string;
}

export const COMBO_DEFS: ComboDef[] = [
  {
    key: 'static+yarn',
    name: 'Thunder-Yarn',
    tags: ['yarn', 'static'],
    color: '#fde047',
    desc: 'Chain lightning bounces to 4 foes & shatters shields!',
  },
  {
    key: 'burn+catnip',
    name: 'Catnip Inferno',
    tags: ['catnip', 'burn'],
    color: '#fb923c',
    desc: 'Explodes in AoE fire & melts enemy armor!',
  },
  {
    key: 'hiss+yarn',
    name: 'Yarn Bowling',
    tags: ['yarn', 'hiss'],
    color: '#60a5fa',
    desc: 'Slams tangled foe back, stunning & hurting nearby critters!',
  },
  {
    key: 'burn+static',
    name: 'Overload Purr-ge',
    tags: ['static', 'burn'],
    color: '#f43f5e',
    desc: 'Huge true-damage burst ignoring armor & shields!',
  },
  {
    key: 'catnip+static',
    name: 'Zoomie Shockwave',
    tags: ['catnip', 'static'],
    color: '#a3e635',
    desc: 'Zaps nearby foes & boosts nearby kittens with Zoomies!',
  },
  {
    key: 'burn+hiss',
    name: 'Spicy Hairball',
    tags: ['hiss', 'burn'],
    color: '#f97316',
    desc: 'Blasts flaming shrapnel shards hitting a whole pack!',
  },
];

export function comboKey(a: StatusTag, b: StatusTag): string {
  return a < b ? `${a}+${b}` : `${b}+${a}`;
}
