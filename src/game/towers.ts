import type { StatusTag, TowerId } from './types';

export interface TowerBranchDef {
  id: 'A' | 'B';
  name: string;
  desc: string;
  dmgMult: number;
  rangeMult: number;
  rateMult: number;
  hpMult: number;
  bonusTag?: StatusTag;
  special: string;
}

export interface TowerDef {
  id: TowerId;
  name: string;
  shortName: string;
  icon: string;
  color: string;
  accent: string;
  unlockRound: number;
  cost: number;
  baseDamage: number;
  baseRange: number; // px (0 = barricade)
  baseFireRate: number; // shots/sec
  baseHp: number;
  tags: StatusTag[];
  description: string;
  pun: string;
  isBarricade?: boolean;
  isMelee?: boolean;
  isAura?: boolean;
  isBeam?: boolean;
  isAoe?: boolean;
  branches: [TowerBranchDef, TowerBranchDef];
}

export const TOWER_DEFS: Record<TowerId, TowerDef> = {
  cardboard_fort: {
    id: 'cardboard_fort',
    name: 'Cardboard Box Fort',
    shortName: 'Box Fort',
    icon: '📦',
    color: '#d97706',
    accent: '#fef3c7',
    unlockRound: 1,
    cost: 30,
    baseDamage: 4,
    baseRange: 62,
    baseFireRate: 0.7,
    baseHp: 220,
    tags: ['hiss'],
    description: 'Tough decoy box that funnels & taunts critters. Bonks nearby noses!',
    pun: 'If I fits, I defends!',
    isBarricade: true,
    branches: [
      {
        id: 'A',
        name: 'Double-Walled Bunker',
        desc: '+90% HP & auto-heals slowly.',
        dmgMult: 1.0,
        rangeMult: 1.0,
        rateMult: 1.0,
        hpMult: 1.9,
        special: 'regen',
      },
      {
        id: 'B',
        name: 'Spring-Loaded Flap',
        desc: 'Stronger Hiss knockback baps!',
        dmgMult: 1.8,
        rangeMult: 1.3,
        rateMult: 1.35,
        hpMult: 1.25,
        special: 'knockback',
      },
    ],
  },
  scratching_post: {
    id: 'scratching_post',
    name: 'Scratching Post',
    shortName: 'Scratchy',
    icon: '🪵',
    color: '#b45309',
    accent: '#fde68a',
    unlockRound: 1,
    cost: 45,
    baseDamage: 14,
    baseRange: 88,
    baseFireRate: 1.35,
    baseHp: 130,
    tags: ['catnip'],
    description: 'Melee spinning claw-post that shreds close swarms & marks them.',
    pun: 'Free manicures for rats!',
    isMelee: true,
    branches: [
      {
        id: 'A',
        name: 'Turbo Shredder',
        desc: '+55% attack speed & +15% crit.',
        dmgMult: 1.15,
        rangeMult: 1.1,
        rateMult: 1.55,
        hpMult: 1.15,
        special: 'fast_crit',
      },
      {
        id: 'B',
        name: 'Catnip Sisal Rope',
        desc: 'Wider spin + heavy Catnip Mark.',
        dmgMult: 1.35,
        rangeMult: 1.3,
        rateMult: 1.05,
        hpMult: 1.25,
        bonusTag: 'catnip',
        special: 'wide_mark',
      },
    ],
  },
  yarn_dispenser: {
    id: 'yarn_dispenser',
    name: 'Yarn Dispenser',
    shortName: 'Yarn Ball',
    icon: '🧶',
    color: '#ec4899',
    accent: '#fbcfe8',
    unlockRound: 6,
    cost: 65,
    baseDamage: 13,
    baseRange: 175,
    baseFireRate: 1.1,
    baseHp: 95,
    tags: ['yarn'],
    description: 'Fires tangled pink yarn balls that slow & prime critters for combos.',
    pun: 'A grand-meow-ster trap!',
    branches: [
      {
        id: 'A',
        name: 'Sticky Web Spool',
        desc: 'Splash slow zone on every shot.',
        dmgMult: 1.15,
        rangeMult: 1.1,
        rateMult: 1.0,
        hpMult: 1.0,
        special: 'splash_slow',
      },
      {
        id: 'B',
        name: 'Twin Knit Blaster',
        desc: 'Fires 2 bouncing yarn bolts!',
        dmgMult: 1.0,
        rangeMult: 1.15,
        rateMult: 1.25,
        hpMult: 1.0,
        special: 'twin_bolt',
      },
    ],
  },
  catnip_diffuser: {
    id: 'catnip_diffuser',
    name: 'Catnip Diffuser',
    shortName: 'Diffuser',
    icon: '🌿',
    color: '#22c55e',
    accent: '#bbf7d0',
    unlockRound: 11,
    cost: 80,
    baseDamage: 7,
    baseRange: 155,
    baseFireRate: 0.9,
    baseHp: 100,
    tags: ['catnip', 'zoomies'],
    description: 'Buffs nearby kittens with Zoomies & puffs Catnip Mark on critters.',
    pun: 'Spa day for feline warriors.',
    isAura: true,
    branches: [
      {
        id: 'A',
        name: 'Zoomie Mist',
        desc: 'Stronger haste aura for kittens & towers.',
        dmgMult: 1.0,
        rangeMult: 1.3,
        rateMult: 1.2,
        hpMult: 1.1,
        bonusTag: 'zoomies',
        special: 'tower_haste',
      },
      {
        id: 'B',
        name: 'Spicy Mint Cloud',
        desc: 'Doubles DoT/mark potency on foes.',
        dmgMult: 2.2,
        rangeMult: 1.15,
        rateMult: 1.15,
        hpMult: 1.0,
        bonusTag: 'burn',
        special: 'spicy_aura',
      },
    ],
  },
  static_carpet: {
    id: 'static_carpet',
    name: 'Static Carpet',
    shortName: 'Zap Rug',
    icon: '⚡',
    color: '#eab308',
    accent: '#fef08a',
    unlockRound: 21,
    cost: 100,
    baseDamage: 24,
    baseRange: 185,
    baseFireRate: 0.95,
    baseHp: 110,
    tags: ['static'],
    description: 'Zaps with chain lightning — demolishes Shields (2.5x)!',
    pun: 'Socks on carpet = pure power.',
    branches: [
      {
        id: 'A',
        name: 'Tesla Shag Rug',
        desc: 'Chains to +3 extra targets!',
        dmgMult: 1.1,
        rangeMult: 1.15,
        rateMult: 1.0,
        hpMult: 1.0,
        special: 'extra_chain',
      },
      {
        id: 'B',
        name: 'Volt Capacitor',
        desc: 'Heavy shield-shattering thunderbolt.',
        dmgMult: 1.7,
        rangeMult: 1.25,
        rateMult: 0.85,
        hpMult: 1.1,
        special: 'heavy_zap',
      },
    ],
  },
  laser_pointer: {
    id: 'laser_pointer',
    name: 'Laser Pointer Turret',
    shortName: 'Red Dot',
    icon: '🔴',
    color: '#ef4444',
    accent: '#fecaca',
    unlockRound: 31,
    cost: 125,
    baseDamage: 32,
    baseRange: 265,
    baseFireRate: 1.3,
    baseHp: 90,
    tags: ['burn'],
    description: 'Long-range beam that melts heavy Armor & ignites critters.',
    pun: 'Finally weaponized the red dot!',
    isBeam: true,
    branches: [
      {
        id: 'A',
        name: 'Sunbeam Sniper',
        desc: '+35% range & huge armor ignore.',
        dmgMult: 1.55,
        rangeMult: 1.35,
        rateMult: 0.85,
        hpMult: 1.0,
        special: 'armor_melt',
      },
      {
        id: 'B',
        name: 'Disco Split-Beam',
        desc: 'Fires at 2 targets at once!',
        dmgMult: 0.95,
        rangeMult: 1.05,
        rateMult: 1.3,
        hpMult: 1.0,
        special: 'twin_beam',
      },
    ],
  },
  tuna_cannon: {
    id: 'tuna_cannon',
    name: 'Tuna Can Cannon',
    shortName: 'Tuna Can',
    icon: '🐟',
    color: '#3b82f6',
    accent: '#bfdbfe',
    unlockRound: 41,
    cost: 160,
    baseDamage: 56,
    baseRange: 250,
    baseFireRate: 0.58,
    baseHp: 130,
    tags: ['hiss', 'burn'],
    description: 'Heavy explosive tuna artillery! Big AoE knockback + armor shred.',
    pun: 'Smells fishy. Hits like a truck.',
    isAoe: true,
    branches: [
      {
        id: 'A',
        name: 'Fancy Feast Mortar',
        desc: 'Massive blast radius & burning brine.',
        dmgMult: 1.35,
        rangeMult: 1.15,
        rateMult: 1.0,
        hpMult: 1.0,
        bonusTag: 'burn',
        special: 'big_aoe',
      },
      {
        id: 'B',
        name: 'Can-Opener Gattler',
        desc: 'Faster shrapnel tuna volleys!',
        dmgMult: 1.1,
        rangeMult: 1.05,
        rateMult: 1.55,
        hpMult: 1.0,
        special: 'rapid_aoe',
      },
    ],
  },
};

export const TOWER_LIST: TowerId[] = [
  'cardboard_fort',
  'scratching_post',
  'yarn_dispenser',
  'catnip_diffuser',
  'static_carpet',
  'laser_pointer',
  'tuna_cannon',
];

export interface TowerFusionDef {
  id: string;
  name: string;
  pair: [TowerId, TowerId];
  color: string;
  icon: string;
  desc: string;
  dmgMult: number;
  rateMult: number;
  rangeMult: number;
  bonusTags: StatusTag[];
}

export const TOWER_FUSIONS: TowerFusionDef[] = [
  {
    id: 'thunder_yarn_coil',
    name: 'Thunder-Yarn Tesla',
    pair: ['yarn_dispenser', 'static_carpet'],
    color: '#fde047',
    icon: '🌩️',
    desc: 'Electrified yarn bolts auto-trigger Thunder-Yarn chain lightning!',
    dmgMult: 1.65,
    rateMult: 1.2,
    rangeMult: 1.2,
    bonusTags: ['yarn', 'static'],
  },
  {
    id: 'catnip_disco_inferno',
    name: 'Catnip Disco Inferno',
    pair: ['catnip_diffuser', 'laser_pointer'],
    color: '#fb923c',
    icon: '🪩',
    desc: 'Laser burns marked foes into Catnip Inferno explosions!',
    dmgMult: 1.75,
    rateMult: 1.2,
    rangeMult: 1.18,
    bonusTags: ['catnip', 'burn'],
  },
  {
    id: 'fortress_of_fluff',
    name: 'Fortress of Fluff',
    pair: ['cardboard_fort', 'scratching_post'],
    color: '#f59e0b',
    icon: '🏰',
    desc: 'Reinforced meow-fort that taunts & slams with spinning claws!',
    dmgMult: 1.7,
    rateMult: 1.25,
    rangeMult: 1.2,
    bonusTags: ['hiss', 'catnip'],
  },
  {
    id: 'fish_nado_launcher',
    name: 'Sticky Fish-Nado',
    pair: ['yarn_dispenser', 'tuna_cannon'],
    color: '#38bdf8',
    icon: '🌪️',
    desc: 'Explosive tuna cans wrapped in slow-web yarn trigger Bowling Slams!',
    dmgMult: 1.7,
    rateMult: 1.15,
    rangeMult: 1.18,
    bonusTags: ['yarn', 'hiss'],
  },
  {
    id: 'plasma_purr_beam',
    name: 'Plasma Purr-Beam',
    pair: ['static_carpet', 'laser_pointer'],
    color: '#f43f5e',
    icon: '☄️',
    desc: 'Melts armor AND shatters shields with Overload Purr-ge beams!',
    dmgMult: 1.8,
    rateMult: 1.2,
    rangeMult: 1.2,
    bonusTags: ['static', 'burn'],
  },
  {
    id: 'frenzy_dojo',
    name: 'Frenzy Claw Dojo',
    pair: ['scratching_post', 'catnip_diffuser'],
    color: '#4ade80',
    icon: '🥋',
    desc: 'Hyper-speed scratching dojo that bathes allies in Zoomies!',
    dmgMult: 1.65,
    rateMult: 1.35,
    rangeMult: 1.22,
    bonusTags: ['catnip', 'zoomies'],
  },
];

export function getTowerUpgradeCost(type: TowerId, currentLevel: number): number {
  const base = TOWER_DEFS[type].cost;
  const mults = [0, 1.0, 1.75, 2.8, 4.2]; // 1->2, 2->3, 3->4, 4->5
  return Math.round(base * (mults[currentLevel] ?? 4.5));
}

export function findFusionForPair(a: TowerId, b: TowerId): TowerFusionDef | null {
  for (const f of TOWER_FUSIONS) {
    if (
      (f.pair[0] === a && f.pair[1] === b) ||
      (f.pair[0] === b && f.pair[1] === a)
    ) {
      return f;
    }
  }
  return null;
}

export function getTowerComputedStats(tower: {
  type: TowerId;
  level: number;
  branch: 'A' | 'B' | null;
  fusionId: string | null;
}) {
  const def = TOWER_DEFS[tower.type];
  const lvlScale = 1 + (tower.level - 1) * 0.42;
  let dmg = def.baseDamage * lvlScale;
  let range = def.baseRange * (1 + (tower.level - 1) * 0.06);
  let rate = def.baseFireRate * (1 + (tower.level - 1) * 0.1);
  let maxHp = Math.round(def.baseHp * (1 + (tower.level - 1) * 0.35));
  const tags = new Set<StatusTag>(def.tags);

  if (tower.branch) {
    const b = def.branches[tower.branch === 'A' ? 0 : 1];
    dmg *= b.dmgMult;
    range *= b.rangeMult;
    rate *= b.rateMult;
    maxHp = Math.round(maxHp * b.hpMult);
    if (b.bonusTag) tags.add(b.bonusTag);
  }

  if (tower.fusionId) {
    const f = TOWER_FUSIONS.find((x) => x.id === tower.fusionId);
    if (f) {
      dmg *= f.dmgMult;
      rate *= f.rateMult;
      range *= f.rangeMult;
      for (const t of f.bonusTags) tags.add(t);
    }
  }

  return {
    damage: dmg,
    range,
    fireRate: rate,
    maxHp,
    tags: Array.from(tags),
  };
}
