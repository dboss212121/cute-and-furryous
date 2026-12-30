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

// 16x16 Cute 16-bit Kitten (2 walk frames + sleepy nap frame)
const KITTEN_F0 = [
  '..OO........OO..',
  '.OBBO......OBBO.',
  '.OBPBOOOOOOBPBO.',
  '.OBBSSSSSSSSBBO.',
  '.OBBSBBBBBSBBBO.',
  'OOBBBBBBBBBBBBOO',
  'OBBBEWBBBBWEBBBO',
  'OBBBEKBBBBKEBBBO',
  'OBBRBBBNBBBRBBBO',
  '.OBBCCLLLLCCBBO.',
  '..OOBBYYYYBBOO..',
  '.OOBBWWWWWWBBOO.',
  '.OBBBWWWWWWBBBO.',
  '.OOWBOOBBOOBWOO.',
  '..OOO..OO..OOO..',
  '................',
];

const KITTEN_F1 = [
  '..OO........OO..',
  '.OBBO......OBBO.',
  '.OBPBOOOOOOBPBO.',
  '.OBBSSSSSSSSBBO.',
  '.OBBSBBBBBSBBBO.',
  'OOBBBBBBBBBBBBOO',
  'OBBBEWBBBBWEBBBO',
  'OBBBEKBBBBKEBBBO',
  'OBBRBBBNBBBRBBBO',
  '.OBBCCLLLLCCBBO.',
  '..OOBBYYYYBBOO..',
  '.OOBBWWWWWWBBOO.',
  '.OBBBWWWWWWBBBO.',
  '..OOBWOOOOOWBO..',
  '...OOO....OOO...',
  '................',
];

const KITTEN_NAP = [
  '................',
  '..OO........OO..',
  '.OBBO......OBBO.',
  '.OBPBOOOOOOBPBO.',
  '.OBBSSSSSSSSBBO.',
  'OOBBBBBBBBBBBBOO',
  'OBBOOBBBBBOOBBBO',
  'OBBBBBBBBBBBBBBO',
  'OBBRBBBNBBBRBBBO',
  '.OBBCCLLLLCCBBO.',
  '..OOBBYYYYBBOO..',
  '.OOBBWWWWWWBBOO.',
  '.OBBBWWWWWWBBBO.',
  '..OOOOOOOOOOOO..',
  '................',
  '................',
];

export function getKittenSprite(
  fur: FurId,
  frame: 0 | 1 | 'nap',
  collarColor: string,
  flash: boolean
): HTMLCanvasElement {
  const key = `kit_${fur}_${frame}_${collarColor}_${flash ? 1 : 0}`;
  const pal = FUR_PALETTES[fur] ?? FUR_PALETTES.tabby;
  const grid = frame === 'nap' ? KITTEN_NAP : frame === 0 ? KITTEN_F0 : KITTEN_F1;
  const colors: Record<string, string> = flash
    ? { O: '#ffffff', B: '#ffffff', S: '#ffffff', P: '#ffffff', E: '#ffffff', W: '#ffffff', K: '#ffffff', R: '#ffffff', N: '#ffffff', C: '#ffffff', L: '#ffffff', Y: '#ffffff' }
    : {
        O: '#140f1f',
        B: pal.body,
        S: pal.stripe,
        P: pal.earInner,
        W: pal.belly,
        E: '#140f1f',
        K: '#140f1f',
        R: '#fb7185',
        N: pal.nose,
        C: collarColor,
        L: collarColor,
        Y: '#fde047',
      };
  if (!flash) {
    // Twinkling eye highlight
    colors.W = pal.belly;
    // Use brighter white for eye glint on frame 0/1 by baking separately if needed
  }
  return bake(key, grid, colors, 2);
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

export function getTowerSprite(type: TowerId, fusionColor: string | null): HTMLCanvasElement {
  const key = `tw_${type}_${fusionColor ?? 'base'}`;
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
  return bake(key, grid, palette, 2.5);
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

