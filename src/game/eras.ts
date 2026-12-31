import type { EraId, Vec2 } from './types';

export interface EraDef {
  id: EraId;
  name: string;
  subtitle: string;
  startRound: number;
  endRound: number;
  gridW: number;
  gridH: number;
  coreGx: number;
  coreGy: number;
  spawns: Vec2[]; // default starting spawns
  spawnPool: Vec2[]; // all possible doorway slots across all 4 edges
  obstacles: Vec2[];
  theme: {
    bg: string;
    tileA: string;
    tileB: string;
    wall: string;
    border: string;
    coreLabel: string;
    coreColor: string;
    accent: string;
    nightTint: string;
  };
  storyQuips: string[];
  sandboxGold: number;
  sandboxLevel: number;
  sandboxBankedXp: number;
  sandboxDrafts: number;
  sandboxApexTier: number;
}

export const ERAS: EraDef[] = [
  {
    id: 1,
    name: 'The Cardboard Box',
    subtitle: 'Alleyway Beginnings (R1–10)',
    startRound: 1,
    endRound: 10,
    gridW: 19,
    gridH: 8,
    coreGx: 9,
    coreGy: 4,
    spawns: [
      { x: 0, y: 3 },
      { x: 18, y: 4 },
    ],
    spawnPool: [
      { x: 0, y: 2 },
      { x: 0, y: 5 },
      { x: 18, y: 2 },
      { x: 18, y: 5 },
      { x: 4, y: 0 },
      { x: 14, y: 7 },
    ],
    obstacles: [
      // 3-tile west trash can bank & 3-tile east trash can bank funneling the narrow alley!
      { x: 5, y: 2 },
      { x: 5, y: 3 },
      { x: 5, y: 4 },
      { x: 13, y: 3 },
      { x: 13, y: 4 },
      { x: 13, y: 5 },
      { x: 9, y: 1 },
    ],
    theme: {
      bg: '#4b3123',
      tileA: '#8b684c',
      tileB: '#7a593f',
      wall: '#63402d',
      border: '#f59e0b',
      coreLabel: 'Sam & Maya’s Box',
      coreColor: '#f59e0b',
      accent: '#fef08a',
      nightTint: 'rgba(18, 12, 38, 0.36)',
    },
    storyQuips: [
      'Sam found a dry refrigerator box! Maya drew a mailbox on it with Sharpie.',
      'Kittens patrol the alley. Rent is $0 and the mice owe us tuna.',
      'Maya turned an old hoodie into a kitten pillow. Instant 5-star Yelp review.',
      'A mouse knocked politely before stealing a Cheeto. Un-fur-givable.',
      'Tin-Can Squeaks arrives! Someone recycled a soup can into a warlord.',
      'Sam learned how to spool yarn into defense turrets. Crafty genius!',
      'Neighbor pigeons watched the night battle and placed bets on us.',
      'Maya named the hole in the roof "skylight." Very chic.',
      'Two nights left in the box! Keep those claws sharp & snacks safe!',
      'King Squeak approaches! Beat him and we upgrade to... A TARP!',
    ],
    sandboxGold: 110,
    sandboxLevel: 1,
    sandboxBankedXp: 0,
    sandboxDrafts: 0,
    sandboxApexTier: 0,
  },
  {
    id: 2,
    name: 'Tarp Tent & Cart',
    subtitle: 'Parkside Upgrade (R11–20)',
    startRound: 11,
    endRound: 20,
    gridW: 17,
    gridH: 13,
    coreGx: 8,
    coreGy: 6,
    spawns: [
      { x: 0, y: 6 },
      { x: 16, y: 6 },
    ],
    spawnPool: [
      { x: 0, y: 3 },
      { x: 0, y: 9 },
      { x: 16, y: 6 },
      { x: 8, y: 0 },
      { x: 8, y: 12 },
      { x: 16, y: 2 },
      { x: 16, y: 10 },
    ],
    obstacles: [
      // Lush forest groves (2-3 tree clusters blocking lanes!)
      { x: 4, y: 4 },
      { x: 5, y: 4 },
      { x: 11, y: 3 },
      { x: 12, y: 3 },
      { x: 12, y: 4 },
      { x: 4, y: 9 },
      { x: 5, y: 9 },
      { x: 11, y: 9 },
      { x: 12, y: 9 },
    ],
    theme: {
      bg: '#166534',
      tileA: '#3f8f54',
      tileB: '#357d49',
      wall: '#15803d',
      border: '#38bdf8',
      coreLabel: 'Cozy Tarp Tent',
      coreColor: '#0ea5e9',
      accent: '#bae6fd',
      nightTint: 'rgba(10, 18, 42, 0.38)',
    },
    storyQuips: [
      'A blue tarp AND a squeaky shopping cart! We’re basically glamping.',
      'Squirrels discovered acorns are technically artillery. Rude.',
      'Maya hung fairy lights inside the tent. 10/10 ambiance, 0/10 insulation.',
      'A duck tried to join the kitten squad. Waitlisted pending meow test.',
      'Sgt. Acorn Von Nut calls in the nut-squad! Dodge the sniper shots!',
      'Sam traded a shiny bottlecap for extra catnip. Economic meow-ster.',
      'Trash-lid shields deflect claws! Shock ’em with Static or Hiss!',
      'Kittens invented synchronised napping. Olympic medal pending.',
      'Rain drummed on the tarp while Maya read bedtime stories to the fluff.',
      'The Dumpster Baron rolls up! Clear him to claim a free Camper Van!',
    ],
    sandboxGold: 320,
    sandboxLevel: 8,
    sandboxBankedXp: 130,
    sandboxDrafts: 4,
    sandboxApexTier: 2,
  },
  {
    id: 3,
    name: 'Beater Camper Van',
    subtitle: 'Road-Trip Fortress (R21–30)',
    startRound: 21,
    endRound: 30,
    gridW: 20,
    gridH: 12,
    coreGx: 10,
    coreGy: 6,
    spawns: [
      { x: 0, y: 6 },
      { x: 19, y: 6 },
    ],
    spawnPool: [
      { x: 0, y: 6 },
      { x: 0, y: 2 },
      { x: 19, y: 2 },
      { x: 19, y: 9 },
      { x: 10, y: 0 },
      { x: 5, y: 11 },
      { x: 15, y: 11 },
    ],
    obstacles: [
      // Wide parking lot with parked car/cart rows (2-3 tiles)
      { x: 5, y: 3 },
      { x: 6, y: 3 },
      { x: 7, y: 3 },
      { x: 13, y: 3 },
      { x: 14, y: 3 },
      { x: 5, y: 8 },
      { x: 6, y: 8 },
      { x: 12, y: 8 },
      { x: 13, y: 8 },
      { x: 14, y: 8 },
    ],
    theme: {
      bg: '#3b2454',
      tileA: '#5f556e',
      tileB: '#534962',
      wall: '#4c3269',
      border: '#f472b6',
      coreLabel: 'Rusty Camper Van',
      coreColor: '#ec4899',
      accent: '#fbcfe8',
      nightTint: 'rgba(18, 10, 38, 0.38)',
    },
    storyQuips: [
      'The van only turns left and smells like pancakes. Home sweet wheel!',
      'Masked Raccoons demand toll-booth snacks. Answer: claws.',
      'Static Carpet unlocked! Turn cozy shag rugs into Tesla coils!',
      'Crow Dive-Bombers are literally dropping shiny trash from the sky.',
      'Captain Caw-Caw swoops in! Don’t stare at his sunglasses.',
      'Sam fixed the heater using duct tape and optimism. Mostly duct tape.',
      'Armored Cheese-Golems? Who is sculpting cheddar into tanks?!',
      'Maya installed a tiny velvet hammock behind the steering wheel.',
      'El Bandito Trashpanda sent a ransom note written in ketchup.',
      'Boss night in the Wal-Mart parking lot! Next stop: REAL WALLS!',
    ],
    sandboxGold: 560,
    sandboxLevel: 16,
    sandboxBankedXp: 240,
    sandboxDrafts: 7,
    sandboxApexTier: 4,
  },
  {
    id: 4,
    name: 'Basement Studio',
    subtitle: 'Indoor Heat! (R31–40)',
    startRound: 31,
    endRound: 40,
    gridW: 18,
    gridH: 15,
    coreGx: 9,
    coreGy: 7,
    spawns: [
      { x: 0, y: 7 },
      { x: 17, y: 7 },
    ],
    spawnPool: [
      { x: 0, y: 3 },
      { x: 0, y: 11 },
      { x: 17, y: 3 },
      { x: 17, y: 11 },
      { x: 9, y: 0 },
      { x: 9, y: 14 },
      { x: 5, y: 0 },
      { x: 13, y: 14 },
    ],
    obstacles: [
      // Cozy indoor support pillars, shelves & storage crate pairs
      { x: 5, y: 4 },
      { x: 5, y: 5 },
      { x: 13, y: 4 },
      { x: 13, y: 5 },
      { x: 5, y: 9 },
      { x: 5, y: 10 },
      { x: 13, y: 9 },
      { x: 13, y: 10 },
      { x: 9, y: 3 },
      { x: 9, y: 11 },
    ],
    theme: {
      bg: '#3f2733',
      tileA: '#825f4b',
      tileB: '#735341',
      wall: '#543544',
      border: '#c084fc',
      coreLabel: 'Basement Studio',
      coreColor: '#8b5cf6',
      accent: '#ede9fe',
      nightTint: 'rgba(14, 12, 34, 0.4)',
    },
    storyQuips: [
      'Actual indoor plumbing! Kittens stared at the faucet for 4 hours straight.',
      'Laser Pointer Turrets online! The red dot finally works FOR us.',
      'A trenchcoat rat just unzipped into two smaller mice. Cheeky!',
      'Skunk Gas-Bombers smell like burnt broccoli. Bring extra Febreze.',
      'Doctor Stink-enstein approaches! Keep your paws out of the stink clouds!',
      'Raccoon Sappers aim straight for towers — keep Box Forts fresh!',
      'Sam baked a celebratory loaf. The kittens sat on it immediately.',
      'Possum Panzers have crazy armor. Melt ’em with Hairball Burn & Lasers!',
      'Maya whispered "one more round before bed." Classic lie.',
      'Mega-Possum Rex pretends to faint before raging! Stay alert!',
    ],
    sandboxGold: 860,
    sandboxLevel: 25,
    sandboxBankedXp: 360,
    sandboxDrafts: 10,
    sandboxApexTier: 6,
  },
  {
    id: 5,
    name: 'Fixer-Upper Cottage',
    subtitle: 'Part 1 Finale (R41–50)',
    startRound: 41,
    endRound: 50,
    gridW: 22,
    gridH: 16,
    coreGx: 11,
    coreGy: 8,
    spawns: [
      { x: 0, y: 8 },
      { x: 21, y: 8 },
    ],
    spawnPool: [
      { x: 0, y: 4 },
      { x: 0, y: 12 },
      { x: 21, y: 4 },
      { x: 21, y: 12 },
      { x: 7, y: 0 },
      { x: 15, y: 0 },
      { x: 7, y: 15 },
      { x: 15, y: 15 },
    ],
    obstacles: [
      // Garden hedges & apple tree rows (3-tile walls!)
      { x: 6, y: 4 },
      { x: 6, y: 5 },
      { x: 6, y: 6 },
      { x: 16, y: 4 },
      { x: 16, y: 5 },
      { x: 16, y: 6 },
      { x: 6, y: 10 },
      { x: 6, y: 11 },
      { x: 6, y: 12 },
      { x: 16, y: 10 },
      { x: 16, y: 11 },
      { x: 16, y: 12 },
    ],
    theme: {
      bg: '#2f6f3b',
      tileA: '#5ea14f',
      tileB: '#529044',
      wall: '#3d8244',
      border: '#bbf7d0',
      coreLabel: 'Fixer-Upper Cottage',
      coreColor: '#22c55e',
      accent: '#dcfce7',
      nightTint: 'rgba(12, 16, 36, 0.42)',
    },
    storyQuips: [
      'A real porch AND a crooked mailbox! Wait... why is there a coyote?!',
      'Tuna Can Cannon unlocked! Smells outrageous. Hits exponentially harder.',
      'Coyote Scouts run in speedy packs — Yarn Slow turns ’em to pudding.',
      'Laser-Sighted Rats?! Did someone on the Moon drop a manual?!',
      'Bulldozer Badger refuses to fill out a demolition permit!',
      'Sam built a tiny picket fence. Maya painted little pawprints on it.',
      'Raccoon Commandos rock armor AND shields. Unleash ALL combos!',
      'Three nights to the big finale! Fuse your Lv 5 towers if you haven’t!',
      'Something mechanical is ticking in the bushes... and howling.',
      'FINALE! Alpha Howler & the Mecha-Mousetrap! Win to earn Part 1 Victory!',
    ],
    sandboxGold: 1260,
    sandboxLevel: 35,
    sandboxBankedXp: 500,
    sandboxDrafts: 14,
    sandboxApexTier: 8,
  },
];

export function getEraDef(era: EraId): EraDef {
  return ERAS.find((e) => e.id === era) ?? ERAS[0];
}

export function getEraForRound(round: number): EraId {
  return Math.min(5, Math.max(1, Math.ceil(round / 10))) as EraId;
}

/**
 * Escalates active simultaneous spawns every 3 rounds within each Era:
 * R1-3 -> 2, R4-6 -> 3, R7-9 -> 4, R10 -> 5 (capped at spawnPool.length)
 */
export function getActiveSpawnCountForRound(round: number, poolSize: number): number {
  const inEra = ((round - 1) % 10) + 1;
  const want = inEra <= 3 ? 2 : inEra <= 6 ? 3 : inEra <= 9 ? 4 : 5;
  return Math.min(poolSize, want);
}

/**
 * Deterministically rotates which doors from spawnPool are active for `round`,
 * never repeating the exact same door combo as `lastSpawnKey` when alternatives exist.
 */
export function pickActiveSpawns(
  eraDef: EraDef,
  round: number,
  seed: number,
  lastSpawnKey: string
): { spawns: Vec2[]; key: string } {
  const pool = eraDef.spawnPool;
  const count = getActiveSpawnCountForRound(round, pool.length);
  const hash = (n: number) => {
    let x = Math.imul(n ^ seed, 2654435761);
    x ^= x >>> 13;
    return (x >>> 0);
  };

  for (let attempt = 0; attempt < 12; attempt++) {
    const indices = pool.map((_, i) => i);
    // Deterministic Fisher-Yates shuffle
    for (let i = indices.length - 1; i > 0; i--) {
      const j = hash(round * 97 + attempt * 31 + i * 13) % (i + 1);
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const chosen = indices.slice(0, count).sort((a, b) => a - b);
    const key = chosen.join(',');
    if (key !== lastSpawnKey || count >= pool.length || attempt === 11) {
      return {
        spawns: chosen.map((idx) => ({ ...pool[idx] })),
        key,
      };
    }
  }
  const fallback = pool.slice(0, count).map((p) => ({ ...p }));
  return { spawns: fallback, key: fallback.map((_, i) => i).join(',') };
}

export function getNapQuipForRound(round: number): { title: string; quip: string } {
  const eraDef = getEraDef(getEraForRound(round));
  const idx = ((round - 1) % 10);
  const title =
    round % 10 === 0
      ? `Era ${eraDef.id} Boss Night!`
      : round % 5 === 0
      ? `Mini-Boss Nap (R${round})`
      : `Day ${round} → Cat Nap!`;
  return {
    title,
    quip: eraDef.storyQuips[idx] ?? 'Zzz... purr-fect power nap!',
  };
}
