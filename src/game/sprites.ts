// Crisp 16-bit SNES / Vampire Survivors style procedural pixel-art sprite baker
// Pre-renders pixel matrices onto offscreen canvases and caches them for silky 60fps mobile rendering.

import { FUR_PALETTES } from './constants';
import type { FurId, TowerId } from './types';

const cache = new Map<string, HTMLCanvasElement>();

function bake(key: string, grid: string[], palette: Record<string, string>, scale = 1): HTMLCanvasElement {
  const cached = cache.get(key);
  if (cached) return cached;
  const h = grid.length;
  const w = grid[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    for (let y = 0; y < h; y++) {
      const row = grid[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (!col) continue;
        ctx.fillStyle = col;
        ctx.fillRect(x * scale, y * scale, scale, scale);
      }
    }
  }
  cache.set(key, canvas);
  return canvas;
}

export interface KittenGearOptions {
  armorTier: 0 | 1 | 2 | 3; // driven by maxHp / maxShield
  shotTier: 0 | 1 | 2 | 3;  // driven by basicShotMods
  p1Color: string;
  p2Color: string;
  hasApex: boolean;
}

// 24x24 Crisp 16-bit SNES/Vampire-Survivors Kitten (2 walk frames + nap frame)
const KITTEN_24_F0 = [
  '........................',
  '........................',
  '...OOO............OOO...',
  '..OBBBO..........OBBBO..',
  '..OBPPBOOOOOOOOOOBPPBO..',
  '..OBPPBBBBSSSSBBBBPPBO..',
  '..OBBBBBSSBSSBSSBBBBBO..',
  '.OOBBBBBBBBBBBBBBBBBOO..',
  '.OBBBBBBBBBBBBBBBBBBBO..',
  '.OBBBBEEWBBBBBBEEWBBBO..',
  '.OBBBBEEKBBBBBBEEKBBBO..',
  'OOBBBRRBBBBNNBBBBRRBBOO.',
  '.OBBBBBBBBWBBWBBBBBBBO..',
  '..OOBBBBCCCCCCCCBBBBOO..',
  '...OOBBCCCYYYYCCCBBBOO..',
  '..OOBBBBBWWWWWWBBBBBOO..',
  '..OBBBBBWWWWWWWWBBBBBO..',
  '..OBBBBBWWWWWWWWBBBBBO..',
  '..OOBBBBWWWWWWWWBBBBOO..',
  '...OOBBBWOOOOOOWBBBOO...',
  '...OOWWBO..OO..OBWWOO...',
  '...OOOOO...OO...OOOOO...',
  '........................',
  '........................',
];

const KITTEN_24_F1 = [
  '........................',
  '........................',
  '...OOO............OOO...',
  '..OBBBO..........OBBBO..',
  '..OBPPBOOOOOOOOOOBPPBO..',
  '..OBPPBBBBSSSSBBBBPPBO..',
  '..OBBBBBSSBSSBSSBBBBBO..',
  '.OOBBBBBBBBBBBBBBBBBOO..',
  '.OBBBBBBBBBBBBBBBBBBBO..',
  '.OBBBBEEWBBBBBBEEWBBBO..',
  '.OBBBBEEKBBBBBBEEKBBBO..',
  'OOBBBRRBBBBNNBBBBRRBBOO.',
  '.OBBBBBBBBWBBWBBBBBBBO..',
  '..OOBBBBCCCCCCCCBBBBOO..',
  '...OOBBCCCYYYYCCCBBBOO..',
  '..OOBBBBBWWWWWWBBBBBOO..',
  '..OBBBBBWWWWWWWWBBBBBO..',
  '..OBBBBBWWWWWWWWBBBBBO..',
  '..OOBBBBWWWWWWWWBBBBOO..',
  '....OOBWWOOOOOOWWBOO....',
  '.....OOOOO....OOOOO.....',
  '........................',
  '........................',
  '........................',
];

const KITTEN_24_NAP = [
  '........................',
  '........................',
  '........................',
  '...OOO............OOO...',
  '..OBBBO..........OBBBO..',
  '..OBPPBOOOOOOOOOOBPPBO..',
  '..OBPPBBBBSSSSBBBBPPBO..',
  '.OOBBBBBBBBBBBBBBBBBOO..',
  '.OBBBBBBBBBBBBBBBBBBBO..',
  '.OBBBBOOOOBBBBOOOOBBBO..',
  '.OBBBBBBBBBBBBBBBBBBBO..',
  'OOBBBRRBBBBNNBBBBRRBBOO.',
  '.OBBBBBBBBWBBWBBBBBBBO..',
  '..OOBBBBCCCCCCCCBBBBOO..',
  '...OOBBCCCYYYYCCCBBBOO..',
  '..OOBBBBBWWWWWWBBBBBOO..',
  '..OBBBBBWWWWWWWWBBBBBO..',
  '..OBBBBBWWWWWWWWBBBBBO..',
  '...OOOOOOOOOOOOOOOOOO...',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................',
];

const DEFAULT_GEAR: KittenGearOptions = {
  armorTier: 0,
  shotTier: 0,
  p1Color: '#f472b6',
  p2Color: '#facc15',
  hasApex: false,
};

export function getKittenSprite(
  fur: FurId,
  frame: 0 | 1 | 'nap',
  collarColor: string,
  flash: boolean,
  gear?: Partial<KittenGearOptions>
): HTMLCanvasElement {
  const g: KittenGearOptions = {
    ...DEFAULT_GEAR,
    p1Color: collarColor,
    ...gear,
  };
  const key = `kit24_${fur}_${frame}_${collarColor}_${flash ? 1 : 0}_a${g.armorTier}_s${g.shotTier}_${g.p1Color}_${g.p2Color}_${g.hasApex ? 1 : 0}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const pal = FUR_PALETTES[fur] ?? FUR_PALETTES.tabby;
  const grid = frame === 'nap' ? KITTEN_24_NAP : frame === 0 ? KITTEN_24_F0 : KITTEN_24_F1;
  const canvas = document.createElement('canvas');
  const scale = 2; // 24x24 -> 48x48 crisp pixel art!
  canvas.width = 24 * scale;
  canvas.height = 24 * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = flash ? '#ffffff' : color;
    ctx.fillRect(x * scale, y * scale, w * scale, h * scale);
  };

  // Layer 0: Flowing Apex hero cape behind body
  if (g.hasApex) {
    const capeShift = frame === 1 ? 1 : 0;
    px(2, 13, 2, 7 + capeShift, '#9f1239');
    px(1, 16 + capeShift, 2, 4, '#e11d48');
    px(20, 13, 2, 7 - capeShift, '#9f1239');
    px(21, 16 - capeShift, 2, 4, '#e11d48');
    px(2, 19 + capeShift, 3, 1, '#facc15');
    px(19, 19 - capeShift, 3, 1, '#facc15');
  }

  // Layer 1: Cute bobbing tail behind body
  if (frame !== 'nap') {
    const ty = frame === 0 ? 15 : 14;
    px(19, ty, 3, 2, '#140f1f');
    px(20, ty - 2, 3, 3, '#140f1f');
    px(20, ty, 2, 1, pal.body);
    px(21, ty - 1, 1, 2, pal.stripe);
  }

  // Layer 2: Base 24x24 kitten matrix
  const colors: Record<string, string> = flash
    ? { O: '#fff', B: '#fff', S: '#fff', P: '#fff', E: '#fff', W: '#fff', K: '#fff', R: '#fff', N: '#fff', C: '#fff', Y: '#fff' }
    : {
        O: '#140f1f',
        B: pal.body,
        S: pal.stripe,
        P: pal.earInner,
        W: pal.belly,
        E: '#140f1f',
        K: '#f8fafc', // crisp eye twinkle glint!
        R: '#fb7185',
        N: pal.nose,
        C: g.p1Color,
        Y: g.p2Color,
      };
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = colors[ch];
      if (col) px(x, y, 1, 1, col);
    }
  }

  // Cute pixel whiskers
  if (!flash) {
    px(0, 10, 2, 1, '#f8fafc');
    px(0, 12, 2, 1, '#e2e8f0');
    px(22, 10, 2, 1, '#f8fafc');
    px(22, 12, 2, 1, '#e2e8f0');
  }

  // Layer 3: Elemental Power 2 Badge on right side of chest + Power 1 Bell
  px(11, 14, 2, 2, '#140f1f');
  px(11, 14, 1, 1, g.p2Color);
  if (g.armorTier >= 1) {
    // Cozy scarf tails fluttering at neck
    px(6, 13, 12, 2, '#140f1f');
    px(7, 13, 10, 1, g.p1Color);
    px(16, 14, 3, 2, '#140f1f');
    px(17, 14, 2, 2, g.p1Color);
    px(18, 16 + (frame === 1 ? 1 : 0), 2, 2, g.p1Color);
  }

  // Layer 4: Armor Pauldrons (Tier 2+) & Gold Chestplate Trim (Tier 3)
  if (g.armorTier >= 2) {
    px(1, 14, 3, 3, '#140f1f');
    px(2, 14, 2, 2, '#cbd5e1');
    px(2, 14, 1, 1, '#f8fafc');
    px(20, 14, 3, 3, '#140f1f');
    px(20, 14, 2, 2, '#cbd5e1');
    px(21, 14, 1, 1, '#f8fafc');
  }
  if (g.armorTier >= 3) {
    px(8, 15, 8, 4, '#140f1f');
    px(9, 16, 6, 2, '#94a3b8');
    px(9, 15, 6, 1, '#fde047');
    px(11, 16, 2, 2, '#38bdf8');
  }

  // Layer 5: Shot Mod Gear — Glowing Claw Gauntlets (Tier 1+), Retro Visor (Tier 2+), Plasma Sparks (Tier 3)
  if (g.shotTier >= 1 && frame !== 'nap') {
    const py = frame === 0 ? 20 : 19;
    px(3, py, 3, 2, '#38bdf8');
    px(4, py, 1, 1, '#ffffff');
    px(18, py, 3, 2, '#38bdf8');
    px(19, py, 1, 1, '#ffffff');
  }
  if (g.shotTier >= 2 && frame !== 'nap') {
    px(4, 8, 16, 2, '#140f1f');
    px(5, 8, 14, 1, '#22d3ee');
    px(6, 8, 4, 1, '#e0f2fe');
    px(14, 8, 3, 1, '#e0f2fe');
  }
  if (g.shotTier >= 3 && frame !== 'nap') {
    px(0, 6, 2, 2, '#facc15');
    px(22, 6, 2, 2, '#f472b6');
    px(1, 5, 1, 1, '#ffffff');
    px(22, 5, 1, 1, '#ffffff');
  }

  // Layer 6: Apex Golden Crown above ears
  if (g.hasApex) {
    px(7, 1, 10, 4, '#140f1f');
    px(8, 3, 8, 2, '#facc15');
    px(8, 2, 1, 1, '#fde047');
    px(11, 1, 2, 2, '#fde047');
    px(15, 2, 1, 1, '#fde047');
    px(11, 3, 2, 1, '#f43f5e');
  }

  cache.set(key, canvas);
  return canvas;
}

// 16x16 Mouse / Rat
const MOUSE_F0 = [
  '..OOO......OOO..',
  '.OBPBOOOOOOBPBO.',
  '.OBBBOOOOOOBBBO.',
  '..OBBBBBBBBBBO..',
  '..OBWEBBBBWEBO..',
  '.OBBKEBBBBKEBBO.',
  '.OBBBBBNNBBBBBO.',
  '.OBBBWWDDWWBBBO.',
  '..OBBDDDDDDBBO..',
  '...OBBBBBBBBO...',
  '..OOBBB..BBBOO..',
  '..OOPP....PPOO..',
  '...OO......OO...',
  '................',
  '................',
  '................',
];

const MOUSE_F1 = [
  '..OOO......OOO..',
  '.OBPBOOOOOOBPBO.',
  '.OBBBOOOOOOBBBO.',
  '..OBBBBBBBBBBO..',
  '..OBWEBBBBWEBO..',
  '.OBBKEBBBBKEBBO.',
  '.OBBBBBNNBBBBBO.',
  '.OBBBWWDDWWBBBO.',
  '..OBBDDDDDDBBO..',
  '...OBBBBBBBBO...',
  '...OOBB..BBOO...',
  '...OOPP..PPOO...',
  '....OO....OO....',
  '................',
  '................',
  '................',
];

// 16x16 Raccoon / Badger (mask/stripe)
const RACCOON_F0 = [
  '.OO..........OO.',
  'OBBO..OOOO..OBBO',
  'OBWBOOBBBBOOBWBO',
  '.OBBBBBBBBBBBBO.',
  '.OBMMMMMMMMMMBO.',
  'OBBMWEBBBBWEMMBO',
  'OBBMKEBBBBKEMMBO',
  'OBBBBBBNNBBBBBBO',
  '.OBBBWWWWWWBBBO.',
  '..OBBDDDDDDBBO..',
  '..OOBBDDDDbBOO..',
  '..OOBB....BBOO..',
  '..OOO......OOO..',
  '................',
  '................',
  '................',
];

// 16x16 Crow
const CROW_F0 = [
  '......OOOO......',
  '.....OBBBBO.....',
  '....OBBBBBBO....',
  '..OOBWEBBWEBBO..',
  'OOBBBKEBBKEBBBOO',
  'OBBBBBBYYBBBBBBO',
  '.OOBBYYYYYYBBOO.',
  '...OBBBBBBBBO...',
  '..OOBBBBBBBBOO..',
  '...OOY....YOO...',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

const CROW_F1 = [
  'OO....OOOO....OO',
  'OBO..OBBBBO..OBO',
  'OBBOOBBBBBBOOBBO',
  '.OBBBWEBBWEBBBO.',
  '..OBBKEBBKEBBO..',
  '..OBBBBYYBBBBO..',
  '...OBYYYYYYBO...',
  '...OBBBBBBBBO...',
  '....OOY..YOO....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
];

// 16x16 Mecha Boss
const MECHA_F0 = [
  '..OOOOOOOOOOOO..',
  '.OYYYYYYYYYYYYO.',
  '.OBBBBBBBBBBBBO.',
  'OOBSSSSSSSSSSBBO',
  'OBBBRRRRRRRRBBBO',
  'OBBBRYRRRRRYBBBO',
  'OBBBRRRRRRRRBBBO',
  'OBBSSSSSSSSSSBBO',
  'OOBBBBBBBBBBBBOO',
  '.OBGGBBYYBBGGBO.',
  '.OBBBBBBBBBBBBO.',
  '.OOBB.OOOO.BBOO.',
  '.OOBB.OOOO.BBOO.',
  '..OOO..OO..OOO..',
  '................',
  '................',
];

export function getEnemySprite(
  shape: string,
  color: string,
  accent: string,
  frame: 0 | 1,
  flash: boolean,
  isLaser: boolean
): HTMLCanvasElement {
  const key = `en_${shape}_${color}_${accent}_${frame}_${flash ? 1 : 0}_${isLaser ? 1 : 0}`;
  let grid = frame === 0 ? MOUSE_F0 : MOUSE_F1;
  if (shape === 'raccoon' || shape === 'badger' || shape === 'skunk') grid = RACCOON_F0;
  else if (shape === 'crow') grid = frame === 0 ? CROW_F0 : CROW_F1;
  else if (shape === 'mecha') grid = MECHA_F0;

  const palette: Record<string, string> = flash
    ? { O: '#fff', B: '#fff', P: '#fff', W: '#fff', E: '#fff', K: '#fff', N: '#fff', D: '#fff', M: '#fff', Y: '#fff', R: '#fff', S: '#fff', G: '#fff', b: '#fff' }
    : {
        O: '#140f1f',
        B: color,
        b: color,
        P: accent,
        D: '#3f3f46',
        W: '#f8fafc',
        E: isLaser ? '#ef4444' : '#ffffff',
        K: isLaser ? '#7f1d1d' : '#140f1f',
        N: shape === 'coyote' ? '#18181b' : '#fb7185',
        M: shape === 'badger' || shape === 'skunk' ? '#f8fafc' : '#18181b',
        Y: '#facc15',
        R: '#ef4444',
        S: '#64748b',
        G: '#38bdf8',
      };
  return bake(key, grid, palette, 2);
}

// 16x16 Crisp Pixel Towers
const TOWER_GRIDS: Record<TowerId, string[]> = {
  cardboard_fort: [
    '.OO........OO...',
    'OBBOOOOOOOOBBO..',
    'OBBBTTTTTTBBBO..',
    'OBBDDDDDDDDDDO..',
    'OBBTTBBBBTTBBO..',
    'OBBTTBBBBTTBBO..',
    'OBBTTTTTTTTBBO..',
    'OBBTTBBBBTTBBO..',
    'OBBTTBBBBTTBBO..',
    'OBBDDDDDDDDDDO..',
    '.OOOOOOOOOOOO...',
    '................',
  ],
  scratching_post: [
    '....OOOOOO......',
    '...OORRRROO.....',
    '...ORRWWWRRO....',
    '...OORRRROO.....',
    '....OTTTTO......',
    '..OOTTTTTTOO....',
    '.OOBBTTTTBBOO...',
    '....OTTTTO......',
    '..OOBTTTTBBOO...',
    '.OBBBBBBBBBBO...',
    '.OOOOOOOOOOOO...',
    '................',
  ],
  yarn_dispenser: [
    '...OOOOOOOO.....',
    '..OPPPPPPPPO....',
    '.OPWPPPPWPPPO...',
    '.OPPPWPPPWPPPO..',
    'OPPPPPWPPPPPPW..',
    'OPWPPPPPPPPWWPO.',
    'OPPPWPPPPWPPPO..',
    '.OPPPPPPPPPPO...',
    '..OBBBBBBBBO....',
    '.OBBBOOOOBBBO...',
    '.OOOOOOOOOOOO...',
    '................',
  ],
  catnip_diffuser: [
    '.....GGGG.......',
    '....G..GG.......',
    '.....OOOO.......',
    '....OWWWWO......',
    '....OCCCCO......',
    '...OCCCCCCOO....',
    '..OCGGGGGGCCO...',
    '.OCGWWWWWWGGCO..',
    '.OCGGGGGGGGGCO..',
    '..OCGGGGGGCCO...',
    '...OOOOOOOOO....',
    '................',
  ],
  static_carpet: [
    '..OO......OO....',
    '.OYYO....OYYO...',
    '..OO.OOOO.OO....',
    'OOBBBBBBBBBBBBOO',
    'OBBYYYYBYYYYBBBO',
    'OBBYYBYYYBYYBBBO',
    'OBBYYYBYYBYYBBBO',
    'OBBYYYYBYYYYBBBO',
    'OOBBBBBBBBBBBBOO',
    '.O..O....O..O...',
    '................',
    '................',
  ],
  laser_pointer: [
    '....OOOOOO......',
    '...OSSSSSSO.....',
    '..OSSRRRRSSO....',
    '..OSSRWWRSSO....',
    '..OSSRRRRSSO....',
    '...OSSSSSSO.....',
    '.....OOOO.......',
    '....OOBBOO......',
    '...OOBBBBOO.....',
    '..OOBO..OBOO....',
    '..OOO....OOO....',
    '................',
  ],
  tuna_cannon: [
    '..OOOOOOOOOO....',
    '.OSSSSSSSSSSOO..',
    'OOBBBBBBBBBBSSO.',
    'OOBBWWBWWBBBSSO.',
    'OOBWWWWWWBBBSSO.',
    'OOBBWWBWWBBBSSO.',
    'OOBBBBBBBBBBSSO.',
    '.OSSSSSSSSSSOO..',
    '..OBBOOOOBBO....',
    '..OOO....OOO....',
    '................',
    '................',
  ],
};

export function getTowerSprite(
  type: TowerId,
  fusionColor: string | null,
  level = 1,
  branch: 'A' | 'B' | null = null,
  isFusion = false
): HTMLCanvasElement {
  const key = `tw2_${type}_${fusionColor ?? 'base'}_L${level}_B${branch ?? 'n'}_F${isFusion ? 1 : 0}`;
  const cached = cache.get(key);
  if (cached) return cached;

  const grid = TOWER_GRIDS[type];
  const palette: Record<string, string> = {
    O: '#140f1f',
    B: fusionColor ?? (type === 'cardboard_fort' ? '#d97706' : type === 'static_carpet' ? '#7c2d12' : type === 'tuna_cannon' ? '#2563eb' : '#92400e'),
    T: type === 'scratching_post' ? '#d6a46c' : '#fde68a',
    D: '#78350f',
    R: '#ef4444',
    W: '#f8fafc',
    P: fusionColor ?? '#ec4899',
    G: '#22c55e',
    C: '#bbf7d0',
    Y: '#facc15',
    S: '#cbd5e1',
  };

  // Bake onto 20x16 canvas at scale 2.2 so extra evolution gear fits cleanly around the base sprite
  const scale = 2.5;
  const padX = 2;
  const padY = 3;
  const w = 16 + padX * 2;
  const h = 12 + padY * 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.imageSmoothingEnabled = false;

  const px = (x: number, y: number, pw: number, ph: number, col: string) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * scale), Math.round(y * scale), Math.round(pw * scale), Math.round(ph * scale));
  };

  // Lv 2+ fortified metallic baseplate & rivets
  if (level >= 2) {
    px(2, 13, 16, 3, '#140f1f');
    px(3, 14, 14, 1, level >= 4 ? '#facc15' : '#cbd5e1');
    px(3, 13, 1, 1, '#fef08a');
    px(16, 13, 1, 1, '#fef08a');
  }

  // Lv 4+ glowing energy side coils
  if (level >= 4) {
    const coilCol = isFusion ? (fusionColor ?? '#fde047') : branch === 'B' ? '#fb923c' : '#38bdf8';
    px(0, 7, 2, 5, '#140f1f');
    px(1, 8, 1, 3, coilCol);
    px(18, 7, 2, 5, '#140f1f');
    px(18, 8, 1, 3, coilCol);
  }

  // Draw base tower sprite centered
  for (let y = 0; y < grid.length; y++) {
    const row = grid[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.' || ch === ' ') continue;
      const col = palette[ch];
      if (col) px(x + padX, y + padY, 1, 1, col);
    }
  }

  // Lv 3+ Branch A (cool cyan/emerald fins & crest) vs Branch B (fiery gold/coral horns & flare)
  if (branch === 'A') {
    px(1, 4, 2, 3, '#140f1f');
    px(1, 5, 2, 1, '#22d3ee');
    px(17, 4, 2, 3, '#140f1f');
    px(17, 5, 2, 1, '#22d3ee');
    px(8, 1, 4, 2, '#06b6d4');
    px(9, 1, 2, 1, '#e0f2fe');
  } else if (branch === 'B') {
    px(2, 2, 2, 3, '#140f1f');
    px(2, 2, 1, 2, '#fb923c');
    px(16, 2, 2, 3, '#140f1f');
    px(17, 2, 1, 2, '#fb923c');
    px(8, 1, 4, 2, '#ef4444');
    px(9, 1, 2, 1, '#fde047');
  }

  // Lv 5 / Fusion golden crown ring!
  if (level >= 5 || isFusion) {
    const c = isFusion ? (fusionColor ?? '#fde047') : '#facc15';
    px(6, 0, 8, 2, '#140f1f');
    px(7, 0, 6, 1, c);
    px(7, -0.2, 1, 1, '#ffffff');
    px(12, -0.2, 1, 1, '#ffffff');
  }

  cache.set(key, canvas);
  return canvas;
}

export type SceneryId =
  | 'pine_tree'
  | 'oak_tree'
  | 'boulder'
  | 'campfire'
  | 'wildflower'
  | 'dumpster'
  | 'crate'
  | 'trashbag'
  | 'streetlamp'
  | 'retro_car_red'
  | 'retro_car_teal'
  | 'shopping_cart'
  | 'bookshelf'
  | 'window_moon'
  | 'floor_lamp'
  | 'radiator'
  | 'monstera'
  | 'apple_tree'
  | 'hedge'
  | 'flowerbed'
  | 'mailbox'
  | 'birdbath';

const SCENERY_GRIDS: Record<SceneryId, string[]> = {
  pine_tree: [
    '.......OO.......',
    '......OGGO......',
    '.....OGLLGO.....',
    '....OGGGGLGO....',
    '...OOGGDDGGOO...',
    '.....OGGGGO.....',
    '....OGGLLGGO....',
    '...OGGGGGGGOO...',
    '..OOGGDDDDGGOO..',
    '....OGGLLGGO....',
    '...OGGGGGGGGO...',
    '..OGGGDDDDGGGO..',
    '.OOGGDDDDDDGGOO.',
    '..OOOOOOOOOOOO..',
    '......OBBO......',
    '......OBBO......',
    '......OOOO......',
  ],
  oak_tree: [
    '....OOOOOOOO....',
    '..OOGGGLLGGGOO..',
    '.OGGGLLLLLLGGGO.',
    'OGGGLLGGGGLLGGGO',
    'OGGGGGGGGGGGGGGO',
    'OGGDDGGGGGGDDGGO',
    'OGDDDDGGGGDDDDGO',
    '.OODDDDGGDDDDOO.',
    '..OODDDDDDDDOO..',
    '...OOOOOOOOOO...',
    '.....OBBBBO.....',
    '.....OBSSBO.....',
    '.....OBBBBO.....',
    '....OOBBBBBO....',
    '....OOOOOOOO....',
  ],
  boulder: [
    '................',
    '.....OOOOOO.....',
    '...OOSSWWSSOO...',
    '..OSSWWWWWWSSO..',
    '.OSSWWWWSSSSSSO.',
    '.OSSSSSSGGSSSSO.',
    '.OSSSSSSDDDDDSO.',
    '.OODDDDDDDDDDOO.',
    '..OOOOOOOOOOOO..',
  ],
  campfire: [
    '.......YY.......',
    '......YOOY......',
    '.....YOYYOY.....',
    '....YRYYYYRY....',
    '....YRYRRYRY....',
    '.....RRRRRR.....',
    '..OOBBDDDDbBOO..',
    '.OBBDDDDDDDDBBO.',
    '.OO..OOBBOO..OO.',
  ],
  wildflower: [
    '................',
    '...RR......YY...',
    '..RYYR....YWWY..',
    '...RR..GG..YY...',
    '....G..GG..G....',
    '...GGGG..GGGG...',
    '....GG....GG....',
  ],
  dumpster: [
    '.OOOOOOOOOOOOOO.',
    'OSSSDDDDDDDDDSOO',
    'OSSSSSSSSSSSSSSO',
    'OGGGGGGGGGGGGGGO',
    'OGDDGGGGGGGGDDGO',
    'OGDDGGGGGGGGDDGO',
    'OGGGGGGGGGGGGGGO',
    'OGGGGGGGGGGGGGGO',
    'ODDDDDDDDDDDDDDO',
    '.OOSOOOOOOOOOOS.',
  ],
  crate: [
    '.OOOOOOOOOOOO.',
    'OBTTTTTTTTTTBO',
    'OTBTTTTTTTTBTO',
    'OTTBTTTTTTBTTO',
    'OTTTBTTTTBTTTO',
    'OTTTTBTTBTTTTO',
    'OTTTTTBBTTTTTO',
    'OTTTTBTTBTTTTO',
    'OTTTBTTTTBTTTO',
    'OTTBTTTTTTBTTO',
    'OTBTTTTTTTTBTO',
    'OBBBBBBBBBBBBO',
    '.OOOOOOOOOOOO.',
  ],
  trashbag: [
    '......OOOO......',
    '.....OSSSSO.....',
    '......OOOO......',
    '....OODDDDOO....',
    '...ODDSSDDDDO...',
    '..ODDSDDDDDDDO..',
    '..ODDDDDDDDDDO..',
    '..OODDDDDDDDOO..',
    '...OOOOOOOOOO...',
  ],
  streetlamp: [
    '.....OOOOOO.....',
    '....OYYYYYYO....',
    '...OYWWWWWWYO...',
    '...OYYYYYYYYO...',
    '....OOOOOOOO....',
    '.......SS.......',
    '.......SS.......',
    '.......SS.......',
    '.......SS.......',
    '.......SS.......',
    '.......SS.......',
    '.......SS.......',
    '......OSSO......',
    '.....OSSSSO.....',
    '.....OOOOOO.....',
  ],
  retro_car_red: [
    '....OOOOOOOOOO....',
    '...OBBBBBBBBBBO...',
    '..OBSSWWWWWWSSBO..',
    '.OBBSSWWWWWWSSBBO.',
    'OBBBBBBBBBBBBBBBBO',
    'OBRRBBBBBBBBBBYYBO',
    'OBBBBBBBBBBBBBBBBO',
    'OODDDDOOOOOODDDDOO',
    '.OSSSSO....OSSSSO.',
    '..OOOO......OOOO..',
  ],
  retro_car_teal: [
    '....OOOOOOOOOO....',
    '...OBBBBBBBBBBO...',
    '..OBSSWWWWWWSSBO..',
    '.OBBSSWWWWWWSSBBO.',
    'OBBBBBBBBBBBBBBBBO',
    'OBRRBBBBBBBBBBYYBO',
    'OBBBBBBBBBBBBBBBBO',
    'OODDDDOOOOOODDDDOO',
    '.OSSSSO....OSSSSO.',
    '..OOOO......OOOO..',
  ],
  shopping_cart: [
    'OO..............',
    '.O.OOOOOOOOOOOO.',
    '.OOSSSSSSSSSSSO.',
    '..O.S.S.S.S.S.O.',
    '..OSSSSSSSSSSSO.',
    '..O.S.S.S.S.S.O.',
    '..OOOOOOOOOOOOO.',
    '...O........O...',
    '..OSSO....OSSO..',
    '...OO......OO...',
  ],
  bookshelf: [
    '.OOOOOOOOOOOOOO.',
    'OBBBBBBBBBBBBBBO',
    'OBRRYYGGCCBBPPBO',
    'OBRRYYGGCCBBPPBO',
    'OBDDDDDDDDDDDDBO',
    'OBCCPPYYBBRRGGBO',
    'OBCCPPYYBBRRGGBO',
    'OBDDDDDDDDDDDDBO',
    'OBYYBBPPRRGGCCBO',
    'OBYYBBPPRRGGCCBO',
    'OBBBBBBBBBBBBBBO',
    '.OOOOOOOOOOOOOO.',
  ],
  window_moon: [
    'OOOOOOOOOOOOOOOO',
    'OCCCCCCCCCCCCCCo',
    'OCDDDDDDDDDDDDCo',
    'OCDDSSDDYYDDDDCo',
    'OCDDDDDDYYDDDDCo',
    'OCDDDDDDDDDDDDCo',
    'OCSSSSSSSSSSSSCo',
    'OCDDDDDDDDDDDDCo',
    'OCDDDDDDDDDDDDCo',
    'OOOOOOOOOOOOOOOO',
  ],
  floor_lamp: [
    '....OOOOOOOO....',
    '...OYYYYYYYYO...',
    '..OYYWWWWWWYYO..',
    '.OYYYYYYYYYYYYO.',
    '..OOOOOOOOOOOO..',
    '.......BB.......',
    '.......BB.......',
    '.......BB.......',
    '.......BB.......',
    '.......BB.......',
    '......OBBO......',
    '.....OBBBBO.....',
    '.....OOOOOO.....',
  ],
  radiator: [
    'OOOOOOOOOOOOOOOO',
    'OSWSSWSSWSSWSSWO',
    'OSWSSWSSWSSWSSWO',
    'OSWSSWSSWSSWSSWO',
    'OSWSSWSSWSSWSSWO',
    'OSWSSWSSWSSWSSWO',
    'OSWSSWSSWSSWSSWO',
    'OOOOOOOOOOOOOOOO',
    '..OO........OO..',
  ],
  monstera: [
    '....GG....GG....',
    '..GGLLGGGGLLGG..',
    '.GGLLGG..GGLLGG.',
    '.GGGG..GG..GGGG.',
    '...GG.GLLG.GG...',
    '.....OOTTOO.....',
    '....OTTTTTTO....',
    '....OTTTTTTO....',
    '.....OOTTOO.....',
    '.....OOOOOO.....',
  ],
  apple_tree: [
    '....OOOOOOOO....',
    '..OOGGGLLGGGOO..',
    '.OGGGRRLLLLGGGO.',
    'OGGGLLGGGGLLRRGO',
    'OGGGGGGRRGGGGGGO',
    'OGGDDGGGGGGDDGGO',
    'OGRRDDDGGGGDDDGO',
    '.OODDDDGGDDDDOO.',
    '..OODDDDDDDDOO..',
    '...OOOOOOOOOO...',
    '.....OBBBBO.....',
    '.....OBSSBO.....',
    '....OOBBBBBO....',
    '....OOOOOOOO....',
  ],
  hedge: [
    '..OOOOOOOOOOOO..',
    '.OGGLLGGGGLLGGO.',
    'OGGLLGGGGGGLLGGO',
    'OGGGGGGGGGGGGGGO',
    'ODGGGGGGGGGGGGDO',
    'ODDDDDDDDDDDDDDO',
    '.OOOOOOOOOOOOOO.',
  ],
  flowerbed: [
    '.OOTTTTTTTTTTOO.',
    'OTRRYYPPWWYYRRT0',
    'OTYYRRWWPPYYRRTO',
    'OTGGGGGGGGGGGGTO',
    '.OOTTTTTTTTTTOO.',
  ],
  mailbox: [
    '....OOOOOO......',
    '...OSSWWSSO.....',
    '..OSSSSSSSSO....',
    '..OSSSSSSSSO....',
    '..OSSSSSSSRRO...',
    '..OSSSSSSSSO....',
    '..OOOOOOOOOO....',
    '......BB........',
    '......BB........',
    '......BB........',
    '......BB........',
    '.....OOBO.......',
  ],
  birdbath: [
    '...OOOOOOOOOO...',
    '..OWWCCCCCCWWO..',
    '.OWWCCCCCCCCWWO.',
    '..OSSSSSSSSSSO..',
    '....OOSSSSOO....',
    '......SSSS......',
    '......SSSS......',
    '.....OSSSSO.....',
    '....OSSSSSSO....',
    '....OOOOOOOO....',
  ],
};

export function getScenerySprite(id: SceneryId): HTMLCanvasElement {
  const key = `sc_${id}`;
  const grid = SCENERY_GRIDS[id];
  const palette: Record<string, string> = {
    O: '#140f1f',
    o: '#cbd5e1',
    '0': '#140f1f',
    G: id === 'dumpster' ? '#15803d' : id === 'bookshelf' ? '#22c55e' : '#16a34a',
    L: '#4ade80',
    D:
      id === 'boulder' || id === 'dumpster' || id === 'trashbag' || id === 'retro_car_red' || id === 'retro_car_teal'
        ? '#334155'
        : id === 'window_moon'
        ? '#1e1b4b'
        : id === 'bookshelf' || id === 'campfire'
        ? '#451a03'
        : '#14532d',
    B:
      id === 'retro_car_red'
        ? '#dc2626'
        : id === 'retro_car_teal'
        ? '#0d9488'
        : id === 'bookshelf'
        ? '#92400e'
        : id === 'campfire'
        ? '#78350f'
        : '#78350f',
    b: '#78350f',
    T: id === 'crate' || id === 'flowerbed' ? '#d97706' : '#c2410c',
    S: id === 'oak_tree' || id === 'apple_tree' ? '#451a03' : '#94a3b8',
    W: '#f8fafc',
    Y: '#facc15',
    R: '#ef4444',
    P: '#f472b6',
    C: id === 'window_moon' ? '#64748b' : '#38bdf8',
  };
  return bake(key, grid, palette, 3);
}

