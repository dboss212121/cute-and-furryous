export type ComicMood = 'sunny' | 'alley' | 'cozy' | 'tent' | 'van' | 'studio' | 'cottage' | 'spooky' | 'boss';

export type ComicCritterKind =
  | 'none'
  | 'mouse'
  | 'cheese_mouse'
  | 'tincan_mouse'
  | 'rat'
  | 'squirrel'
  | 'raccoon'
  | 'crow'
  | 'skunk'
  | 'possum'
  | 'coyote'
  | 'badger'
  | 'laser_rat'
  | 'mecha';

export interface ComicPanel {
  mood: ComicMood;
  caption: string;
  showSam?: boolean;
  showMaya?: boolean;
  showKitten?: boolean;
  kittenHappy?: boolean;
  familyHappy?: boolean;
  critter?: ComicCritterKind;
  critterHat?: 'none' | 'tincan' | 'helmet' | 'crown' | 'trashlid' | 'goggles' | 'laser' | 'mask';
  prop?: 'none' | 'box' | 'pancakes' | 'medal' | 'yarn' | 'coffee' | 'tarp' | 'van' | 'heater' | 'fence' | 'tuna' | 'nap' | 'laserdot';
  speaker?: 'Sam' | 'Maya' | 'Kitten' | 'Critter' | 'Narrator';
  speech?: string;
  sfx?: string;
}

export interface ComicStrip {
  id: string;
  badge: string;
  badgeColor: string;
  title: string;
  panels: ComicPanel[];
  buttonText: string;
}

const HAPPY_FILLERS: Array<{ title: string; p1: Omit<ComicPanel, 'mood'> }> = [
  {
    title: 'Zero Nibbled Toes!',
    p1: {
      caption: 'THE NEXT MORNING...',
      showSam: true,
      showMaya: true,
      showKitten: true,
      kittenHappy: true,
      familyHappy: true,
      prop: 'coffee',
      speaker: 'Maya',
      speech: 'Not a single crumb stolen! Give that loaf extra chin scritches!',
      sfx: 'PURR!',
    },
  },
  {
    title: 'Employee of the Night',
    p1: {
      caption: 'AWARD CEREMONY',
      showSam: true,
      showKitten: true,
      kittenHappy: true,
      familyHappy: true,
      prop: 'medal',
      speaker: 'Sam',
      speech: 'I drew you a gold medal on a napkin. Please don’t eat it.',
      sfx: 'MEOW!',
    },
  },
  {
    title: 'Pancake Victory!',
    p1: {
      caption: 'SUNNY MORNING',
      showSam: true,
      showMaya: true,
      showKitten: true,
      kittenHappy: true,
      familyHappy: true,
      prop: 'pancakes',
      speaker: 'Kitten',
      speech: 'I guarded the box all night. I accept payment in buttered pancakes.',
      sfx: 'YUM!',
    },
  },
  {
    title: 'Safe & Sound',
    p1: {
      caption: 'MORNING HEADCOUNT',
      showSam: true,
      showMaya: true,
      showKitten: true,
      kittenHappy: true,
      familyHappy: true,
      prop: 'nap',
      speaker: 'Maya',
      speech: 'Best night of sleep all week. Wait... why are you asleep ON my face?',
      sfx: 'ZZZ!',
    },
  },
  {
    title: 'Crafty Morning!',
    p1: {
      caption: 'DAYTIME PREP',
      showSam: true,
      showKitten: true,
      kittenHappy: true,
      familyHappy: true,
      prop: 'yarn',
      speaker: 'Sam',
      speech: 'Found more spare yarn! Tonight those critters get knit into sweaters.',
      sfx: 'SNIP!',
    },
  },
  {
    title: 'The Red Dot Debate',
    p1: {
      caption: 'TACTICAL BRIEFING',
      showMaya: true,
      showKitten: true,
      kittenHappy: true,
      familyHappy: true,
      prop: 'laserdot',
      speaker: 'Kitten',
      speech: 'We guard the house FIRST. Then we catch that smug red dot!',
      sfx: 'ZAP!',
    },
  },
  {
    title: 'Tuna Bribe Approved',
    p1: {
      caption: 'LUNCH BREAK',
      showSam: true,
      showMaya: true,
      showKitten: true,
      kittenHappy: true,
      familyHappy: true,
      prop: 'tuna',
      speaker: 'Sam',
      speech: 'The critters left a tiny sorry note. Just kidding, it was a wrapper.',
      sfx: 'NOM!',
    },
  },
];

export function getComicForRound(round: number, kittenName: string): ComicStrip {
  const kName = kittenName || 'Kitten';

  if (round === 1) {
    return {
      id: 'r1_origin',
      badge: 'ORIGIN STORY',
      badgeColor: '#f59e0b',
      title: 'A Box, A Couple, and A Tiny Hero!',
      buttonText: 'Defend the Box! 🐾',
      panels: [
        {
          mood: 'alley',
          caption: 'A COZY CARDBOARD BOX...',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'box',
          speaker: 'Maya',
          speech: `We don’t have a fancy house yet, ${kName}... so let’s share this awesome box!`,
          sfx: 'MEW!',
        },
        {
          mood: 'spooky',
          caption: 'MEANWHILE, OUTSIDE...',
          showKitten: true,
          critter: 'mouse',
          speaker: 'Critter',
          speech: 'Psst! Free Cheeto dust inside that box tonight!',
          sfx: 'SQUEAK!',
        },
      ],
    };
  }

  if (round === 2) {
    return {
      id: 'r2_cheese',
      badge: 'NEW CRITTER!',
      badgeColor: '#eab308',
      title: 'Cheese Sprinters Incoming!',
      buttonText: 'Stretch the Paws! 🐾',
      panels: [
        {
          mood: 'cozy',
          caption: 'THE NEXT MORNING',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'coffee',
          speaker: 'Sam',
          speech: `You actually chased ’em all out! We’re safe, ${kName}!`,
          sfx: 'PURR!',
        },
        {
          mood: 'spooky',
          caption: 'UH OH... TONIGHT:',
          critter: 'cheese_mouse',
          showKitten: true,
          speaker: 'Critter',
          speech: 'I ate a whole mozzarella stick. I AM SPEED!',
          sfx: 'ZOOM!',
        },
      ],
    };
  }

  if (round === 3) {
    return {
      id: 'r3_chewer',
      badge: 'NEW CRITTER!',
      badgeColor: '#f97316',
      title: 'Hey! Stop Chewing the Walls!',
      buttonText: 'Build & Nap! 📦',
      panels: [
        {
          mood: 'alley',
          caption: 'SCOUT REPORT',
          showKitten: true,
          critter: 'mouse',
          prop: 'box',
          speaker: 'Critter',
          speech: 'Mmmm... aged 2026 corrugated refrigerator flavor!',
          sfx: 'CHOMP!',
        },
      ],
    };
  }

  if (round === 4) {
    return {
      id: 'r4_tincan',
      badge: 'ARMOR ALERT!',
      badgeColor: '#94a3b8',
      title: 'Wait... They Discovered Soup Cans?!',
      buttonText: 'Bring Burn & Powers! 🔥',
      panels: [
        {
          mood: 'spooky',
          caption: 'THE MICE FOUND RECYCLING',
          showKitten: true,
          critter: 'tincan_mouse',
          critterHat: 'tincan',
          speaker: 'Critter',
          speech: 'BEHOLD MY KNIGHTLY ARMOR! (Smells faintly like clam chowder.)',
          sfx: 'CLANK!',
        },
      ],
    };
  }

  if (round === 5) {
    return {
      id: 'r5_boss',
      badge: '⚠️ MINI-BOSS!',
      badgeColor: '#ef4444',
      title: 'Sir Tin-Can Squeaks Arrives!',
      buttonText: 'Bring It On! 👑',
      panels: [
        {
          mood: 'boss',
          caption: 'BOSS NIGHT! (UNLOCKS APEX UPGRADES!)',
          showKitten: true,
          critter: 'tincan_mouse',
          critterHat: 'tincan',
          speaker: 'Critter',
          speech: 'Dodge my red slam circles, kitty! Beat me for juicy Apex Evolutions!',
          sfx: 'CLANG!!',
        },
      ],
    };
  }

  if (round === 6) {
    return {
      id: 'r6_yarn',
      badge: 'NEW TOWER!',
      badgeColor: '#ec4899',
      title: 'Yarn Dispenser Unlocked!',
      buttonText: 'Craft Away! 🧶',
      panels: [
        {
          mood: 'cozy',
          caption: 'VICTORY & CRAFTS!',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'yarn',
          speaker: 'Maya',
          speech: 'We beat a knightly mouse! Also I turned a sweater into a Yarn Turret!',
          sfx: 'TA-DA!',
        },
      ],
    };
  }

  if (round === 10) {
    return {
      id: 'r10_boss',
      badge: '👑 ERA 1 BOSS!',
      badgeColor: '#ef4444',
      title: 'King Squeak the Crumblord!',
      buttonText: 'Win the Tarp! ⛺',
      panels: [
        {
          mood: 'boss',
          caption: 'FINAL NIGHT IN THE BOX',
          showKitten: true,
          critter: 'rat',
          critterHat: 'crown',
          speaker: 'Critter',
          speech: 'Hand over the box! Wait—why is everyone cheering for the cat?!',
          sfx: 'ROAR!!',
        },
      ],
    };
  }

  if (round === 11) {
    return {
      id: 'r11_era2',
      badge: 'MOVING DAY! 🏡',
      badgeColor: '#38bdf8',
      title: 'Era 2: Tarp Tent & Shopping Cart!',
      buttonText: 'Set Up Camp! ⛺',
      panels: [
        {
          mood: 'tent',
          caption: 'UPGRADE ACHIEVED!',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'tarp',
          speaker: 'Sam',
          speech: 'Waterproof blue tarp AND fairy lights! Plus 100% gold refund on our old towers!',
          sfx: 'WOOHOO!',
        },
        {
          mood: 'spooky',
          caption: 'PARK NEIGHBORS:',
          showKitten: true,
          critter: 'squirrel',
          critterHat: 'goggles',
          speaker: 'Critter',
          speech: 'New neighbors? Load the sniper acorns!',
          sfx: 'PEW!',
        },
      ],
    };
  }

  if (round === 15) {
    return {
      id: 'r15_boss',
      badge: '⚠️ MINI-BOSS!',
      badgeColor: '#ef4444',
      title: 'Sgt. Acorn Von Nut!',
      buttonText: 'Dodge & Bonk! 🐾',
      panels: [
        {
          mood: 'boss',
          caption: 'INCOMING NUT BARRAGE',
          showKitten: true,
          critter: 'squirrel',
          critterHat: 'helmet',
          speaker: 'Critter',
          speech: 'This park belongs to the squirrels! Prepare for tactical walnuts!',
          sfx: 'THWIP!!',
        },
      ],
    };
  }

  if (round === 20) {
    return {
      id: 'r20_boss',
      badge: '👑 ERA 2 BOSS!',
      badgeColor: '#ef4444',
      title: 'The Dumpster Baron!',
      buttonText: 'Claim the Van! 🚐',
      panels: [
        {
          mood: 'boss',
          caption: 'TRASH ROYALTY APPROACHES',
          showKitten: true,
          critter: 'rat',
          critterHat: 'crown',
          speaker: 'Critter',
          speech: 'Bring me your finest banana peels! Victory unlocks a Camper Van!',
          sfx: 'STOMP!!',
        },
      ],
    };
  }

  if (round === 21) {
    return {
      id: 'r21_era3',
      badge: 'MOVING DAY! 🚐',
      badgeColor: '#f472b6',
      title: 'Era 3: Beater Camper Van!',
      buttonText: 'Buckle Up! 🐾',
      panels: [
        {
          mood: 'van',
          caption: 'HOME ON WHEELS!',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'van',
          speaker: 'Maya',
          speech: 'It only turns left and smells like pancakes. It’s PURR-fect!',
          sfx: 'HONK!',
        },
        {
          mood: 'spooky',
          caption: 'PARKING LOT BANDITOS',
          showKitten: true,
          critter: 'raccoon',
          critterHat: 'mask',
          speaker: 'Critter',
          speech: 'Nice shiny hubcaps. Be a shame if we... borrowed them.',
          sfx: 'SNEAK!',
        },
      ],
    };
  }

  if (round === 25) {
    return {
      id: 'r25_boss',
      badge: '⚠️ MINI-BOSS!',
      badgeColor: '#ef4444',
      title: 'Captain Caw-Caw!',
      buttonText: 'Swat the Skies! 🦅',
      panels: [
        {
          mood: 'boss',
          caption: 'AIR SUPPORT INBOUND',
          showKitten: true,
          critter: 'crow',
          critterHat: 'goggles',
          speaker: 'Critter',
          speech: 'CAW! I stole sunglasses AND your parking spot!',
          sfx: 'CAW!!',
        },
      ],
    };
  }

  if (round === 30) {
    return {
      id: 'r30_boss',
      badge: '👑 ERA 3 BOSS!',
      badgeColor: '#ef4444',
      title: 'El Bandito Trashpanda!',
      buttonText: 'Win Real Walls! 🏠',
      panels: [
        {
          mood: 'boss',
          caption: 'PARKING LOT SHOWDOWN',
          showKitten: true,
          critter: 'raccoon',
          critterHat: 'crown',
          speaker: 'Critter',
          speech: 'One last heist before you guys move indoors!',
          sfx: 'YOINK!',
        },
      ],
    };
  }

  if (round === 31) {
    return {
      id: 'r31_era4',
      badge: 'MOVING DAY! 🛋️',
      badgeColor: '#a78bfa',
      title: 'Era 4: Basement Studio!',
      buttonText: 'Warm Up! 🔥',
      panels: [
        {
          mood: 'studio',
          caption: 'INDOOR PLUMBING & HEAT!',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'heater',
          speaker: 'Sam',
          speech: 'Real walls! Real floors! AND we unlocked Laser Pointer Turrets!',
          sfx: 'WARM!',
        },
        {
          mood: 'spooky',
          caption: 'BASEMENT ROOMMATES...',
          showKitten: true,
          critter: 'skunk',
          critterHat: 'goggles',
          speaker: 'Critter',
          speech: 'Hope you like eau de burnt broccoli!',
          sfx: 'PFFFFT!',
        },
      ],
    };
  }

  if (round === 35) {
    return {
      id: 'r35_boss',
      badge: '⚠️ MINI-BOSS!',
      badgeColor: '#ef4444',
      title: 'Doctor Stink-enstein!',
      buttonText: 'Hold Your Nose! 🦨',
      panels: [
        {
          mood: 'boss',
          caption: 'MAD SCIENCE NIGHT',
          showKitten: true,
          critter: 'skunk',
          critterHat: 'goggles',
          speaker: 'Critter',
          speech: 'My greatest invention yet: Stinky Science!',
          sfx: 'FIZZ!!',
        },
      ],
    };
  }

  if (round === 40) {
    return {
      id: 'r40_boss',
      badge: '👑 ERA 4 BOSS!',
      badgeColor: '#ef4444',
      title: 'Mega-Possum Rex!',
      buttonText: 'Stay Alert! 🐾',
      panels: [
        {
          mood: 'boss',
          caption: 'WATCH FOR FAKE FAINTS!',
          showKitten: true,
          critter: 'possum',
          critterHat: 'crown',
          speaker: 'Critter',
          speech: 'If I fall over at 40% HP... definitely don’t trust me! *wink*',
          sfx: 'SIKE!!',
        },
      ],
    };
  }

  if (round === 41) {
    return {
      id: 'r41_era5',
      badge: 'FINAL ERA! 🏡',
      badgeColor: '#4ade80',
      title: 'Era 5: Fixer-Upper Cottage!',
      buttonText: 'Defend Home! 🐟',
      panels: [
        {
          mood: 'cottage',
          caption: 'HOMEOWNERS AT LAST!',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'fence',
          speaker: 'Maya',
          speech: `Look ${kName} — a real white picket fence! We came so far from that box!`,
          sfx: 'YAY!',
        },
        {
          mood: 'spooky',
          caption: 'WAIT... LASER RATS?!',
          showKitten: true,
          critter: 'laser_rat',
          critterHat: 'laser',
          speaker: 'Critter',
          speech: 'Beep boop! A moon rat dropped a laser manual in the bushes!',
          sfx: 'PEW-PEW!',
        },
      ],
    };
  }

  if (round === 45) {
    return {
      id: 'r45_boss',
      badge: '⚠️ MINI-BOSS!',
      badgeColor: '#ef4444',
      title: 'Foreman Badger-Dozer!',
      buttonText: 'Protect the Fence! 🛡️',
      panels: [
        {
          mood: 'boss',
          caption: 'NO PERMIT, NO PROBLEM!',
          showKitten: true,
          critter: 'badger',
          critterHat: 'helmet',
          speaker: 'Critter',
          speech: 'Your picket fence is 2 inches too cute. Demolishing!',
          sfx: 'CRASH!!',
        },
      ],
    };
  }

  if (round === 50) {
    return {
      id: 'r50_finale',
      badge: '🏆 PART 1 FINALE!',
      badgeColor: '#facc15',
      title: 'Alpha Howler & Mecha-Mousetrap!',
      buttonText: 'Save the Cottage! 🐾',
      panels: [
        {
          mood: 'cottage',
          caption: 'ONE BIG NIGHT LEFT!',
          showSam: true,
          showMaya: true,
          showKitten: true,
          kittenHappy: true,
          familyHappy: true,
          prop: 'medal',
          speaker: 'Sam',
          speech: 'Whatever happens tonight, you’re the bravest kitten in history!',
          sfx: 'LOVE!',
        },
        {
          mood: 'boss',
          caption: 'MECHA-FINAL BOSS!',
          showKitten: true,
          critter: 'mecha',
          critterHat: 'crown',
          speaker: 'Critter',
          speech: 'AHOOOO-BEEP! ENGAGING MAXIMUM SQUEAK PROTOCOL!',
          sfx: 'BOOM!!',
        },
      ],
    };
  }

  // Happy family slice-of-life comic for regular rounds!
  const filler = HAPPY_FILLERS[round % HAPPY_FILLERS.length];
  const mood: ComicMood =
    round <= 10 ? 'cozy' : round <= 20 ? 'tent' : round <= 30 ? 'van' : round <= 40 ? 'studio' : 'cottage';

  return {
    id: `r${round}_happy`,
    badge: `DAY ${round} • ALL CLEAR!`,
    badgeColor: '#22c55e',
    title: filler.title,
    buttonText: `On to Day ${round}! 🐾`,
    panels: [{ ...filler.p1, mood }],
  };
}
