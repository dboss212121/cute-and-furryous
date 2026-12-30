import { TILE_SIZE } from '../src/game/constants';
import { GameEngine } from '../src/game/engine';
import { canPlaceTower } from '../src/game/pathfinding';
import { getTowerUpgradeCost, TOWER_DEFS, TOWER_LIST } from '../src/game/towers';
import type { PlayerInitConfig, TowerId } from '../src/game/types';
import { getAvailableApexForKitten, getStatTrainCost } from '../src/game/upgrades';

interface SimResult {
  label: string;
  clearedRound: number;
  failedRound: number | null;
  snapshots: Array<{
    round: number;
    timeSec: number;
    housePct: number;
    gold: number;
    avgLv: number;
    towers: number;
    combos: number;
    apexCount: number;
  }>;
}

function smartPlaceTowers(eng: GameEngine): void {
  const s = eng.state;
  const unlocked = TOWER_LIST.filter((id) => TOWER_DEFS[id].unlockRound <= s.round);
  if (unlocked.length === 0) return;

  // Prefer higher-tier newly unlocked synergy towers plus 1 cardboard fort
  const buildSpots: Array<{ gx: number; gy: number; dist: number }> = [];
  for (let gy = 1; gy < s.gridH - 1; gy++) {
    for (let gx = 1; gx < s.gridW - 1; gx++) {
      const d = Math.hypot(gx - s.coreGx, gy - s.coreGy);
      if (d >= 1.3 && d <= 4.2) buildSpots.push({ gx, gy, dist: d });
    }
  }
  buildSpots.sort((a, b) => a.dist - b.dist);

  // First try upgrading existing towers up to Lv5 (with Fusion!)
  for (const t of [...s.towers]) {
    if (t.level >= 5) continue;
    const cost = getTowerUpgradeCost(t.type, t.level);
    if (s.houseGold >= cost && s.towers.length >= 2) {
      const branch = t.level === 2 ? (t.gx % 2 === 0 ? 'A' : 'B') : undefined;
      const fuse = t.level === 4;
      eng.upgradeTower(t.id, branch, fuse);
    }
  }

  // Place new towers near the core in a cozy defensive ring
  const maxTowers = Math.min(12, 2 + Math.floor(s.round / 3.5));
  let guard = 0;
  while (s.towers.length < maxTowers && guard++ < 15) {
    const pickId: TowerId =
      s.towers.length === 0 && s.round >= 1
        ? 'scratching_post'
        : unlocked[Math.max(0, unlocked.length - 1 - (s.towers.length % Math.min(3, unlocked.length)))];
    const def = TOWER_DEFS[pickId];
    if (s.houseGold < def.cost) break;

    let placed = false;
    for (const sp of buildSpots) {
      const ok = canPlaceTower(
        s.gridW,
        s.gridH,
        sp.gx,
        sp.gy,
        s.coreGx,
        s.coreGy,
        s.spawns,
        s.obstacles,
        s.towers
      );
      if (ok.ok) {
        if (eng.placeTower(s.kittens[0].id, pickId, sp.gx, sp.gy).ok) {
          placed = true;
          break;
        }
      }
    }
    if (!placed) break;
  }
}

function smartPickUpgrades(eng: GameEngine): void {
  for (const k of eng.state.kittens) {
    while (k.pendingDrafts.length > 0) {
      const draft = k.pendingDrafts[0];
      const best =
        draft.find((c) => c.rarity === 'rare') ??
        draft.find((c) => c.category === 'shot' || c.category === 'combo') ??
        draft[0];
      eng.pickDraft(k.id, 0, best.id);
    }
    // Strictly 1 Boss Evolve per token earned!
    if ((k.bossEvolvesAvailable ?? 0) > 0) {
      const apexList = getAvailableApexForKitten(k);
      const affordable = apexList.find((evo) => k.bankedXp >= evo.cost);
      if (affordable) {
        eng.buyApex(k.id, affordable.id);
      }
    }
    // Train stats gently while keeping enough XP for next Boss Evolve
    const reserve = 65;
    const stats: Array<'dmg' | 'combo' | 'haste' | 'hp'> = ['dmg', 'combo', 'haste', 'hp'];
    let safety = 0;
    while (safety++ < 6) {
      const st = stats[safety % stats.length];
      const cost = getStatTrainCost(st, k.statTrainCounts[st]);
      if (k.bankedXp - cost >= reserve) {
        eng.trainStat(k.id, st);
      } else {
        break;
      }
    }
  }
}

function runSim(
  label: string,
  configs: PlayerInitConfig[],
  mode: 'skip' | 'lazy' | 'smart'
): SimResult {
  const eng = new GameEngine(configs, { startEra: 1, seed: 2026 });
  const snapshots: SimResult['snapshots'] = [];
  let failedRound: number | null = null;
  let clearedRound = 0;
  const dt = 0.05;

  for (let round = 1; round <= 50; round++) {
    if (mode === 'smart') {
      smartPickUpgrades(eng);
      smartPlaceTowers(eng);
    } else if (mode === 'lazy' && eng.state.towers.length < 1 && eng.state.houseGold >= 30) {
      eng.placeTower(eng.state.kittens[0].id, 'cardboard_fort', eng.state.coreGx - 2, eng.state.coreGy);
    }
    eng.forceStartNap();

    let waveTime = 0;
    const combosBefore = eng.state.totalCombos;
    while (eng.state.phase === 'nap' || eng.state.phase === 'night') {
      if (eng.state.phase === 'night') {
        waveTime += dt;
        for (const k of eng.state.kittens) {
          if (k.downed) continue;
          const target = eng.state.enemies[0];
          if (target) {
            const dx = target.x - k.x;
            const dy = target.y - k.y;
            const d = Math.hypot(dx, dy);
            if (d > 115) eng.setPlayerInput(k.id, dx / d, dy / d);
            else if (d < 65) eng.setPlayerInput(k.id, -dx / Math.max(1, d), -dy / Math.max(1, d));
            else eng.setPlayerInput(k.id, 0, 0);

            if (mode === 'smart') {
              if (k.powers[0].cooldownRemaining <= 0 && d < 185) eng.castPower(k.id, 0);
              if (k.powers[1].cooldownRemaining <= 0 && d < 200) eng.castPower(k.id, 1);
            }
          } else {
            const cx = (eng.state.coreGx + 0.5) * TILE_SIZE;
            const cy = (eng.state.coreGy + 0.5) * TILE_SIZE;
            eng.setPlayerInput(k.id, cx - k.x, cy - k.y);
          }
        }
      }
      eng.step(dt);
      if (waveTime > 150) {
        failedRound = round;
        break;
      }
    }

    if (eng.state.phase === 'defeat' || failedRound !== null) {
      failedRound = round;
      break;
    }

    clearedRound = round;
    if (round % 5 === 0 || round === 1) {
      const avgLv =
        eng.state.kittens.reduce((s, k) => s + k.level, 0) / eng.state.kittens.length;
      const apexCount = eng.state.kittens.reduce((s, k) => s + k.purchasedApexIds.length, 0);
      snapshots.push({
        round,
        timeSec: Math.round(waveTime * 10) / 10,
        housePct: Math.round((eng.state.houseHp / eng.state.houseMaxHp) * 100),
        gold: eng.state.houseGold,
        avgLv: Math.round(avgLv * 10) / 10,
        towers: eng.state.towers.length,
        combos: eng.state.totalCombos - combosBefore,
        apexCount,
      });
    }
    if (eng.state.phase === 'victory') break;
  }

  return { label, clearedRound, failedRound, snapshots };
}

const p1: PlayerInitConfig = { id: 'p1', name: 'Fuzzball', fur: 'calico', archetype: 'fuzzball', powers: ['yarn_nova', 'static_pounce'], isHost: true };
const p2: PlayerInitConfig = { id: 'p2', name: 'Purrnace', fur: 'tuxedo', archetype: 'purrnace', powers: ['hairball_mortar', 'catnip_cloud'] };
const p3: PlayerInitConfig = { id: 'p3', name: 'Scratchalot', fur: 'tabby', archetype: 'scratchalot', powers: ['mega_hiss', 'claw_flurry'] };
const p4: PlayerInitConfig = { id: 'p4', name: 'Captain3AM', fur: 'cosmic', archetype: 'captain3am', powers: ['zoomies_3am', 'laser_sweep'] };

const runs = [
  runSim('1P Skip-Everything', [p1], 'skip'),
  runSim('1P Lazy Play (1 Box, No Drafts)', [p1], 'lazy'),
  runSim('1P Smart Build', [p1], 'smart'),
  runSim('2P Combo Squad', [p1, p2], 'smart'),
  runSim('4P Combo Squad', [p1, p2, p3, p4], 'smart'),
];

for (const r of runs) {
  console.log(`\n=== ${r.label} | Cleared: R${r.clearedRound} ${r.failedRound ? `(FAILED R${r.failedRound})` : '(VICTORY!)'} ===`);
  console.log('Rnd | Time(s) | House% | Gold  | AvgLv | Towers | Combos | Apex');
  for (const sn of r.snapshots) {
    console.log(
      `${String(sn.round).padStart(3)} | ${String(sn.timeSec).padStart(7)} | ${String(sn.housePct + '%').padStart(6)} | ${String(sn.gold).padStart(5)} | ${String(sn.avgLv).padStart(5)} | ${String(sn.towers).padStart(6)} | ${String(sn.combos).padStart(6)} | ${String(sn.apexCount).padStart(4)}`
    );
  }
}
