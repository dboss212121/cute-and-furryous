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

// Enemy debut rounds & shared Attack/Defend intel (used by New Foe Spotlight AND Bestiary!)
export const ENEMY_DEBUT_ROUND: Record<string, number> = {
  field_mouse: 1,
  cheese_sprinter: 2,
  cardboard_chewer: 3,
  tincan_mouse: 4,
  boss_tincan_squeaks: 5,
  boss_king_squeak: 10,
  helmet_mouse: 11,
  sewer_rat: 11,
  acorn_sniper: 12,
  trashlid_rat: 14,
  boss_acorn_sgt: 15,
  boss_dumpster_baron: 20,
  raccoon_bandito: 21,
  crow_bomber: 21,
  riot_rat: 22,
  cheese_golem: 24,
  boss_captain_caw: 25,
  boss_el_bandito: 30,
  trenchcoat_rat: 31,
  skunk_bomber: 31,
  possum_panzer: 32,
  raccoon_sapper: 33,
  boss_stinkenstein: 35,
  boss_mega_possum: 40,
  coyote_scout: 41,
  commando_raccoon: 41,
  laser_rat: 42,
  burrow_badger: 43,
  boss_bulldozer_badger: 45,
  boss_alpha_mecha: 50,
};

export function getNewEnemiesForRound(round: number): EnemyDef[] {
  return Object.entries(ENEMY_DEBUT_ROUND)
    .filter(([, r]) => r === round)
    .map(([id]) => ENEMY_DEFS[id])
    .filter((d): d is EnemyDef => Boolean(d));
}

export function getEnemyIntel(def: EnemyDef): { attackDesc: string; defendTip: string; traits: string[] } {
  const traits: string[] = [];
  if (def.isBoss) traits.push(def.bossKind === 'era' ? 'Era Boss' : 'Mini-Boss', 'Telegraphed Slam');
  if (def.armor >= 20) traits.push('Heavy Armor');
  else if (def.armor >= 10) traits.push('Armored');
  if (def.shield >= 200) traits.push('Energy Shield');
  if (def.speed >= 32) traits.push('Fast Runner');
  if (def.speed <= 19 && !def.isBoss) traits.push('Slow Tank');
  if (def.targetsTowers) traits.push('Targets Towers');
  if (def.range > 0) traits.push('Ranged');
  if (def.splitOnDeath) traits.push('Splits on Death');
  if (def.id === 'boss_mega_possum') traits.push('Feigns Death at 40%');

  const atkParts: string[] = [];
  if (def.isBoss) atkParts.push('Marches relentlessly and slams huge red telegraph circles.');
  if (def.id === 'boss_mega_possum') atkParts.push('Fakes fainting at 40% HP before raging!');
  if (def.targetsTowers) atkParts.push('Beelines straight for your towers and chews them down.');
  if (def.range > 0) atkParts.push(`Stops at ${def.range}px to fire ranged shots.`);
  if (def.splitOnDeath) atkParts.push('Unzips into two smaller critters when defeated.');
  if (def.speed >= 32 && !def.range) atkParts.push('Sprints quickly in packs toward the Home.');
  if (atkParts.length === 0) atkParts.push('Advances in groups to chew on the Home door.');

  const defParts: string[] = [];
  if (def.isBoss) defParts.push('Step out of red slam circles; Hiss interrupts!');
  if (def.shield >= 200) defParts.push('Shatter shields fast with Static ⚡ or Hiss 💨.');
  if (def.armor >= 20) defParts.push('Melt thick armor using Burn 🔥, Laser beams, or Armor Shred.');
  else if (def.armor >= 10) defParts.push('Burn 🔥 or Armor Shred cuts straight through.');
  if (def.speed >= 30) defParts.push('Slow fast packs with Yarn 🧶 traps.');
  if (def.targetsTowers) defParts.push('Intercept early before it breaks your Box Forts.');
  if (def.splitOnDeath) defParts.push('Save an AoE power to sweep up the mini-rats.');
  if (def.range > 0) defParts.push('Close the gap or dodge sideways around shots.');
  if (defParts.length === 0) defParts.push('Hold choke lanes with Scratchy & basic paw-shots.');

  return {
    attackDesc: atkParts.slice(0, 2).join(' '),
    defendTip: defParts.slice(0, 2).join(' '),
    traits,
  };
}

// Clump/burst-driven wave spawner (~40-48s of spawning -> ~50-65s tense rounds!)
// Mixes clumps of 4-6 at one door, bursts at another, and lone tanky bruisers!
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
  const doors = Math.max(1, spawnCount);
  const doorAt = (idx: number) => ((idx % doors) + doors) % doors;

  const clump = (
    defId: string,
    count: number,
    startSec: number,
    doorIdx: number,
    spacingSec = 0.55
  ) => {
    const n = Math.max(1, Math.round(count * mult));
    const d = doorAt(doorIdx);
    for (let i = 0; i < n; i++) {
      queue.push({
        defId,
        delay: startSec + i * spacingSec,
        spawnIndex: d,
      });
    }
  };

  const single = (defId: string, delay: number, doorIdx: number, isBoss = false, bossKind?: 'mini' | 'era') => {
    queue.push({ defId, delay, spawnIndex: doorAt(doorIdx), isBoss, bossKind });
  };

  if (era === 1) {
    if (inEra === 1) {
      clump('field_mouse', 4, 0.5, 0, 0.65);
      clump('field_mouse', 5, 10.5, 1, 0.6);
      clump('field_mouse', 6, 21.0, 0, 0.55);
      clump('field_mouse', 5, 31.5, 1, 0.5);
    } else if (inEra === 2) {
      clump('field_mouse', 5, 0.5, 0, 0.6);
      clump('cheese_sprinter', 4, 8.5, 1, 0.45);
      clump('field_mouse', 6, 16.5, 1, 0.55);
      clump('cheese_sprinter', 5, 25.5, 0, 0.4);
      clump('field_mouse', 6, 33.0, 0, 0.5);
    } else if (inEra === 3) {
      clump('field_mouse', 5, 0.5, 0, 0.55);
      single('cardboard_chewer', 6.5, 1);
      clump('field_mouse', 6, 11.0, 1, 0.5);
      clump('cheese_sprinter', 4, 19.5, 0, 0.42);
      clump('cardboard_chewer', 2, 26.0, 0, 1.4);
      clump('field_mouse', 7, 32.0, 1, 0.45);
      single('cardboard_chewer', 37.5, 0);
    } else if (inEra === 4) {
      clump('field_mouse', 6, 0.5, 0, 0.5);
      single('tincan_mouse', 7.0, 1);
      clump('cheese_sprinter', 5, 12.0, 2, 0.4);
      clump('tincan_mouse', 3, 19.0, 1, 1.1);
      clump('field_mouse', 7, 26.0, 0, 0.45);
      clump('tincan_mouse', 4, 33.5, 2, 0.95);
      clump('cheese_sprinter', 5, 38.0, 1, 0.4);
    } else if (inEra === 5) {
      clump('field_mouse', 5, 0.5, 0, 0.55);
      clump('tincan_mouse', 2, 8.0, 1, 1.3);
      clump('field_mouse', 5, 14.5, 2, 0.55);
      single('boss_tincan_squeaks', 21.0, 0, true, 'mini');
      clump('cheese_sprinter', 4, 28.5, 1, 0.45);
      clump('tincan_mouse', 3, 35.5, 2, 1.1);
    } else if (inEra === 6) {
      clump('cheese_sprinter', 6, 0.5, 0, 0.42);
      clump('cardboard_chewer', 4, 8.0, 1, 1.0);
      clump('tincan_mouse', 4, 16.5, 2, 0.95);
      clump('cheese_sprinter', 7, 24.5, 1, 0.38);
      clump('cardboard_chewer', 5, 32.5, 0, 0.9);
      clump('tincan_mouse', 4, 38.5, 2, 0.85);
    } else if (inEra === 7) {
      clump('field_mouse', 8, 0.5, 0, 0.42);
      clump('tincan_mouse', 4, 8.0, 1, 0.9);
      clump('cheese_sprinter', 6, 15.0, 2, 0.38);
      clump('field_mouse', 8, 22.0, 3, 0.42);
      clump('tincan_mouse', 5, 29.5, 0, 0.85);
      clump('cardboard_chewer', 4, 36.5, 1, 0.85);
    } else if (inEra === 8) {
      clump('cardboard_chewer', 5, 0.5, 0, 0.85);
      clump('cheese_sprinter', 7, 8.5, 1, 0.36);
      clump('tincan_mouse', 6, 16.0, 2, 0.8);
      clump('cardboard_chewer', 5, 24.0, 3, 0.85);
      clump('cheese_sprinter', 7, 31.5, 0, 0.35);
      clump('tincan_mouse', 6, 37.5, 2, 0.75);
    } else if (inEra === 9) {
      clump('field_mouse', 9, 0.5, 0, 0.38);
      clump('tincan_mouse', 6, 7.5, 1, 0.8);
      clump('cardboard_chewer', 6, 15.5, 2, 0.8);
      clump('cheese_sprinter', 8, 23.0, 3, 0.34);
      clump('tincan_mouse', 7, 30.0, 0, 0.75);
      clump('cardboard_chewer', 6, 37.0, 1, 0.75);
    } else {
      clump('tincan_mouse', 4, 0.5, 0, 0.9);
      clump('cheese_sprinter', 6, 8.0, 1, 0.4);
      clump('tincan_mouse', 4, 15.5, 2, 0.9);
      single('boss_king_squeak', 22.0, 0, true, 'era');
      clump('cheese_sprinter', 6, 29.0, 3, 0.4);
      clump('cardboard_chewer', 4, 36.0, 4, 0.95);
    }
  } else if (era === 2) {
    clump('helmet_mouse', 6 + Math.floor(inEra * 0.4), 0.5, 0, 0.5);
    clump('sewer_rat', 4 + Math.floor(inEra * 0.3), 8.0, 1, 0.65);
    clump('helmet_mouse', 7 + Math.floor(inEra * 0.4), 16.0, 2, 0.48);
    if (inEra >= 2) clump('acorn_sniper', 3 + Math.floor(inEra * 0.3), 23.0, 1, 0.9);
    clump('sewer_rat', 5 + Math.floor(inEra * 0.35), 29.5, 0, 0.6);
    if (inEra >= 4) clump('trashlid_rat', 3 + Math.floor((inEra - 2) * 0.4), 35.0, 3, 1.1);
    clump('helmet_mouse', 6 + Math.floor(inEra * 0.3), 40.0, 2, 0.45);
    if (inEra === 5) single('boss_acorn_sgt', 24.0, 0, true, 'mini');
    if (inEra === 10) single('boss_dumpster_baron', 25.0, 0, true, 'era');
  } else if (era === 3) {
    clump('raccoon_bandito', 6 + Math.floor(inEra * 0.4), 0.5, 0, 0.5);
    clump('crow_bomber', 5 + Math.floor(inEra * 0.3), 8.0, 1, 0.45);
    clump('raccoon_bandito', 7 + Math.floor(inEra * 0.4), 16.0, 2, 0.48);
    if (inEra >= 2) clump('riot_rat', 3 + Math.floor(inEra * 0.35), 23.0, 1, 0.95);
    clump('crow_bomber', 6 + Math.floor(inEra * 0.3), 30.0, 3, 0.42);
    if (inEra >= 4) clump('cheese_golem', 2 + Math.floor((inEra - 2) * 0.35), 35.5, 0, 1.5);
    clump('raccoon_bandito', 6 + Math.floor(inEra * 0.3), 40.5, 2, 0.46);
    if (inEra === 5) single('boss_captain_caw', 24.0, 0, true, 'mini');
    if (inEra === 10) single('boss_el_bandito', 26.0, 0, true, 'era');
  } else if (era === 4) {
    clump('trenchcoat_rat', 5 + Math.floor(inEra * 0.4), 0.5, 0, 0.65);
    clump('skunk_bomber', 4 + Math.floor(inEra * 0.3), 8.5, 1, 0.85);
    if (inEra >= 2) clump('possum_panzer', 3 + Math.floor(inEra * 0.3), 16.0, 2, 1.3);
    clump('trenchcoat_rat', 6 + Math.floor(inEra * 0.35), 24.0, 1, 0.6);
    if (inEra >= 3) clump('raccoon_sapper', 4 + Math.floor(inEra * 0.35), 31.5, 3, 0.65);
    clump('skunk_bomber', 4 + Math.floor(inEra * 0.3), 38.0, 0, 0.8);
    if (inEra === 5) single('boss_stinkenstein', 25.0, 0, true, 'mini');
    if (inEra === 10) single('boss_mega_possum', 27.0, 0, true, 'era');
  } else {
    clump('coyote_scout', 7 + Math.floor(inEra * 0.4), 0.5, 0, 0.42);
    clump('commando_raccoon', 5 + Math.floor(inEra * 0.35), 8.5, 1, 0.65);
    if (inEra >= 2) clump('laser_rat', 4 + Math.floor(inEra * 0.3), 16.5, 2, 0.85);
    clump('coyote_scout', 8 + Math.floor(inEra * 0.4), 24.0, 3, 0.4);
    if (inEra >= 3) clump('burrow_badger', 3 + Math.floor((inEra - 2) * 0.35), 31.5, 0, 1.25);
    clump('commando_raccoon', 6 + Math.floor(inEra * 0.35), 38.5, 2, 0.6);
    if (inEra === 5) single('boss_bulldozer_badger', 26.0, 0, true, 'mini');
    if (inEra === 10) single('boss_alpha_mecha', 28.0, 0, true, 'era');
  }

  queue.sort((a, b) => a.delay - b.delay);
  return queue;
}
