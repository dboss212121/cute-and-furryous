import { POWER_DEFS } from './powers';
import type { ApexEvolutionDef, KittenState, PowerId, StatusTag, UpgradeCard } from './types';

export const APEX_EVOLUTIONS: ApexEvolutionDef[] = [
  // Power Evolutions (Tier 1..6, tailored to whichever 2 powers the kitten carries!)
  {
    id: 'evo_yarn_vortex',
    title: 'Yarn-ado Vortex',
    description: 'Yarn Nova spawns a pulling yarn tornado that keeps damaging & slowing!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'yarn_nova',
    tags: ['yarn'],
    pun: 'Spin-cycle kitty chaos!',
  },
  {
    id: 'evo_ball_lightning',
    title: 'Ball-Lightning Blink',
    description: 'Static Pounce leaves 3 pulsing zap orbs & refunds 35% CD on shield break!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'static_pounce',
    tags: ['static'],
    pun: 'Zap-dash-BOOM!',
  },
  {
    id: 'evo_magma_hairball',
    title: 'Magma Hairball Cluster',
    description: 'Hairball Mortar splits into 3 mini-fireballs leaving extra lava puddles!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'hairball_mortar',
    tags: ['burn'],
    pun: 'Spicy extra-chunky edition!',
  },
  {
    id: 'evo_fus_ro_meow',
    title: 'Fus-Ro-Meow!',
    description: 'Mega Hiss widens to a full shockwave & deals bonus slam damage!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'mega_hiss',
    tags: ['hiss'],
    pun: 'DOVAH-KITTY!',
  },
  {
    id: 'evo_catnip_cult',
    title: 'Catnip Cult',
    description: 'Catnip Cloud lasts +60% longer, heals kittens inside, & +40% crit mark!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'catnip_cloud',
    tags: ['catnip'],
    pun: 'Everyone vibes. Rats cry.',
  },
  {
    id: 'evo_hyper_purr',
    title: 'Hyper-Purr Singularity',
    description: '3AM Zoomies also gives +45% dmg & shoots random spark bolts as you zoom!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'zoomies_3am',
    tags: ['zoomies'],
    pun: 'Breaking the sound paw-rier!',
  },
  {
    id: 'evo_nine_lives_slash',
    title: 'Nine-Lives Omni-Slash',
    description: 'Claw Flurry doubles swipes (12!) and dashes toward the nearest target!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'claw_flurry',
    tags: ['hiss', 'catnip'],
    pun: 'Nothing purr-sonnel, kid.',
  },
  {
    id: 'evo_orbital_dot',
    title: 'Orbital Red-Dot Satellite',
    description: 'Laser Sweep fires TWICE as wide + calls a follow-up burn strike!',
    cost: 180,
    tier: 1,
    kind: 'power',
    powerId: 'laser_sweep',
    tags: ['burn', 'static'],
    pun: 'Space cat preview!',
  },

  // Combo Evolutions (unlocked Tier 2+ around Round 10+)
  {
    id: 'combo_superconductor',
    title: 'Superconductor Sweater',
    description: 'Thunder-Yarn chains bounce +4 extra times & +60% combo damage!',
    cost: 300,
    tier: 2,
    kind: 'combo',
    comboTags: ['yarn', 'static'],
    tags: ['yarn', 'static'],
    pun: 'Winter laundry = weapon.',
  },
  {
    id: 'combo_nip_napalm',
    title: 'Spicy Nip Napalm',
    description: 'Catnip Inferno leaves a burning cloud & shreds 25% more armor!',
    cost: 300,
    tier: 2,
    kind: 'combo',
    comboTags: ['catnip', 'burn'],
    tags: ['catnip', 'burn'],
    pun: 'Extra hot oregano.',
  },
  {
    id: 'combo_pinball_paw',
    title: 'Pinball Paw-pocalypse',
    description: 'Yarn Bowling slams knock further, stun longer, & trigger 2x damage!',
    cost: 300,
    tier: 2,
    kind: 'combo',
    comboTags: ['yarn', 'hiss'],
    tags: ['yarn', 'hiss'],
    pun: 'STRIKE! Tur-kitty!',
  },
  {
    id: 'combo_purr_reactor',
    title: 'Purr-Reactor Overload',
    description: 'ALL Status Combos deal +45% dmg & refund 0.5s on both Power cooldowns!',
    cost: 350,
    tier: 2,
    kind: 'combo',
    tags: ['zoomies'],
    pun: 'Clean feline nuclear energy.',
  },

  // Basic Shot Apex (Tier 3+ around Round 15+)
  {
    id: 'shot_gatling_beans',
    title: 'Gatling Toe-Beans',
    description: 'Basic paw-shot fires +60% faster with +1 Split-Shot & +25% crit mult!',
    cost: 450,
    tier: 3,
    kind: 'shot',
    tags: ['zoomies'],
    pun: 'BRRRR-MEOW!',
  },
  {
    id: 'shot_prismatic_paws',
    title: 'Prismatic Paw-Bolts',
    description: 'Every 3rd shot applies a random combo tag + pierce 2 (-30%/hit) + ricochet 2!',
    cost: 550,
    tier: 4,
    kind: 'shot',
    tags: ['static', 'burn', 'catnip'],
    pun: 'Rainbow claws of justice!',
  },
];

export const STAT_TRAIN_BASE_COST = 120;

export function getStatTrainCost(
  stat: 'dmg' | 'hp' | 'haste' | 'combo',
  count: number
): number {
  return Math.round((STAT_TRAIN_BASE_COST * Math.pow(1.65, count)) / 5) * 5;
}

export function getAvailableApexForKitten(kitten: KittenState): ApexEvolutionDef[] {
  const powerIds = new Set<PowerId>([kitten.powers[0].id, kitten.powers[1].id]);
  const activeTags = new Set<StatusTag>(kitten.activeTags);

  return APEX_EVOLUTIONS.filter((evo) => {
    if (evo.tier > kitten.apexUnlockedTier) return false;
    if (kitten.purchasedApexIds.includes(evo.id)) return false;
    if (evo.kind === 'power' && evo.powerId && !powerIds.has(evo.powerId)) {
      return false;
    }
    if (evo.comboTags) {
      // Show combo evolution if player has at least one matching tag (towers/teammates provide the other!)
      if (!activeTags.has(evo.comboTags[0]) && !activeTags.has(evo.comboTags[1])) {
        return false;
      }
    }
    return true;
  }).sort((a, b) => {
    // Prioritize power evolutions tailored to the player's powers first
    const aTailored = a.kind === 'power' ? 0 : a.kind === 'combo' ? 1 : 2;
    const bTailored = b.kind === 'power' ? 0 : b.kind === 'combo' ? 1 : 2;
    return aTailored - bTailored || a.cost - b.cost;
  });
}

function seededPick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length) % arr.length];
}

export function generateDraftCards(
  kitten: KittenState,
  round: number,
  rng: () => number
): UpgradeCard[] {
  const p1 = POWER_DEFS[kitten.powers[0].id];
  const p2 = POWER_DEFS[kitten.powers[1].id];
  const primaryTag = p1.tags[0];

  const pool: UpgradeCard[] = [
    // Basic shot mutations
    {
      id: `shot_dmg_${round}`,
      title: 'Sharp Claws',
      subtitle: '+25% Paw-Shot Damage & +3 Armor Shred',
      category: 'shot',
      tags: [],
      rarity: 'common',
      xpCost: 0,
      applyKey: 'shot_dmg',
    },
    {
      id: `shot_split_${round}`,
      title: 'Double Toe-Beans',
      subtitle: '+1 extra side Paw-Shot projectile',
      category: 'shot',
      tags: [],
      rarity: 'rare',
      xpCost: 0,
      applyKey: 'shot_split',
    },
    {
      id: `shot_pierce_${round}`,
      title: 'Sushi-Skewer Nails',
      subtitle: 'Paw-Shots pierce +1 foe (-30% dmg/hit) & +15% Crit',
      category: 'shot',
      tags: [],
      rarity: 'rare',
      xpCost: 0,
      applyKey: 'shot_pierce',
    },
    {
      id: `shot_ricochet_${round}`,
      title: 'Rubber Mouse Bounce',
      subtitle: 'Paw-Shots ricochet to +1 nearby critter',
      category: 'shot',
      tags: [],
      rarity: 'rare',
      xpCost: 0,
      applyKey: 'shot_ricochet',
    },
    {
      id: `shot_tag_${round}`,
      title: `Infused Paws (${primaryTag.toUpperCase()})`,
      subtitle: `Every 3rd Paw-Shot applies ${primaryTag.toUpperCase()} status!`,
      category: 'shot',
      tags: [primaryTag],
      rarity: 'rare',
      xpCost: 0,
      applyKey: `shot_tag:${primaryTag}`,
    },
    // Power 1 upgrades
    {
      id: `p1_dmg_${round}`,
      title: `Buff ${p1.shortName}`,
      subtitle: `+30% Damage & +10% Radius on ${p1.name}`,
      category: 'power1',
      tags: p1.tags,
      rarity: 'common',
      xpCost: 0,
      tailoredFor: p1.name,
      applyKey: 'p1_dmg',
    },
    {
      id: `p1_cd_${round}`,
      title: `Quick ${p1.shortName}`,
      subtitle: `-10% Cooldown & +10% Damage on ${p1.name}`,
      category: 'power1',
      tags: p1.tags,
      rarity: 'rare',
      xpCost: 0,
      tailoredFor: p1.name,
      applyKey: 'p1_cd',
    },
    // Power 2 upgrades
    {
      id: `p2_dmg_${round}`,
      title: `Buff ${p2.shortName}`,
      subtitle: `+30% Damage & +10% Radius on ${p2.name}`,
      category: 'power2',
      tags: p2.tags,
      rarity: 'common',
      xpCost: 0,
      tailoredFor: p2.name,
      applyKey: 'p2_dmg',
    },
    {
      id: `p2_cd_${round}`,
      title: `Quick ${p2.shortName}`,
      subtitle: `-10% Cooldown & +10% Damage on ${p2.name}`,
      category: 'power2',
      tags: p2.tags,
      rarity: 'rare',
      xpCost: 0,
      tailoredFor: p2.name,
      applyKey: 'p2_cd',
    },
    // Combo upgrades
    {
      id: `combo_amp_${round}`,
      title: 'Synergy Purr-fection',
      subtitle: '+30% Status Combo Damage & +0.25s CDR refund/combo',
      category: 'combo',
      tags: ['zoomies'],
      rarity: 'rare',
      xpCost: 0,
      applyKey: 'combo_amp',
    },
    {
      id: `combo_melt_${round}`,
      title: 'Tin-Opener Fangs',
      subtitle: '+5 Armor Shred & +35% Shield Breaker mult',
      category: 'combo',
      tags: ['burn', 'static'],
      rarity: 'common',
      xpCost: 0,
      applyKey: 'combo_melt',
    },
    // Stats
    {
      id: `stat_spd_${round}`,
      title: 'Midnight Sprints',
      subtitle: '+20% Attack Speed & +15 Move Speed',
      category: 'stat',
      tags: ['zoomies'],
      rarity: 'common',
      xpCost: 0,
      applyKey: 'stat_spd',
    },
    {
      id: `stat_hp_${round}`,
      title: 'Chonky Armor Fur',
      subtitle: '+45 Max HP, +25 Shield & +4% Purr Lifesteal',
      category: 'stat',
      tags: [],
      rarity: 'common',
      xpCost: 0,
      applyKey: 'stat_hp',
    },
    {
      id: `stat_crit_${round}`,
      title: 'Murder Mittens',
      subtitle: '+10% Crit Chance & +30% Crit Damage',
      category: 'stat',
      tags: ['catnip'],
      rarity: 'rare',
      xpCost: 0,
      applyKey: 'stat_crit',
    },
    {
      id: `stat_gold_${round}`,
      title: 'Lucky Whiskers',
      subtitle: '+15% House Gold & +15% XP from critters',
      category: 'stat',
      tags: [],
      rarity: 'common',
      xpCost: 0,
      applyKey: 'stat_gold',
    },
  ];

  // Pick 3 distinct categories for meaningful choice
  const chosen: UpgradeCard[] = [];
  const usedKeys = new Set<string>();
  const usedCats = new Set<string>();

  for (let attempt = 0; attempt < 40 && chosen.length < 3; attempt++) {
    const pick = seededPick(pool, rng);
    if (usedKeys.has(pick.applyKey)) continue;
    if (attempt < 20 && usedCats.has(pick.category)) continue;
    // Cap split shot so it stays exciting not screen-breaking
    if (pick.applyKey === 'shot_split' && kitten.basicShotMods.splitCount >= 4) continue;
    chosen.push({ ...pick, id: `${pick.id}_${chosen.length}` });
    usedKeys.add(pick.applyKey);
    usedCats.add(pick.category);
  }
  return chosen;
}

export function applyDraftCard(kitten: KittenState, card: UpgradeCard): void {
  const key = card.applyKey;
  if (key === 'shot_dmg') {
    kitten.stats.attackDamage = Math.round(kitten.stats.attackDamage * 1.25);
    kitten.stats.armorShred += 3;
  } else if (key === 'shot_split') {
    kitten.basicShotMods.splitCount = Math.min(5, kitten.basicShotMods.splitCount + 1);
  } else if (key === 'shot_pierce') {
    kitten.basicShotMods.pierce += 1;
    kitten.stats.critChance = Math.min(0.85, kitten.stats.critChance + 0.15);
  } else if (key === 'shot_ricochet') {
    kitten.basicShotMods.ricochet += 1;
  } else if (key.startsWith('shot_tag:')) {
    const tag = key.split(':')[1] as StatusTag;
    kitten.basicShotMods.statusOnThird = tag;
    if (!kitten.activeTags.includes(tag)) kitten.activeTags.push(tag);
  } else if (key === 'p1_dmg') {
    kitten.powers[0].level += 1;
    kitten.powers[0].damageMult *= 1.3;
    kitten.powers[0].areaMult *= 1.1;
  } else if (key === 'p1_cd') {
    kitten.powers[0].level += 1;
    kitten.powers[0].cooldownMult = Math.max(0.35, kitten.powers[0].cooldownMult * 0.9);
    kitten.powers[0].damageMult *= 1.1;
  } else if (key === 'p2_dmg') {
    kitten.powers[1].level += 1;
    kitten.powers[1].damageMult *= 1.3;
    kitten.powers[1].areaMult *= 1.1;
  } else if (key === 'p2_cd') {
    kitten.powers[1].level += 1;
    kitten.powers[1].cooldownMult = Math.max(0.35, kitten.powers[1].cooldownMult * 0.9);
    kitten.powers[1].damageMult *= 1.1;
  } else if (key === 'combo_amp') {
    kitten.stats.comboDmgMult *= 1.3;
    kitten.stats.comboCdrRefund += 0.25;
  } else if (key === 'combo_melt') {
    kitten.stats.armorShred += 5;
    kitten.stats.shieldMult += 0.35;
  } else if (key === 'stat_spd') {
    kitten.stats.attackSpeed *= 1.2;
    kitten.stats.moveSpeed = Math.min(310, kitten.stats.moveSpeed + 15);
  } else if (key === 'stat_hp') {
    kitten.maxHp += 45;
    kitten.hp = kitten.maxHp;
    kitten.maxShield += 25;
    kitten.shield = kitten.maxShield;
    kitten.stats.lifesteal = Math.min(0.35, kitten.stats.lifesteal + 0.04);
  } else if (key === 'stat_crit') {
    kitten.stats.critChance = Math.min(0.85, kitten.stats.critChance + 0.1);
    kitten.stats.critMult += 0.3;
  } else if (key === 'stat_gold') {
    kitten.stats.goldBonus += 0.15;
    kitten.stats.xpBonus += 0.15;
  }
}

export function applyApexEvolution(kitten: KittenState, evo: ApexEvolutionDef): boolean {
  if ((kitten.bossEvolvesAvailable ?? 0) <= 0) return false;
  if (kitten.bankedXp < evo.cost) return false;
  if (kitten.purchasedApexIds.includes(evo.id)) return false;

  kitten.bossEvolvesAvailable = Math.max(0, (kitten.bossEvolvesAvailable ?? 0) - 1);
  kitten.bankedXp -= evo.cost;
  kitten.purchasedApexIds.push(evo.id);

  for (const tag of evo.tags) {
    if (!kitten.activeTags.includes(tag)) kitten.activeTags.push(tag);
  }

  if (evo.kind === 'power' && evo.powerId) {
    const slot = kitten.powers.find((p) => p.id === evo.powerId);
    if (slot) {
      slot.evolvedId = evo.id;
      slot.damageMult *= 1.45;
      slot.areaMult *= 1.2;
      slot.cooldownMult = Math.max(0.35, slot.cooldownMult * 0.9);
    }
  } else if (evo.id === 'combo_superconductor') {
    kitten.stats.comboDmgMult *= 1.6;
  } else if (evo.id === 'combo_nip_napalm') {
    kitten.stats.armorShred += 10;
    kitten.stats.comboDmgMult *= 1.4;
  } else if (evo.id === 'combo_pinball_paw') {
    kitten.stats.comboDmgMult *= 1.5;
  } else if (evo.id === 'combo_purr_reactor') {
    kitten.stats.comboDmgMult *= 1.45;
    kitten.stats.comboCdrRefund += 0.5;
  } else if (evo.id === 'shot_gatling_beans') {
    kitten.basicShotMods.gatlingApex = true;
    kitten.stats.attackSpeed *= 1.6;
    kitten.basicShotMods.splitCount = Math.min(5, kitten.basicShotMods.splitCount + 1);
    kitten.stats.critMult += 0.25;
  } else if (evo.id === 'shot_prismatic_paws') {
    kitten.basicShotMods.prismaticApex = true;
    kitten.basicShotMods.pierce += 2;
    kitten.basicShotMods.ricochet += 2;
  }
  return true;
}
