import type { EraId, WaveSpawnEntry } from './types';

export interface EnemyDef {
  id: string;
  name: string;
  color: string;
  accent: string;
  radius: number;
  baseHp: number;
  speed: number;
  armor: number; // mitigation value
  shield: number;
  damage: number;
  range: number; // 0 = melee
  attackRate: number;
  gold: number;
  xp: number;
  shape: 'mouse' | 'rat' | 'squirrel' | 'raccoon' | 'crow' | 'possum' | 'skunk' | 'coyote' | 'badger' | 'mecha';
  hat?: 'none' | 'tincan' | 'helmet' | 'mask' | 'trashlid' | 'goggles' | 'laser' | 'crown';
  splitOnDeath?: boolean;
  targetsTowers?: boolean;
  isBoss?: boolean;
  bossKind?: 'mini' | 'era';
}

// Rebalanced: slower, chunkier, SNES/Vampire-Survivors march pacing (~45-65s rounds)
export const ENEMY_DEFS: Record<string, EnemyDef> = {
  // ERA 1: Cardboard Box (R1-10)
  field_mouse: {
    id: 'field_mouse',
    name: 'Field Mouse',
    color: '#9ca3af',
    accent: '#fca5a5',
    radius: 13,
    baseHp: 90,
    speed: 25,
    armor: 2,
    shield: 0,
    damage: 9,
    range: 0,
    attackRate: 0.85,
    gold: 5,
    xp: 6,
    shape: 'mouse',
    hat: 'none',
  },
  cheese_sprinter: {
    id: 'cheese_sprinter',
    name: 'Cheese Sprinter',
    color: '#fde047',
    accent: '#f59e0b',
    radius: 12,
    baseHp: 68,
    speed: 36,
    armor: 0,
    shield: 0,
    damage: 8,
    range: 0,
    attackRate: 1.0,
    gold: 6,
    xp: 7,
    shape: 'mouse',
    hat: 'none',
  },
  cardboard_chewer: {
    id: 'cardboard_chewer',
    name: 'Box Chewer',
    color: '#b45309',
    accent: '#fcd34d',
    radius: 15,
    baseHp: 160,
    speed: 21,
    armor: 6,
    shield: 0,
    damage: 13,
    range: 0,
    attackRate: 0.9,
    gold: 7,
    xp: 9,
    shape: 'mouse',
    targetsTowers: true,
    hat: 'none',
  },
  tincan_mouse: {
    id: 'tincan_mouse',
    name: 'Tin-Can Mouse',
    color: '#6b7280',
    accent: '#e5e7eb',
    radius: 15,
    baseHp: 209,
    speed: 19,
    armor: 12,
    shield: 0,
    damage: 12,
    range: 0,
    attackRate: 0.8,
    gold: 9,
    xp: 11,
    shape: 'mouse',
    hat: 'tincan',
  },
  boss_tincan_squeaks: {
    id: 'boss_tincan_squeaks',
    name: 'Sir Tin-Can Squeaks',
    color: '#94a3b8',
    accent: '#fbbf24',
    radius: 30,
    baseHp: 2035,
    speed: 16,
    armor: 16,
    shield: 260,
    damage: 22,
    range: 0,
    attackRate: 0.8,
    gold: 70,
    xp: 85,
    shape: 'mouse',
    hat: 'tincan',
    isBoss: true,
    bossKind: 'mini',
  },
  boss_king_squeak: {
    id: 'boss_king_squeak',
    name: 'King Squeak the Crumblord',
    color: '#fbbf24',
    accent: '#ef4444',
    radius: 34,
    baseHp: 4290,
    speed: 15,
    armor: 20,
    shield: 480,
    damage: 28,
    range: 0,
    attackRate: 0.85,
    gold: 115,
    xp: 135,
    shape: 'rat',
    hat: 'crown',
    isBoss: true,
    bossKind: 'era',
  },

  // ERA 2: Tarp Tent (R11-20)
  helmet_mouse: {
    id: 'helmet_mouse',
    name: 'Bottlecap Mouse',
    color: '#9ca3af',
    accent: '#ef4444',
    radius: 14,
    baseHp: 237,
    speed: 26,
    armor: 14,
    shield: 0,
    damage: 14,
    range: 0,
    attackRate: 0.9,
    gold: 8,
    xp: 10,
    shape: 'mouse',
    hat: 'helmet',
  },
  sewer_rat: {
    id: 'sewer_rat',
    name: 'Sewer Rat',
    color: '#57534e',
    accent: '#fda4af',
    radius: 16,
    baseHp: 341,
    speed: 24,
    armor: 9,
    shield: 0,
    damage: 17,
    range: 0,
    attackRate: 0.95,
    gold: 10,
    xp: 12,
    shape: 'rat',
    hat: 'none',
  },
  acorn_sniper: {
    id: 'acorn_sniper',
    name: 'Acorn Sniper',
    color: '#c2410c',
    accent: '#fed7aa',
    radius: 15,
    baseHp: 215,
    speed: 22,
    armor: 6,
    shield: 0,
    damage: 13,
    range: 195,
    attackRate: 0.55,
    gold: 11,
    xp: 13,
    shape: 'squirrel',
    hat: 'goggles',
  },
  trashlid_rat: {
    id: 'trashlid_rat',
    name: 'Trash-Lid Rat',
    color: '#52525b',
    accent: '#38bdf8',
    radius: 18,
    baseHp: 429,
    speed: 18,
    armor: 16,
    shield: 210,
    damage: 18,
    range: 0,
    attackRate: 0.85,
    gold: 13,
    xp: 15,
    shape: 'rat',
    hat: 'trashlid',
  },
  boss_acorn_sgt: {
    id: 'boss_acorn_sgt',
    name: 'Sgt. Acorn Von Nut',
    color: '#9a3412',
    accent: '#fde047',
    radius: 30,
    baseHp: 4840,
    speed: 17,
    armor: 20,
    shield: 580,
    damage: 26,
    range: 190,
    attackRate: 0.72,
    gold: 120,
    xp: 140,
    shape: 'squirrel',
    hat: 'helmet',
    isBoss: true,
    bossKind: 'mini',
  },
  boss_dumpster_baron: {
    id: 'boss_dumpster_baron',
    name: 'The Dumpster Baron',
    color: '#3f6212',
    accent: '#facc15',
    radius: 36,
    baseHp: 8140,
    speed: 15,
    armor: 24,
    shield: 860,
    damage: 32,
    range: 0,
    attackRate: 0.82,
    gold: 175,
    xp: 185,
    shape: 'rat',
    hat: 'crown',
    isBoss: true,
    bossKind: 'era',
  },

  // ERA 3: Camper Van (R21-30)
  raccoon_bandito: {
    id: 'raccoon_bandito',
    name: 'Raccoon Bandito',
    color: '#475569',
    accent: '#f8fafc',
    radius: 17,
    baseHp: 539,
    speed: 28,
    armor: 14,
    shield: 0,
    damage: 21,
    range: 0,
    attackRate: 1.0,
    gold: 12,
    xp: 14,
    shape: 'raccoon',
    hat: 'mask',
  },
  crow_bomber: {
    id: 'crow_bomber',
    name: 'Crow Dive-Bomber',
    color: '#1e293b',
    accent: '#a78bfa',
    radius: 14,
    baseHp: 363,
    speed: 39,
    armor: 6,
    shield: 165,
    damage: 17,
    range: 135,
    attackRate: 0.75,
    gold: 13,
    xp: 15,
    shape: 'crow',
    hat: 'goggles',
  },
  riot_rat: {
    id: 'riot_rat',
    name: 'Riot-Lid Rat',
    color: '#334155',
    accent: '#60a5fa',
    radius: 19,
    baseHp: 682,
    speed: 20,
    armor: 22,
    shield: 360,
    damage: 23,
    range: 0,
    attackRate: 0.8,
    gold: 15,
    xp: 17,
    shape: 'rat',
    hat: 'trashlid',
  },
  cheese_golem: {
    id: 'cheese_golem',
    name: 'Armored Cheese-Golem',
    color: '#facc15',
    accent: '#b45309',
    radius: 22,
    baseHp: 1034,
    speed: 15,
    armor: 32,
    shield: 0,
    damage: 28,
    range: 0,
    attackRate: 0.72,
    gold: 18,
    xp: 20,
    shape: 'mouse',
    hat: 'helmet',
  },
  boss_captain_caw: {
    id: 'boss_captain_caw',
    name: 'Captain Caw-Caw',
    color: '#0f172a',
    accent: '#38bdf8',
    radius: 31,
    baseHp: 10120,
    speed: 20,
    armor: 24,
    shield: 1200,
    damage: 30,
    range: 175,
    attackRate: 0.85,
    gold: 185,
    xp: 195,
    shape: 'crow',
    hat: 'goggles',
    isBoss: true,
    bossKind: 'mini',
  },
  boss_el_bandito: {
    id: 'boss_el_bandito',
    name: 'El Bandito Trashpanda',
    color: '#334155',
    accent: '#fb7185',
    radius: 37,
    baseHp: 15180,
    speed: 18,
    armor: 32,
    shield: 1650,
    damage: 36,
    range: 0,
    attackRate: 0.85,
    gold: 250,
    xp: 250,
    shape: 'raccoon',
    hat: 'crown',
    isBoss: true,
    bossKind: 'era',
  },

  // ERA 4: Basement Studio (R31-40)
  trenchcoat_rat: {
    id: 'trenchcoat_rat',
    name: 'Trenchcoat Rat',
    color: '#78716c',
    accent: '#fde68a',
    radius: 20,
    baseHp: 814,
    speed: 23,
    armor: 16,
    shield: 120,
    damage: 21,
    range: 0,
    attackRate: 0.9,
    gold: 16,
    xp: 18,
    shape: 'rat',
    hat: 'goggles',
    splitOnDeath: true,
  },
  possum_panzer: {
    id: 'possum_panzer',
    name: 'Possum Panzer',
    color: '#a8a29e',
    accent: '#f43f5e',
    radius: 23,
    baseHp: 1375,
    speed: 17,
    armor: 38,
    shield: 240,
    damage: 29,
    range: 0,
    attackRate: 0.78,
    gold: 20,
    xp: 22,
    shape: 'possum',
    hat: 'helmet',
  },
  skunk_bomber: {
    id: 'skunk_bomber',
    name: 'Skunk Gas-Bomber',
    color: '#18181b',
    accent: '#a3e635',
    radius: 17,
    baseHp: 682,
    speed: 24,
    armor: 12,
    shield: 180,
    damage: 19,
    range: 210,
    attackRate: 0.55,
    gold: 17,
    xp: 20,
    shape: 'skunk',
    hat: 'goggles',
  },
  raccoon_sapper: {
    id: 'raccoon_sapper',
    name: 'Raccoon Sapper',
    color: '#475569',
    accent: '#fb923c',
    radius: 17,
    baseHp: 781,
    speed: 29,
    armor: 18,
    shield: 220,
    damage: 26,
    range: 0,
    attackRate: 1.0,
    gold: 18,
    xp: 20,
    shape: 'raccoon',
    hat: 'mask',
    targetsTowers: true,
  },
  boss_stinkenstein: {
    id: 'boss_stinkenstein',
    name: 'Doctor Stink-enstein',
    color: '#18181b',
    accent: '#84cc16',
    radius: 33,
    baseHp: 18480,
    speed: 18,
    armor: 32,
    shield: 1900,
    damage: 32,
    range: 210,
    attackRate: 0.75,
    gold: 260,
    xp: 270,
    shape: 'skunk',
    hat: 'goggles',
    isBoss: true,
    bossKind: 'mini',
  },
  boss_mega_possum: {
    id: 'boss_mega_possum',
    name: 'Mega-Possum Rex',
    color: '#78716c',
    accent: '#fb7185',
    radius: 39,
    baseHp: 24750,
    speed: 16,
    armor: 40,
    shield: 2300,
    damage: 38,
    range: 0,
    attackRate: 0.85,
    gold: 330,
    xp: 330,
    shape: 'possum',
    hat: 'crown',
    isBoss: true,
    bossKind: 'era',
  },

  // ERA 5: Fixer-Upper Cottage (R41-50)
  coyote_scout: {
    id: 'coyote_scout',
    name: 'Coyote Scout',
    color: '#a16207',
    accent: '#fef3c7',
    radius: 19,
    baseHp: 1034,
    speed: 36,
    armor: 16,
    shield: 240,
    damage: 27,
    range: 0,
    attackRate: 1.05,
    gold: 20,
    xp: 22,
    shape: 'coyote',
    hat: 'none',
  },
  commando_raccoon: {
    id: 'commando_raccoon',
    name: 'Raccoon Commando',
    color: '#1f2937',
    accent: '#34d399',
    radius: 19,
    baseHp: 1342,
    speed: 26,
    armor: 30,
    shield: 520,
    damage: 31,
    range: 0,
    attackRate: 0.95,
    gold: 22,
    xp: 25,
    shape: 'raccoon',
    hat: 'helmet',
  },
  burrow_badger: {
    id: 'burrow_badger',
    name: 'Bulldozer Badger',
    color: '#44403c',
    accent: '#f59e0b',
    radius: 23,
    baseHp: 1815,
    speed: 21,
    armor: 42,
    shield: 360,
    damage: 35,
    range: 0,
    attackRate: 0.85,
    gold: 25,
    xp: 28,
    shape: 'badger',
    hat: 'tincan',
    targetsTowers: true,
  },
  laser_rat: {
    id: 'laser_rat',
    name: 'Laser-Sighted Rat',
    color: '#64748b',
    accent: '#ef4444',
    radius: 16,
    baseHp: 902,
    speed: 25,
    armor: 18,
    shield: 380,
    damage: 24,
    range: 240,
    attackRate: 0.65,
    gold: 23,
    xp: 26,
    shape: 'rat',
    hat: 'laser',
  },
  boss_bulldozer_badger: {
    id: 'boss_bulldozer_badger',
    name: 'Foreman Badger-Dozer',
    color: '#292524',
    accent: '#fbbf24',
    radius: 36,
    baseHp: 30800,
    speed: 18,
    armor: 44,
    shield: 2800,
    damage: 40,
    range: 0,
    attackRate: 0.85,
    gold: 340,
    xp: 350,
    shape: 'badger',
    hat: 'helmet',
    isBoss: true,
    bossKind: 'mini',
  },
  boss_alpha_mecha: {
    id: 'boss_alpha_mecha',
    name: 'Alpha Howler & Mecha-Mousetrap',
    color: '#b91c1c',
    accent: '#fde047',
    radius: 42,
    baseHp: 44000,
    speed: 18,
    armor: 48,
    shield: 3800,
    damage: 44,
    range: 215,
    attackRate: 0.9,
    gold: 500,
    xp: 500,
    shape: 'mecha',
    hat: 'crown',
    isBoss: true,
    bossKind: 'era',
  },
};

export function getRoundScaleFactor(round: number): { hpMult: number; dmgMult: number; goldMult: number } {
  const era = Math.ceil(round / 10);
  const inEra = ((round - 1) % 10) + 1;
  // Balanced for ~45-65s sustained waves with slower, tougher critters
  const eraJump = Math.pow(1.48, era - 1);
  const hpMult = eraJump * (1 + (inEra - 1) * 0.24);
  const dmgMult = 1 + (era - 1) * 0.3 + (inEra - 1) * 0.08;
  const goldMult = 0.28 + (era - 1) * 0.03;
  return { hpMult, dmgMult, goldMult };
}

// Rhythmic 3-phase wave spawner (~36-46s of spawning -> ~45-65s total battle time!)
export function buildWaveQueue(
  round: number,
  era: EraId,
  spawnCount: number,
  playerCount: number,
  countScalePerPlayer: number
): WaveSpawnEntry[] {
  const queue: WaveSpawnEntry[] = [];
  const inEra = ((round - 1) % 10) + 1;
  const mult = 1 + (playerCount - 1) * countScalePerPlayer;

  const spread = (defId: string, count: number, startSec: number, endSec: number) => {
    const n = Math.max(1, Math.round(count * mult));
    const span = Math.max(0.5, endSec - startSec);
    for (let i = 0; i < n; i++) {
      const frac = n === 1 ? 0 : i / (n - 1);
      queue.push({
        defId,
        delay: startSec + frac * span,
        spawnIndex: i % spawnCount,
      });
    }
  };

  if (era === 1) {
    if (inEra === 1) {
      spread('field_mouse', 14, 0.4, 34);
    } else if (inEra === 2) {
      spread('field_mouse', 16, 0.4, 38);
      spread('cheese_sprinter', 6, 10, 39);
    } else if (inEra === 3) {
      spread('field_mouse', 16, 0.4, 39);
      spread('cardboard_chewer', 7, 6, 38);
      spread('cheese_sprinter', 8, 16, 41);
    } else if (inEra === 4) {
      spread('field_mouse', 18, 0.4, 40);
      spread('tincan_mouse', 8, 8, 41);
      spread('cheese_sprinter', 9, 15, 42);
    } else if (inEra === 5) {
      spread('field_mouse', 16, 0.4, 40);
      spread('tincan_mouse', 8, 10, 42);
      queue.push({ defId: 'boss_tincan_squeaks', delay: 20, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    } else if (inEra === 6) {
      spread('cheese_sprinter', 16, 0.4, 41);
      spread('tincan_mouse', 10, 6, 42);
      spread('cardboard_chewer', 9, 14, 42);
    } else if (inEra === 7) {
      spread('field_mouse', 22, 0.4, 42);
      spread('tincan_mouse', 12, 8, 42);
      spread('cheese_sprinter', 10, 16, 43);
    } else if (inEra === 8) {
      spread('cardboard_chewer', 13, 0.4, 41);
      spread('tincan_mouse', 13, 6, 42);
      spread('cheese_sprinter', 12, 16, 43);
    } else if (inEra === 9) {
      spread('field_mouse', 24, 0.4, 42);
      spread('tincan_mouse', 14, 6, 43);
      spread('cardboard_chewer', 12, 14, 43);
    } else {
      spread('tincan_mouse', 14, 0.4, 42);
      spread('cheese_sprinter', 14, 8, 43);
      queue.push({ defId: 'boss_king_squeak', delay: 24, spawnIndex: 0, isBoss: true, bossKind: 'era' });
    }
  } else if (era === 2) {
    spread('helmet_mouse', 15 + inEra, 0.4, 42);
    spread('sewer_rat', 10 + Math.floor(inEra * 0.9), 6, 43);
    if (inEra >= 2) spread('acorn_sniper', 5 + Math.floor(inEra * 0.6), 12, 43);
    if (inEra >= 4) spread('trashlid_rat', 4 + Math.floor((inEra - 2) * 0.8), 16, 44);
    if (inEra === 5) queue.push({ defId: 'boss_acorn_sgt', delay: 24, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_dumpster_baron', delay: 26, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  } else if (era === 3) {
    spread('raccoon_bandito', 16 + inEra, 0.4, 43);
    spread('crow_bomber', 9 + Math.floor(inEra * 0.7), 6, 44);
    if (inEra >= 2) spread('riot_rat', 6 + Math.floor(inEra * 0.7), 12, 44);
    if (inEra >= 4) spread('cheese_golem', 4 + Math.floor((inEra - 2) * 0.6), 18, 44);
    if (inEra === 5) queue.push({ defId: 'boss_captain_caw', delay: 25, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_el_bandito', delay: 28, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  } else if (era === 4) {
    spread('trenchcoat_rat', 13 + inEra, 0.4, 44);
    spread('skunk_bomber', 7 + Math.floor(inEra * 0.65), 7, 44);
    if (inEra >= 2) spread('possum_panzer', 5 + Math.floor(inEra * 0.6), 14, 45);
    if (inEra >= 3) spread('raccoon_sapper', 6 + Math.floor(inEra * 0.65), 18, 45);
    if (inEra === 5) queue.push({ defId: 'boss_stinkenstein', delay: 26, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_mega_possum', delay: 28, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  } else {
    spread('coyote_scout', 16 + inEra, 0.4, 44);
    spread('commando_raccoon', 10 + Math.floor(inEra * 0.8), 7, 45);
    if (inEra >= 2) spread('laser_rat', 6 + Math.floor(inEra * 0.65), 14, 45);
    if (inEra >= 3) spread('burrow_badger', 4 + Math.floor((inEra - 2) * 0.7), 20, 45);
    if (inEra === 5) queue.push({ defId: 'boss_bulldozer_badger', delay: 27, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_alpha_mecha', delay: 29, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  }

  queue.sort((a, b) => a.delay - b.delay);
  return queue;
}
