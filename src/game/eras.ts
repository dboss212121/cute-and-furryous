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
  spawns: Vec2[];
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
    gridW: 11,
    gridH: 9,
    coreGx: 5,
    coreGy: 4,
    spawns: [
      { x: 0, y: 4 },
      { x: 10, y: 4 },
    ],
    obstacles: [
      { x: 3, y: 2 },
      { x: 7, y: 6 },
    ],
    theme: {
      bg: '#2c221b',
      tileA: '#5b4636',
      tileB: '#513e2f',
      wall: '#3c2e23',
      border: '#d97706',
      coreLabel: 'Sam & Maya’s Box',
      coreColor: '#f59e0b',
      accent: '#fde68a',
      nightTint: 'rgba(18, 12, 34, 0.36)',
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
    gridW: 13,
    gridH: 10,
    coreGx: 6,
    coreGy: 5,
    spawns: [
      { x: 0, y: 2 },
      { x: 0, y: 7 },
      { x: 12, y: 5 },
    ],
    obstacles: [
      { x: 4, y: 4 },
      { x: 8, y: 3 },
      { x: 8, y: 7 },
    ],
    theme: {
      bg: '#1c2b22',
      tileA: '#355442',
      tileB: '#2e4a3a',
      wall: '#1f3629',
      border: '#38bdf8',
      coreLabel: 'Cozy Tarp Tent',
      coreColor: '#0ea5e9',
      accent: '#bae6fd',
      nightTint: 'rgba(10, 18, 38, 0.38)',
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
    sandboxGold: 290,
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
    gridW: 15,
    gridH: 11,
    coreGx: 7,
    coreGy: 5,
    spawns: [
      { x: 0, y: 5 },
      { x: 14, y: 2 },
      { x: 14, y: 8 },
    ],
    obstacles: [
      { x: 4, y: 3 },
      { x: 4, y: 7 },
      { x: 10, y: 5 },
    ],
    theme: {
      bg: '#2b2631',
      tileA: '#4a4354',
      tileB: '#423c4b',
      wall: '#302b38',
      border: '#f472b6',
      coreLabel: 'Rusty Camper Van',
      coreColor: '#ec4899',
      accent: '#fbcfe8',
      nightTint: 'rgba(15, 10, 32, 0.4)',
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
    sandboxGold: 520,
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
    gridW: 16,
    gridH: 12,
    coreGx: 8,
    coreGy: 6,
    spawns: [
      { x: 0, y: 2 },
      { x: 0, y: 9 },
      { x: 15, y: 6 },
    ],
    obstacles: [
      { x: 5, y: 4 },
      { x: 5, y: 7 },
      { x: 11, y: 3 },
      { x: 11, y: 8 },
    ],
    theme: {
      bg: '#1f2330',
      tileA: '#3d455e',
      tileB: '#353c54',
      wall: '#252a3b',
      border: '#a78bfa',
      coreLabel: 'Basement Studio',
      coreColor: '#8b5cf6',
      accent: '#ddd6fe',
      nightTint: 'rgba(10, 10, 28, 0.42)',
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
    sandboxGold: 820,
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
    gridW: 18,
    gridH: 13,
    coreGx: 9,
    coreGy: 6,
    spawns: [
      { x: 0, y: 3 },
      { x: 0, y: 9 },
      { x: 17, y: 3 },
      { x: 17, y: 9 },
    ],
    obstacles: [
      { x: 5, y: 5 },
      { x: 5, y: 7 },
      { x: 12, y: 5 },
      { x: 12, y: 7 },
    ],
    theme: {
      bg: '#23281d',
      tileA: '#4c5e3a',
      tileB: '#425232',
      wall: '#2f3b23',
      border: '#4ade80',
      coreLabel: 'Fixer-Upper Cottage',
      coreColor: '#22c55e',
      accent: '#bbf7d0',
      nightTint: 'rgba(10, 14, 30, 0.44)',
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
    sandboxGold: 1200,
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
