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

export const ENEMY_DEFS: Record<string, EnemyDef> = {
  // ERA 1: Cardboard Box (R1-10)
  field_mouse: {
    id: 'field_mouse',
    name: 'Field Mouse',
    color: '#9ca3af',
    accent: '#fca5a5',
    radius: 13,
    baseHp: 28,
    speed: 60,
    armor: 0,
    shield: 0,
    damage: 7,
    range: 0,
    attackRate: 0.8,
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
    baseHp: 21,
    speed: 86,
    armor: 0,
    shield: 0,
    damage: 6,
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
    baseHp: 46,
    speed: 52,
    armor: 2,
    shield: 0,
    damage: 11,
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
    baseHp: 58,
    speed: 48,
    armor: 6,
    shield: 0,
    damage: 9,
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
    radius: 29,
    baseHp: 460,
    speed: 40,
    armor: 8,
    shield: 60,
    damage: 18,
    range: 0,
    attackRate: 0.75,
    gold: 65,
    xp: 75,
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
    baseHp: 940,
    speed: 38,
    armor: 10,
    shield: 120,
    damage: 24,
    range: 0,
    attackRate: 0.8,
    gold: 110,
    xp: 125,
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
    baseHp: 78,
    speed: 62,
    armor: 8,
    shield: 0,
    damage: 11,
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
    baseHp: 112,
    speed: 58,
    armor: 4,
    shield: 0,
    damage: 14,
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
    baseHp: 68,
    speed: 54,
    armor: 2,
    shield: 0,
    damage: 11,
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
    baseHp: 130,
    speed: 45,
    armor: 10,
    shield: 70,
    damage: 15,
    range: 0,
    attackRate: 0.8,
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
    baseHp: 1450,
    speed: 42,
    armor: 12,
    shield: 190,
    damage: 22,
    range: 190,
    attackRate: 0.7,
    gold: 120,
    xp: 135,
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
    baseHp: 2350,
    speed: 37,
    armor: 16,
    shield: 280,
    damage: 28,
    range: 0,
    attackRate: 0.8,
    gold: 175,
    xp: 180,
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
    baseHp: 175,
    speed: 68,
    armor: 8,
    shield: 0,
    damage: 18,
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
    baseHp: 118,
    speed: 96,
    armor: 2,
    shield: 55,
    damage: 15,
    range: 130,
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
    baseHp: 210,
    speed: 48,
    armor: 14,
    shield: 125,
    damage: 20,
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
    baseHp: 310,
    speed: 38,
    armor: 22,
    shield: 0,
    damage: 25,
    range: 0,
    attackRate: 0.7,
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
    baseHp: 2950,
    speed: 50,
    armor: 16,
    shield: 420,
    damage: 26,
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
    baseHp: 4300,
    speed: 44,
    armor: 22,
    shield: 560,
    damage: 32,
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
    baseHp: 260,
    speed: 56,
    armor: 10,
    shield: 40,
    damage: 18,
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
    baseHp: 430,
    speed: 42,
    armor: 28,
    shield: 80,
    damage: 26,
    range: 0,
    attackRate: 0.75,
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
    baseHp: 220,
    speed: 58,
    armor: 6,
    shield: 60,
    damage: 16,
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
    baseHp: 250,
    speed: 70,
    armor: 12,
    shield: 75,
    damage: 24,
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
    baseHp: 5600,
    speed: 44,
    armor: 24,
    shield: 650,
    damage: 28,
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
    baseHp: 7200,
    speed: 40,
    armor: 30,
    shield: 750,
    damage: 34,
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
    baseHp: 320,
    speed: 92,
    armor: 10,
    shield: 80,
    damage: 24,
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
    baseHp: 420,
    speed: 64,
    armor: 22,
    shield: 200,
    damage: 28,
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
    baseHp: 580,
    speed: 52,
    armor: 32,
    shield: 120,
    damage: 32,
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
    baseHp: 290,
    speed: 62,
    armor: 12,
    shield: 140,
    damage: 22,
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
    baseHp: 9400,
    speed: 44,
    armor: 34,
    shield: 950,
    damage: 36,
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
    baseHp: 13200,
    speed: 46,
    armor: 36,
    shield: 1350,
    damage: 40,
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
  // Strong escalation across Eras 1-5 to keep upgraded squads challenged
  const eraJump = Math.pow(1.62, era - 1);
  const hpMult = eraJump * (1 + (inEra - 1) * 0.25);
  const dmgMult = 1 + (era - 1) * 0.35 + (inEra - 1) * 0.1;
  const goldMult = 0.52 + (era - 1) * 0.05;
  return { hpMult, dmgMult, goldMult };
}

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

  const add = (defId: string, count: number, interval: number, startDelay: number) => {
    const n = Math.max(1, Math.round(count * mult));
    for (let i = 0; i < n; i++) {
      queue.push({
        defId,
        delay: startDelay + i * (interval / Math.sqrt(mult)),
        spawnIndex: i % spawnCount,
      });
    }
  };

  if (era === 1) {
    if (inEra === 1) {
      add('field_mouse', 8, 1.35, 0.4);
    } else if (inEra === 2) {
      add('field_mouse', 9, 1.15, 0.4);
      add('cheese_sprinter', 4, 1.35, 3.2);
    } else if (inEra === 3) {
      add('field_mouse', 9, 1.05, 0.4);
      add('cardboard_chewer', 4, 1.45, 2.2);
      add('cheese_sprinter', 5, 1.1, 5.2);
    } else if (inEra === 4) {
      add('field_mouse', 10, 0.95, 0.4);
      add('tincan_mouse', 4, 1.45, 2.4);
      add('cheese_sprinter', 6, 1.0, 4.8);
    } else if (inEra === 5) {
      add('field_mouse', 9, 1.0, 0.4);
      add('tincan_mouse', 5, 1.45, 2.5);
      queue.push({ defId: 'boss_tincan_squeaks', delay: 5.5, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    } else if (inEra === 6) {
      add('cheese_sprinter', 10, 0.85, 0.4);
      add('tincan_mouse', 6, 1.25, 2.0);
      add('cardboard_chewer', 5, 1.35, 5.5);
    } else if (inEra === 7) {
      add('field_mouse', 13, 0.75, 0.4);
      add('tincan_mouse', 7, 1.2, 1.8);
      add('cheese_sprinter', 7, 0.95, 6.2);
    } else if (inEra === 8) {
      add('cardboard_chewer', 8, 1.05, 0.4);
      add('tincan_mouse', 8, 1.15, 2.2);
      add('cheese_sprinter', 8, 0.85, 5.8);
    } else if (inEra === 9) {
      add('field_mouse', 14, 0.7, 0.4);
      add('tincan_mouse', 9, 1.05, 1.8);
      add('cardboard_chewer', 7, 1.1, 4.8);
    } else {
      add('tincan_mouse', 8, 1.2, 0.4);
      add('cheese_sprinter', 9, 0.95, 2.8);
      queue.push({ defId: 'boss_king_squeak', delay: 6.5, spawnIndex: 0, isBoss: true, bossKind: 'era' });
    }
  } else if (era === 2) {
    add('helmet_mouse', 8 + Math.floor(inEra * 0.9), 0.95, 0.4);
    add('sewer_rat', 6 + Math.floor(inEra * 0.75), 1.15, 2.0);
    if (inEra >= 2) add('acorn_sniper', 3 + Math.floor(inEra * 0.55), 1.55, 3.8);
    if (inEra >= 4) add('trashlid_rat', 3 + Math.floor((inEra - 3) * 0.7), 1.65, 5.2);
    if (inEra === 5) queue.push({ defId: 'boss_acorn_sgt', delay: 6.5, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_dumpster_baron', delay: 7.5, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  } else if (era === 3) {
    add('raccoon_bandito', 9 + Math.floor(inEra * 0.9), 0.9, 0.4);
    add('crow_bomber', 5 + Math.floor(inEra * 0.65), 1.25, 2.2);
    if (inEra >= 2) add('riot_rat', 4 + Math.floor(inEra * 0.6), 1.45, 4.0);
    if (inEra >= 4) add('cheese_golem', 3 + Math.floor((inEra - 3) * 0.55), 1.95, 5.6);
    if (inEra === 5) queue.push({ defId: 'boss_captain_caw', delay: 7.0, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_el_bandito', delay: 8.0, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  } else if (era === 4) {
    add('trenchcoat_rat', 7 + Math.floor(inEra * 0.75), 1.05, 0.4);
    add('skunk_bomber', 4 + Math.floor(inEra * 0.55), 1.4, 2.6);
    if (inEra >= 2) add('possum_panzer', 4 + Math.floor(inEra * 0.5), 1.75, 4.0);
    if (inEra >= 3) add('raccoon_sapper', 4 + Math.floor(inEra * 0.55), 1.35, 5.6);
    if (inEra === 5) queue.push({ defId: 'boss_stinkenstein', delay: 7.5, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_mega_possum', delay: 8.5, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  } else {
    add('coyote_scout', 9 + Math.floor(inEra * 0.85), 0.82, 0.4);
    add('commando_raccoon', 6 + Math.floor(inEra * 0.65), 1.15, 2.4);
    if (inEra >= 2) add('laser_rat', 4 + Math.floor(inEra * 0.55), 1.3, 3.8);
    if (inEra >= 3) add('burrow_badger', 3 + Math.floor((inEra - 2) * 0.6), 1.8, 5.5);
    if (inEra === 5) queue.push({ defId: 'boss_bulldozer_badger', delay: 8.0, spawnIndex: 0, isBoss: true, bossKind: 'mini' });
    if (inEra === 10) queue.push({ defId: 'boss_alpha_mecha', delay: 9.0, spawnIndex: 0, isBoss: true, bossKind: 'era' });
  }

  queue.sort((a, b) => a.delay - b.delay);
  return queue;
}
