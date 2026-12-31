import {
  FUR_PALETTES,
  getHomeRepairCost,
  getTowerRepairCost,
  HOME_AURA_RADIUS,
  TAG_META,
  TILE_SIZE,
} from './constants';
import { ENEMY_DEFS } from './enemies';
import { getEraDef } from './eras';
import { canPlaceTower } from './pathfinding';
import { POWER_DEFS } from './powers';
import { getEnemySprite, getKittenSprite, getScenerySprite, getTowerSprite, type SceneryId } from './sprites';
import { getTowerComputedStats, getTowerUpgradeCost, TOWER_DEFS, TOWER_FUSIONS } from './towers';
import type {
  EnemyState,
  EraId,
  GameState,
  KittenState,
  Projectile,
  StatusTag,
  TowerId,
  TowerState,
} from './types';

export interface CameraState {
  cx: number; // world px center X
  cy: number; // world px center Y
  zoom: number;
}

export interface RenderOptions {
  selectedTowerType: TowerId | null;
  selectedTowerUid: string | null;
  selectedHome?: boolean;
  hoverCell: { gx: number; gy: number } | null;
  localPlayerId: string;
}

export interface WorldTransform {
  scale: number;
  offsetX: number;
  offsetY: number;
  worldW: number;
  worldH: number;
}

export function getFitScale(
  state: GameState,
  canvasW: number,
  canvasH: number,
  topPad = 62,
  bottomPad = 104
): number {
  const worldW = state.gridW * TILE_SIZE;
  const worldH = state.gridH * TILE_SIZE;
  const availW = Math.max(120, canvasW - 14);
  const availH = Math.max(120, canvasH - topPad - bottomPad);
  return Math.min(availW / worldW, availH / worldH);
}

export function computeWorldTransform(
  state: GameState,
  canvasW: number,
  canvasH: number,
  topPad = 62,
  bottomPad = 104,
  camera?: CameraState | null
): WorldTransform {
  const worldW = state.gridW * TILE_SIZE;
  const worldH = state.gridH * TILE_SIZE;
  const fit = getFitScale(state, canvasW, canvasH, topPad, bottomPad);
  if (!camera) {
    const offsetX = (canvasW - worldW * fit) / 2;
    const offsetY = topPad + (Math.max(120, canvasH - topPad - bottomPad) - worldH * fit) / 2;
    return { scale: fit, offsetX, offsetY, worldW, worldH };
  }
  const scale = camera.zoom;
  const viewMidY = topPad + Math.max(120, canvasH - topPad - bottomPad) / 2;
  const offsetX = canvasW / 2 - camera.cx * scale;
  const offsetY = viewMidY - camera.cy * scale;
  return { scale, offsetX, offsetY, worldW, worldH };
}

function tileHash(x: number, y: number, seed = 1): number {
  let h = (x * 374761393 + y * 668265263 + seed * 1442695041) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  canvasW: number,
  canvasH: number,
  t: WorldTransform,
  opts: RenderOptions
): void {
  const eraDef = getEraDef(state.era);
  const now = performance.now() / 1000;

  ctx.save();
  // Rich outer backdrop gradient
  const bgGrad = ctx.createRadialGradient(
    canvasW * 0.5,
    canvasH * 0.45,
    Math.min(canvasW, canvasH) * 0.1,
    canvasW * 0.5,
    canvasH * 0.5,
    Math.max(canvasW, canvasH) * 0.78
  );
  bgGrad.addColorStop(0, eraDef.theme.wall);
  bgGrad.addColorStop(1, eraDef.theme.bg);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Rich 16-bit Era scenery framing the playable arena!
  drawEraScenery(ctx, state, canvasW, canvasH, t, now);

  // Subtle decorative stars/fireflies in outer margin at night
  if (state.phase === 'night' || state.phase === 'nap') {
    for (let i = 0; i < 18; i++) {
      const fx = ((tileHash(i, 7, state.era) * canvasW) + Math.sin(now * 0.7 + i) * 14) % canvasW;
      const fy = ((tileHash(i, 13, state.era) * canvasH) + Math.cos(now * 0.9 + i * 1.3) * 10) % canvasH;
      const alpha = 0.25 + 0.35 * Math.abs(Math.sin(now * 2 + i));
      ctx.fillStyle = `rgba(253, 230, 138, ${alpha})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 1.5 + (i % 2) * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.translate(t.offsetX, t.offsetY);
  ctx.scale(t.scale, t.scale);

  // Soft arena drop shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  roundRect(ctx, -10, -6, t.worldW + 24, t.worldH + 24, 22);
  ctx.fill();
  ctx.restore();

  // Outer frame styled per Era
  drawArenaFrame(ctx, state.era, t.worldW, t.worldH, eraDef);

  // Era-textured floor tiles
  drawFloorTiles(ctx, state, eraDef);

  // Show 2-tile doorway no-build buffer zones when placing a tower during Day
  const activeKeySet = new Set(state.spawns.map((s) => `${s.x},${s.y}`));
  const pool = state.spawnPool ?? state.spawns;
  if (state.phase === 'day' && opts.selectedTowerType) {
    ctx.save();
    for (let gy = 0; gy < state.gridH; gy++) {
      for (let gx = 0; gx < state.gridW; gx++) {
        if (pool.some((s) => Math.max(Math.abs(s.x - gx), Math.abs(s.y - gy)) <= 1)) {
          ctx.fillStyle = 'rgba(244, 63, 94, 0.14)';
          ctx.fillRect(gx * TILE_SIZE + 2, gy * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4);
        }
      }
    }
    ctx.restore();
  }

  // Inactive spawn pool doors (dim dashed frames during Day so players plan choke points!)
  if (state.phase === 'day') {
    for (const s of pool) {
      if (activeKeySet.has(`${s.x},${s.y}`)) continue;
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.42)';
      ctx.lineWidth = 1.8;
      ctx.setLineDash([4, 4]);
      roundRect(ctx, s.x * TILE_SIZE + 4, s.y * TILE_SIZE + 4, TILE_SIZE - 8, TILE_SIZE - 8, 8);
      ctx.stroke();
      ctx.fillStyle = 'rgba(254, 243, 199, 0.45)';
      ctx.font = 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DOOR', (s.x + 0.5) * TILE_SIZE, (s.y + 0.5) * TILE_SIZE);
      ctx.restore();
    }
  }

  // Active Spawn doorways with pulsing inward arrows
  for (const s of state.spawns) {
    drawSpawnDoorway(ctx, state, s.x, s.y, now);
  }

  // Obstacles (cozy era props)
  for (const o of state.obstacles) {
    drawObstacleProp(ctx, state.era, o.x, o.y, eraDef.theme.wall);
  }

  // Build hover ghost during Day
  if (state.phase === 'day' && opts.selectedTowerType && opts.hoverCell) {
    const { gx, gy } = opts.hoverCell;
    const def = TOWER_DEFS[opts.selectedTowerType];
    const check = canPlaceTower(
      state.gridW,
      state.gridH,
      gx,
      gy,
      state.coreGx,
      state.coreGy,
      pool,
      state.obstacles,
      state.towers
    );
    const affordable = state.houseGold >= def.cost;
    const ok = check.ok && affordable;
    const cx = (gx + 0.5) * TILE_SIZE;
    const cy = (gy + 0.5) * TILE_SIZE;

    if (def.baseRange > 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, def.baseRange, 0, Math.PI * 2);
      ctx.fillStyle = ok ? 'rgba(74,222,128,0.14)' : 'rgba(244,63,94,0.14)';
      ctx.fill();
      ctx.strokeStyle = ok ? 'rgba(74,222,128,0.65)' : 'rgba(244,63,94,0.65)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.fillStyle = ok ? 'rgba(74,222,128,0.34)' : 'rgba(244,63,94,0.38)';
    roundRect(ctx, gx * TILE_SIZE + 2, gy * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4, 8);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    drawTowerGraphic(ctx, opts.selectedTowerType, cx, cy, 0, 1, null, null, now);
    ctx.globalAlpha = 1;
  }

  // Synergy Links between compatible towers
  for (const link of state.synergyLinks) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(link.ax, link.ay);
    ctx.lineTo(link.bx, link.by);
    ctx.strokeStyle = link.color;
    ctx.lineWidth = link.active ? 5 : 2.8;
    ctx.globalAlpha = link.active ? 0.9 : 0.5 + Math.sin(now * 4) * 0.22;
    ctx.setLineDash(link.active ? [] : [7, 5]);
    ctx.lineDashOffset = -now * 24;
    ctx.stroke();

    // Traveling spark dot on active fusion link
    if (link.active) {
      const f = (now * 0.9) % 1;
      const px = link.ax + (link.bx - link.ax) * f;
      const py = link.ay + (link.by - link.ay) * f;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Hazards
  for (const h of state.hazards) {
    const alpha = Math.min(0.45, (h.life / h.maxLife) * 0.5);
    ctx.save();
    const grad = ctx.createRadialGradient(h.x, h.y, h.radius * 0.15, h.x, h.y, h.radius);
    grad.addColorStop(0, hexAlpha(h.color, alpha * 1.15));
    grad.addColorStop(1, hexAlpha(h.color, alpha * 0.25));
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = hexAlpha(h.color, Math.min(0.9, alpha * 2.1));
    ctx.lineWidth = h.isVortex ? 3.2 : 1.8;
    if (h.isVortex) {
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -now * 60;
    }
    ctx.stroke();
    ctx.restore();
  }

  // House Core (Sam & Maya sleeping under cozy era home!)
  drawHouseCore(ctx, state, eraDef, now, Boolean(opts.selectedHome));

  // Selected tower range ring
  if (opts.selectedTowerUid) {
    const sel = state.towers.find((tw) => tw.id === opts.selectedTowerUid);
    if (sel) {
      const st = getTowerComputedStats(sel);
      ctx.beginPath();
      ctx.arc(sel.x, sel.y, st.range, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(253, 224, 71, 0.1)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 5]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  // Towers (with Day upgrade/fuse/repair call-out arrows!)
  for (const tw of state.towers) {
    const canUp =
      state.phase === 'day' &&
      tw.level < 5 &&
      state.houseGold >= getTowerUpgradeCost(tw.type, tw.level);
    const canFuse =
      canUp &&
      tw.level === 4 &&
      state.synergyLinks.some((l) => l.aId === tw.id || l.bId === tw.id);
    const needsFix =
      state.phase === 'day' &&
      tw.hp < tw.maxHp * 0.95 &&
      state.houseGold >= getTowerRepairCost(TOWER_DEFS[tw.type].cost, tw.hp, tw.maxHp);
    drawTower(ctx, tw, opts.selectedTowerUid === tw.id, canUp, canFuse, needsFix, now);
  }

  // XP Orbs (sparkling gems)
  for (const orb of state.xpOrbs) {
    const bob = Math.sin(now * 6 + orb.x) * 2.5;
    ctx.save();
    ctx.translate(orb.x, orb.y + bob);
    ctx.fillStyle = 'rgba(56,189,248,0.28)';
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 6);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Boss Telegraph Rings (under enemies)
  for (const e of state.enemies) {
    if (e.telegraphTimer > 0) {
      const prog = 1 - e.telegraphTimer / Math.max(0.01, e.telegraphMax);
      ctx.save();
      ctx.beginPath();
      ctx.arc(e.telegraphX, e.telegraphY, e.telegraphRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239,68,68,0.18)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.8;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(e.telegraphX, e.telegraphY, e.telegraphRadius * prog, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239,68,68,0.34)';
      ctx.fill();

      ctx.fillStyle = '#fecaca';
      ctx.font = 'bold 11px system-ui';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DODGE!', e.telegraphX, e.telegraphY);
      ctx.restore();
    }
  }

  // Enemies
  for (const e of state.enemies) {
    drawEnemy(ctx, e, now);
  }

  // Kittens
  for (const k of state.kittens) {
    drawKitten(ctx, k, k.id === opts.localPlayerId, state.phase === 'nap', now);
  }

  // Beams (layered glow)
  for (const b of state.beams) {
    const a = b.life / b.maxLife;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = a * 0.4;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = b.width * 2.2;
    ctx.stroke();

    ctx.globalAlpha = a;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(1.5, b.width * 0.5);
    ctx.stroke();
    ctx.restore();
  }

  // Projectiles
  for (const p of state.projectiles) {
    drawProjectile(ctx, p, now);
  }

  // Particles
  for (const pt of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cozy lighting atmosphere overlay
  const coreX = (state.coreGx + 0.5) * TILE_SIZE;
  const coreY = (state.coreGy + 0.5) * TILE_SIZE;
  if (state.phase === 'day') {
    const sunGrad = ctx.createLinearGradient(0, 0, t.worldW, t.worldH);
    sunGrad.addColorStop(0, 'rgba(255, 244, 214, 0.12)');
    sunGrad.addColorStop(0.55, 'rgba(255, 244, 214, 0)');
    sunGrad.addColorStop(1, 'rgba(30, 20, 45, 0.08)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, t.worldW, t.worldH);
    // Gentle sunlit dust motes
    for (let i = 0; i < 8; i++) {
      const mx = (tileHash(i, 3, state.era) * t.worldW + now * (8 + (i % 3) * 4)) % t.worldW;
      const my = (tileHash(i, 11, state.era) * t.worldH + Math.sin(now * 0.8 + i) * 14 + t.worldH) % t.worldH;
      ctx.fillStyle = 'rgba(255, 248, 220, 0.25)';
      ctx.beginPath();
      ctx.arc(mx, my, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Twilight overlay with warm radial lantern cutout around Sam & Maya's bed
    ctx.fillStyle = state.phase === 'nap' ? 'rgba(20, 14, 48, 0.42)' : eraDef.theme.nightTint;
    ctx.fillRect(0, 0, t.worldW, t.worldH);

    const lantern = ctx.createRadialGradient(coreX, coreY, 18, coreX, coreY, 145);
    lantern.addColorStop(0, 'rgba(255, 226, 150, 0.28)');
    lantern.addColorStop(0.55, 'rgba(255, 210, 120, 0.09)');
    lantern.addColorStop(1, 'rgba(255, 210, 120, 0)');
    ctx.fillStyle = lantern;
    ctx.beginPath();
    ctx.arc(coreX, coreY, 145, 0, Math.PI * 2);
    ctx.fill();
  }

  // Floating texts
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.4);
    ctx.font = `900 ${f.size}px system-ui, sans-serif`;
    ctx.lineWidth = 3.8;
    ctx.strokeStyle = '#18181b';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }

  ctx.restore();

  // Screen-space Night awareness HUD: offscreen Home/Boss arrows + corner Mini-Map
  if (state.phase === 'night') {
    drawOffscreenIndicators(ctx, state, canvasW, canvasH, t, now);
    drawMiniMap(ctx, state, canvasW, canvasH, t, opts.localPlayerId, now);
  }
}

function drawEraScenery(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  canvasW: number,
  canvasH: number,
  t: WorldTransform,
  now: number
) {
  const arenaX = t.offsetX - 18 * t.scale;
  const arenaY = t.offsetY - 18 * t.scale;
  const arenaR = t.offsetX + (t.worldW + 18) * t.scale;
  const arenaB = t.offsetY + (t.worldH + 18) * t.scale;
  const leftW = Math.max(0, arenaX);
  const rightX = arenaR;
  const rightW = Math.max(0, canvasW - arenaR);
  const topH = Math.max(0, arenaY);
  const botY = arenaB;
  const botH = Math.max(0, canvasH - arenaB);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1. Rich Full-Screen Layered Backdrop Ground/Sky per Era
  if (state.era === 1) {
    // Warm brick alley courtyard across entire screen + cobblestone lower ground
    const bh = 24;
    const bw = 48;
    const wallSplit = Math.max(canvasH * 0.42, topH + 30);
    for (let y = 0; y < canvasH; y += bh) {
      const off = (Math.floor(y / bh) % 2) * (bw / 2);
      const isWall = y < wallSplit;
      for (let x = -bw; x < canvasW + bw; x += bw) {
        const h = tileHash(x, y, 11);
        ctx.fillStyle = isWall
          ? h > 0.7 ? '#7c4d35' : h > 0.35 ? '#6d432e' : '#5f3926'
          : h > 0.65 ? '#57534e' : h > 0.3 ? '#4c4844' : '#44403c';
        ctx.fillRect(x + off, y, bw - 2, bh - 2);
      }
    }
    // Cozy Alley Deli glowing warm strip at top if room
    if (topH > 22) {
      ctx.fillStyle = '#fef08a';
      ctx.globalAlpha = 0.25;
      ctx.fillRect(canvasW * 0.14, 0, canvasW * 0.72, Math.min(34, topH));
      ctx.globalAlpha = 1;
    }
  } else if (state.era === 2) {
    // Vibrant multi-toned emerald forest meadow filling the ENTIRE screen!
    const grad = ctx.createLinearGradient(0, 0, 0, canvasH);
    grad.addColorStop(0, '#14532d');
    grad.addColorStop(0.22, '#166534');
    grad.addColorStop(0.75, '#15803d');
    grad.addColorStop(1, '#14532d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Dithered meadow grass patches across the whole screen
    const tile = 32;
    for (let y = 0; y < canvasH; y += tile) {
      for (let x = 0; x < canvasW; x += tile) {
        const h = tileHash(x, y, 22);
        if (h > 0.55) {
          ctx.fillStyle = h > 0.8 ? 'rgba(74, 222, 128, 0.22)' : 'rgba(34, 197, 94, 0.16)';
          ctx.fillRect(x, y, tile, tile);
        } else if (h < 0.18) {
          ctx.fillStyle = 'rgba(134, 239, 172, 0.25)';
          ctx.fillRect(x + 8, y + 12, 3, 7);
          ctx.fillRect(x + 13, y + 10, 3, 9);
        }
      }
    }

    // Continuous winding sparkling blue river curving across the FULL lower/side background!
    ctx.save();
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-40, canvasH * 0.78);
    ctx.bezierCurveTo(
      canvasW * 0.28,
      canvasH * 0.64,
      canvasW * 0.68,
      canvasH * 0.94,
      canvasW + 40,
      canvasH * 0.8
    );
    ctx.strokeStyle = '#92400e'; // sandy bank
    ctx.lineWidth = 68;
    ctx.stroke();
    ctx.strokeStyle = '#0284c7'; // deep water
    ctx.lineWidth = 54;
    ctx.stroke();
    ctx.strokeStyle = '#38bdf8'; // bright current
    ctx.lineWidth = 34;
    ctx.stroke();
    // Animated water shimmer ripples
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.65)';
    ctx.lineWidth = 3;
    ctx.setLineDash([16, 26]);
    ctx.lineDashOffset = -now * 28;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  } else if (state.era === 3) {
    // Rich twilight sunset-to-plum parking lot across full screen
    const grad = ctx.createLinearGradient(0, 0, 0, canvasH);
    grad.addColorStop(0, '#7e22ce');
    grad.addColorStop(0.28, '#4c1d95');
    grad.addColorStop(0.55, '#3b3348');
    grad.addColorStop(1, '#2d2638');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Asphalt speckles
    for (let i = 0; i < 90; i++) {
      const sx = tileHash(i, 3, 33) * canvasW;
      const sy = tileHash(i, 9, 33) * canvasH;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(Math.round(sx), Math.round(sy), 3, 3);
    }
    // Painted yellow parking stripes across ALL margins
    ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
    for (let y = 80; y < canvasH - 40; y += 78) {
      if (leftW > 20) ctx.fillRect(8, y, Math.min(96, leftW - 16), 5);
      if (rightW > 20) ctx.fillRect(rightX + 8, y, Math.min(96, rightW - 16), 5);
    }
    for (let x = 30; x < canvasW - 30; x += 90) {
      if (topH > 20) ctx.fillRect(x, 8, 5, Math.min(48, topH - 12));
      if (botH > 20) ctx.fillRect(x, botY + 8, 5, Math.min(48, botH - 12));
    }
    // Cute retro neon accent strip glow along top
    ctx.fillStyle = 'rgba(244, 114, 182, 0.22)';
    ctx.fillRect(0, 0, canvasW, Math.min(28, canvasH * 0.08));
  } else if (state.era === 4) {
    // Cozy warm red-brick basement walls + warm wood wainscoting
    const bh = 22;
    const bw = 44;
    for (let y = 0; y < canvasH; y += bh) {
      const off = (Math.floor(y / bh) % 2) * (bw / 2);
      for (let x = -bw; x < canvasW + bw; x += bw) {
        const h = tileHash(x, y, 44);
        ctx.fillStyle = h > 0.7 ? '#63384a' : h > 0.35 ? '#552f40' : '#4a2736';
        ctx.fillRect(x + off, y, bw - 2, bh - 2);
      }
    }
    // Diagonal soft moon/sun window shafts
    ctx.save();
    ctx.fillStyle = state.phase === 'day' ? 'rgba(254, 243, 199, 0.14)' : 'rgba(147, 197, 253, 0.12)';
    ctx.beginPath();
    ctx.moveTo(canvasW * 0.2, 0);
    ctx.lineTo(canvasW * 0.32, 0);
    ctx.lineTo(canvasW * 0.45, canvasH);
    ctx.lineTo(canvasW * 0.25, canvasH);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(canvasW * 0.68, 0);
    ctx.lineTo(canvasW * 0.8, 0);
    ctx.lineTo(canvasW * 0.92, canvasH);
    ctx.lineTo(canvasW * 0.72, canvasH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Era 5: Bright storybook sunny clover meadow + rolling hills!
    const grad = ctx.createLinearGradient(0, 0, 0, canvasH);
    grad.addColorStop(0, '#38bdf8');
    grad.addColorStop(0.14, '#22c55e');
    grad.addColorStop(0.55, '#16a34a');
    grad.addColorStop(1, '#15803d');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    // Rolling pixel hills along top horizon
    ctx.fillStyle = '#4ade80';
    for (let x = -40; x < canvasW + 120; x += 150) {
      ctx.beginPath();
      ctx.ellipse(x + 60, Math.min(82, topH + 30), 115, 58, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Garden clover tufts & tiny daisies across full screen
    for (let i = 0; i < 85; i++) {
      const gx = tileHash(i, 4, 55) * canvasW;
      const gy = tileHash(i, 8, 55) * canvasH;
      if (gx > arenaX && gx < arenaR && gy > arenaY && gy < arenaB) continue;
      ctx.fillStyle = i % 4 === 0 ? '#fef08a' : i % 5 === 0 ? '#fda4af' : 'rgba(187, 247, 208, 0.35)';
      ctx.fillRect(Math.round(gx), Math.round(gy), i % 4 === 0 ? 4 : 3, i % 4 === 0 ? 4 : 6);
    }
  }

  // 2. Helper to stamp crisp 16-bit scenery props around ALL 4 margins without overlapping arena
  const place = (id: SceneryId, x: number, y: number, scale = 1.25, glowColor?: string) => {
    const spr = getScenerySprite(id);
    const w = spr.width * scale;
    const h = spr.height * scale;
    // Allow subtle edge overlap only at extreme corners outside actual floor
    if (
      x + w * 0.25 > arenaX + 8 &&
      x - w * 0.25 < arenaR - 8 &&
      y + h * 0.25 > arenaY + 8 &&
      y - h * 0.25 < arenaB - 8
    ) {
      return;
    }
    if (glowColor) {
      const pulse = 0.28 + Math.sin(now * 4 + x) * 0.08;
      const g = ctx.createRadialGradient(x, y - h * 0.15, 4, x, y - h * 0.15, w * 1.5);
      g.addColorStop(0, hexAlpha(glowColor, state.phase === 'night' ? pulse * 1.85 : pulse * 0.8));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - h * 0.15, w * 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(Math.round(x - w * 0.38), Math.round(y + h * 0.34), Math.round(w * 0.76), 7);
    ctx.drawImage(spr, Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h));
  };

  // Ring ALL 4 margins with lush Era-curated props!
  if (state.era === 1) {
    if (leftW > 40) {
      place('streetlamp', leftW * 0.65, canvasH * 0.22, 1.35, '#fde047');
      place('dumpster', leftW * 0.42, canvasH * 0.42, 1.45);
      place('trashbag', leftW * 0.7, canvasH * 0.56, 1.15);
      place('crate', leftW * 0.42, canvasH * 0.72, 1.3);
    }
    if (rightW > 40) {
      place('dumpster', rightX + rightW * 0.56, canvasH * 0.26, 1.4);
      place('crate', rightX + rightW * 0.42, canvasH * 0.48, 1.3);
      place('streetlamp', rightX + rightW * 0.36, canvasH * 0.68, 1.35, '#fde047');
      place('trashbag', rightX + rightW * 0.68, canvasH * 0.76, 1.1);
    }
    if (topH > 46) {
      for (let x = 60; x < canvasW - 60; x += 150) {
        place(x % 300 === 60 ? 'streetlamp' : 'crate', x, topH * 0.58, 1.05, x % 300 === 60 ? '#fde047' : undefined);
      }
    }
    if (botH > 50) {
      for (let x = 80; x < canvasW - 80; x += 170) {
        place(x % 340 === 80 ? 'dumpster' : 'trashbag', x, botY + botH * 0.42, 1.1);
      }
    }
  } else if (state.era === 2) {
    // Dense 16-bit pine & oak forest framing EVERY visible side (desktop AND mobile portrait!)
    if (leftW > 36) {
      place('pine_tree', leftW * 0.22, canvasH * 0.16, 1.75);
      place('oak_tree', leftW * 0.68, canvasH * 0.25, 1.65);
      place('pine_tree', leftW * 0.28, canvasH * 0.4, 1.7);
      place('boulder', leftW * 0.72, canvasH * 0.47, 1.3);
      place('campfire', leftW * 0.55, canvasH * 0.58, 1.35, '#fb923c');
      place('wildflower', leftW * 0.22, canvasH * 0.64, 1.25);
      place('oak_tree', leftW * 0.36, canvasH * 0.82, 1.65);
      place('pine_tree', leftW * 0.72, canvasH * 0.86, 1.55);
    }
    if (rightW > 36) {
      place('oak_tree', rightX + rightW * 0.3, canvasH * 0.18, 1.7);
      place('pine_tree', rightX + rightW * 0.74, canvasH * 0.24, 1.8);
      place('wildflower', rightX + rightW * 0.28, canvasH * 0.4, 1.2);
      place('pine_tree', rightX + rightW * 0.64, canvasH * 0.48, 1.7);
      place('boulder', rightX + rightW * 0.32, canvasH * 0.6, 1.3);
      place('oak_tree', rightX + rightW * 0.7, canvasH * 0.74, 1.7);
      place('pine_tree', rightX + rightW * 0.3, canvasH * 0.86, 1.6);
    }
    // Top treeline canopy (huge visual boost on mobile portrait!)
    if (topH > 40) {
      for (let x = 24; x < canvasW - 10; x += 68) {
        const usePine = Math.floor(x / 68) % 2 === 0;
        place(usePine ? 'pine_tree' : 'oak_tree', x, Math.max(24, topH * 0.48), topH > 95 ? 1.5 : 1.15);
      }
      if (topH > 105) {
        place('wildflower', canvasW * 0.25, topH * 0.8, 1.15);
        place('boulder', canvasW * 0.72, topH * 0.78, 1.15);
      }
    }
    // Bottom forest bank & campfire (fills bottom on mobile portrait!)
    if (botH > 45) {
      for (let x = 30; x < canvasW - 10; x += 78) {
        const idx = Math.floor(x / 78);
        place(
          idx % 3 === 0 ? 'pine_tree' : idx % 3 === 1 ? 'oak_tree' : 'wildflower',
          x,
          botY + Math.min(botH * 0.45, 58),
          1.25
        );
      }
      if (botH > 110) {
        place('campfire', canvasW * 0.5, botY + botH * 0.46, 1.3, '#fb923c');
      }
    }
  } else if (state.era === 3) {
    if (leftW > 40) {
      place('streetlamp', leftW * 0.72, canvasH * 0.18, 1.35, '#fde047');
      place('retro_car_red', leftW * 0.44, canvasH * 0.36, 1.6);
      place('shopping_cart', leftW * 0.6, canvasH * 0.56, 1.25);
      place('retro_car_teal', leftW * 0.44, canvasH * 0.74, 1.6);
    }
    if (rightW > 40) {
      place('retro_car_teal', rightX + rightW * 0.54, canvasH * 0.28, 1.6);
      place('streetlamp', rightX + rightW * 0.28, canvasH * 0.46, 1.35, '#fde047');
      place('retro_car_red', rightX + rightW * 0.56, canvasH * 0.64, 1.6);
      place('shopping_cart', rightX + rightW * 0.34, canvasH * 0.78, 1.25);
    }
    if (topH > 50) {
      for (let x = 70; x < canvasW - 60; x += 150) {
        place(x % 300 === 70 ? 'retro_car_red' : 'retro_car_teal', x, topH * 0.56, 1.2);
      }
    }
    if (botH > 55) {
      for (let x = 80; x < canvasW - 70; x += 160) {
        place(x % 320 === 80 ? 'shopping_cart' : 'streetlamp', x, botY + botH * 0.42, 1.15, x % 320 !== 80 ? '#fde047' : undefined);
      }
    }
  } else if (state.era === 4) {
    if (leftW > 40) {
      place('window_moon', leftW * 0.48, canvasH * 0.22, 1.4, '#93c5fd');
      place('bookshelf', leftW * 0.5, canvasH * 0.45, 1.5);
      place('floor_lamp', leftW * 0.76, canvasH * 0.62, 1.35, '#fde047');
      place('radiator', leftW * 0.42, canvasH * 0.76, 1.25);
    }
    if (rightW > 40) {
      place('window_moon', rightX + rightW * 0.52, canvasH * 0.22, 1.4, '#93c5fd');
      place('monstera', rightX + rightW * 0.44, canvasH * 0.44, 1.4);
      place('bookshelf', rightX + rightW * 0.58, canvasH * 0.68, 1.45);
      place('floor_lamp', rightX + rightW * 0.28, canvasH * 0.72, 1.35, '#fde047');
    }
    if (topH > 48) {
      for (let x = 70; x < canvasW - 60; x += 140) {
        place(x % 280 === 70 ? 'window_moon' : 'bookshelf', x, topH * 0.54, 1.05, x % 280 === 70 ? '#93c5fd' : undefined);
      }
    }
    if (botH > 50) {
      for (let x = 70; x < canvasW - 60; x += 160) {
        place(x % 320 === 70 ? 'monstera' : 'radiator', x, botY + botH * 0.42, 1.1);
      }
    }
  } else {
    if (leftW > 36) {
      place('apple_tree', leftW * 0.44, canvasH * 0.22, 1.65);
      place('hedge', leftW * 0.56, canvasH * 0.44, 1.3);
      place('flowerbed', leftW * 0.46, canvasH * 0.58, 1.3);
      place('mailbox', leftW * 0.68, canvasH * 0.74, 1.3);
    }
    if (rightW > 36) {
      place('apple_tree', rightX + rightW * 0.56, canvasH * 0.22, 1.65);
      place('birdbath', rightX + rightW * 0.44, canvasH * 0.44, 1.35);
      place('flowerbed', rightX + rightW * 0.56, canvasH * 0.58, 1.3);
      place('hedge', rightX + rightW * 0.48, canvasH * 0.74, 1.3);
    }
    if (topH > 42) {
      for (let x = 40; x < canvasW - 30; x += 84) {
        place(Math.floor(x / 84) % 2 === 0 ? 'apple_tree' : 'hedge', x, topH * 0.52, 1.2);
      }
    }
    if (botH > 48) {
      for (let x = 50; x < canvasW - 40; x += 100) {
        place(Math.floor(x / 100) % 2 === 0 ? 'flowerbed' : 'apple_tree', x, botY + botH * 0.42, 1.15);
      }
    }
  }

  ctx.restore();
}

function drawArenaFrame(
  ctx: CanvasRenderingContext2D,
  era: EraId,
  worldW: number,
  worldH: number,
  eraDef: ReturnType<typeof getEraDef>
) {
  ctx.fillStyle = eraDef.theme.wall;
  roundRect(ctx, -14, -14, worldW + 28, worldH + 28, 20);
  ctx.fill();
  ctx.strokeStyle = eraDef.theme.border;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  if (era === 1) {
    // Packing tape strips on cardboard corners
    ctx.fillStyle = 'rgba(253, 230, 138, 0.5)';
    ctx.fillRect(-10, worldH * 0.42, 10, 44);
    ctx.fillRect(worldW, worldH * 0.42, 10, 44);
    ctx.fillRect(worldW * 0.45, -10, 48, 10);
    ctx.fillRect(worldW * 0.45, worldH, 48, 10);
  } else if (era === 2) {
    // Blue tarp grommets
    for (let x = 20; x < worldW; x += 64) {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(x, -7, 3, 0, Math.PI * 2);
      ctx.arc(x, worldH + 7, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (era === 5) {
    // Cute white picket fence posts along top & bottom!
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1;
    for (let x = 14; x < worldW - 8; x += 28) {
      roundRect(ctx, x, -16, 10, 14, 2);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, x, worldH + 2, 10, 14, 2);
      ctx.fill();
      ctx.stroke();
    }
  }
}

function drawFloorTiles(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  eraDef: ReturnType<typeof getEraDef>
) {
  for (let y = 0; y < state.gridH; y++) {
    for (let x = 0; x < state.gridW; x++) {
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;
      const h = tileHash(x, y, state.era);
      ctx.fillStyle = (x + y) % 2 === 0 ? eraDef.theme.tileA : eraDef.theme.tileB;
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);

      // Era-specific surface texture details (very light!)
      if (state.era === 1) {
        // Subtle corrugated cardboard ridges
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(px, py + 12, TILE_SIZE, 2);
        ctx.fillRect(px, py + 28, TILE_SIZE, 2);
        if (h > 0.85) {
          ctx.fillStyle = 'rgba(253,230,138,0.18)';
          ctx.fillRect(px + 8, py + 18, 22, 7);
        }
      } else if (state.era === 2) {
        // Grass blades & pebbles
        if (h < 0.35) {
          ctx.strokeStyle = 'rgba(134, 239, 172, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px + 12, py + 28);
          ctx.lineTo(px + 10, py + 22);
          ctx.moveTo(px + 15, py + 28);
          ctx.lineTo(px + 17, py + 21);
          ctx.stroke();
        } else if (h > 0.82) {
          ctx.fillStyle = 'rgba(226,232,240,0.22)';
          ctx.beginPath();
          ctx.ellipse(px + 28, py + 32, 4.5, 2.5, 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (state.era === 3) {
        // Parking lot asphalt specks & center yellow dashes
        if (h > 0.65) {
          ctx.fillStyle = 'rgba(255,255,255,0.08)';
          ctx.fillRect(px + h * 34, py + ((h * 17) % 1) * 34, 3, 3);
        }
        if (y === Math.floor(state.gridH / 2) && x % 2 === 0) {
          ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
          ctx.fillRect(px + 6, py + TILE_SIZE / 2 - 2, TILE_SIZE - 12, 4);
        }
      } else if (state.era === 4) {
        // Warm wood plank seams
        ctx.fillStyle = 'rgba(0,0,0,0.09)';
        ctx.fillRect(px, py + 15, TILE_SIZE, 1.5);
        ctx.fillRect(px, py + 31, TILE_SIZE, 1.5);
        if (Math.abs(x - state.coreGx) <= 1 && Math.abs(y - state.coreGy) <= 1) {
          // Cozy woven rug under Sam & Maya's bed
          ctx.fillStyle = 'rgba(139, 92, 246, 0.2)';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      } else {
        // Lush lawn tufts & stone garden path toward the house
        if (x === state.coreGx || y === state.coreGy) {
          ctx.fillStyle = 'rgba(226,232,240,0.18)';
          roundRect(ctx, px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12, 10);
          ctx.fill();
        } else if (h < 0.28) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.25)';
          ctx.beginPath();
          ctx.arc(px + 14 + h * 30, py + 18 + h * 40, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (state.phase === 'day') {
        ctx.strokeStyle = 'rgba(255,255,255,0.075)';
        ctx.lineWidth = 1;
        ctx.strokeRect(px, py, TILE_SIZE, TILE_SIZE);
      }
    }
  }
}

function drawSpawnDoorway(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  gx: number,
  gy: number,
  now: number
) {
  const sx = (gx + 0.5) * TILE_SIZE;
  const sy = (gy + 0.5) * TILE_SIZE;
  const pulse = 0.55 + Math.sin(now * 4.5) * 0.25;
  let dx = 0;
  let dy = 0;
  if (gx === 0) dx = 1;
  else if (gx === state.gridW - 1) dx = -1;
  else if (gy === 0) dy = 1;
  else if (gy === state.gridH - 1) dy = -1;
  else dx = gx < state.coreGx ? 1 : -1;

  ctx.save();
  ctx.fillStyle = `rgba(244, 63, 94, ${state.phase === 'night' ? 0.36 : 0.26})`;
  roundRect(ctx, gx * TILE_SIZE + 2, gy * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4, 9);
  ctx.fill();
  ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Animated inward chevron rotated for all 4 edges!
  const bob = Math.sin(now * 6) * 3;
  ctx.save();
  ctx.translate(sx + dx * bob, sy + dy * bob);
  ctx.rotate(Math.atan2(dy, dx));
  ctx.strokeStyle = '#ffe4e6';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, -6);
  ctx.lineTo(3, 0);
  ctx.lineTo(-5, 6);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#fecdd3';
  ctx.font = '900 8px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('IN!', sx, sy + (dy === -1 ? -13 : 15));
  ctx.restore();
}

function drawObstacleProp(
  ctx: CanvasRenderingContext2D,
  era: EraId,
  gx: number,
  gy: number,
  wallColor: string
) {
  const cx = (gx + 0.5) * TILE_SIZE;
  const cy = (gy + 0.5) * TILE_SIZE;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 12, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = wallColor;
  roundRect(ctx, gx * TILE_SIZE + 5, gy * TILE_SIZE + 5, TILE_SIZE - 10, TILE_SIZE - 10, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (era === 1) {
    // Stacked tin cans / crate
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.arc(cx - 5, cy + 2, 7, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy + 2, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.arc(cx, cy - 6, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else if (era === 2) {
    // Cozy bush / stump
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.arc(cx - 5, cy, 10, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy + 2, 9, 0, Math.PI * 2);
    ctx.arc(cx, cy - 5, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(cx - 4, cy - 4, 2.5, 0, Math.PI * 2);
    ctx.arc(cx + 5, cy + 1, 2.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (era === 3) {
    // Spare tire
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (era === 4) {
    // Storage tote box
    ctx.fillStyle = '#6366f1';
    roundRect(ctx, cx - 12, cy - 10, 24, 20, 4);
    ctx.fill();
    ctx.fillStyle = '#c7d2fe';
    ctx.fillRect(cx - 14, cy - 12, 28, 5);
  } else {
    // Potted garden plant
    ctx.fillStyle = '#c2410c';
    ctx.beginPath();
    ctx.moveTo(cx - 9, cy + 2);
    ctx.lineTo(cx + 9, cy + 2);
    ctx.lineTo(cx + 6, cy + 12);
    ctx.lineTo(cx - 6, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(cx - 6, cy - 3, 7, 0, Math.PI * 2);
    ctx.arc(cx + 6, cy - 3, 7, 0, Math.PI * 2);
    ctx.arc(cx, cy - 8, 7.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHouseCore(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  eraDef: ReturnType<typeof getEraDef>,
  now: number,
  selectedHome: boolean
) {
  const cx = (state.coreGx + 0.5) * TILE_SIZE;
  const cy = (state.coreGy + 0.5) * TILE_SIZE;
  const breath = Math.sin(now * 2.2) * 1.4;
  const hu = state.homeUpgrades ?? { health: 0, armor: 0, aura: 0, attack: 0 };

  ctx.save();
  // Cozy Aura ring around Home
  if (hu.aura > 0 || selectedHome) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, HOME_AURA_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = hu.aura > 0 ? `rgba(192, 132, 252, ${selectedHome ? 0.14 : 0.06})` : 'rgba(253, 224, 71, 0.06)';
    ctx.fill();
    ctx.strokeStyle = hu.aura > 0 ? 'rgba(192, 132, 252, 0.55)' : 'rgba(253, 224, 71, 0.45)';
    ctx.lineWidth = selectedHome ? 2.4 : 1.6;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -now * 16;
    ctx.stroke();
    ctx.restore();
  }

  // Hit flash ring when Home is under attack!
  if ((state.homeHitFlash ?? 0) > 0) {
    ctx.beginPath();
    ctx.arc(cx, cy, 40 + Math.sin(now * 22) * 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3.2;
    ctx.stroke();
  }

  // Selection ring during Day
  if (selectedHome) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    roundRect(ctx, cx - 32, cy - 28, 64, 58, 12);
    ctx.stroke();
  }

  // Soft cozy glow halo
  ctx.beginPath();
  ctx.arc(cx, cy, 35 + breath, 0, Math.PI * 2);
  ctx.fillStyle = hexAlpha(eraDef.theme.coreColor, 0.22);
  ctx.fill();

  // Health Upgrade visual: Sandbags / timber / stone foundation
  if (hu.health >= 1) {
    ctx.fillStyle = hu.health >= 3 ? '#64748b' : '#b45309';
    roundRect(ctx, cx - 32, cy - 18, 64, 46, 12);
    ctx.fill();
    ctx.strokeStyle = hu.health >= 5 ? '#fde047' : '#0f0a19';
    ctx.lineWidth = 2.4;
    ctx.stroke();
  }

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  roundRect(ctx, cx - 26, cy - 18, 52, 46, 12);
  ctx.fill();

  // Era-specific base silhouette
  if (eraDef.id === 1) {
    // Cardboard flaps splayed out
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx - 31, cy - 16, 10, 26);
    ctx.fillRect(cx + 21, cy - 16, 10, 26);
  } else if (eraDef.id === 5) {
    // Little chimney with floating heart puff!
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(cx + 12, cy - 32, 9, 14);
    const puffY = (now * 14) % 14;
    ctx.font = '9px system-ui';
    ctx.textAlign = 'center';
    ctx.globalAlpha = 1 - puffY / 14;
    ctx.fillText('💕', cx + 16, cy - 36 - puffY);
    ctx.globalAlpha = 1;
  }

  // Main home/bed shell
  ctx.fillStyle = eraDef.theme.coreColor;
  roundRect(ctx, cx - 25, cy - 23, 50, 46, 12);
  ctx.fill();
  ctx.strokeStyle = eraDef.theme.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Armor Upgrade visual: steel plate trim, corner shields, battlements (Lv 5)
  if (hu.armor >= 1) {
    ctx.strokeStyle = hu.armor >= 4 ? '#f8fafc' : '#94a3b8';
    ctx.lineWidth = hu.armor >= 3 ? 3 : 2;
    ctx.strokeRect(cx - 23, cy - 21, 46, 42);
    ctx.fillStyle = hu.armor >= 3 ? '#38bdf8' : '#cbd5e1';
    for (const [rx, ry] of [[-24, -22], [20, -22], [-24, 18], [20, 18]]) {
      ctx.fillRect(cx + rx, cy + ry, 4, 4);
    }
    if (hu.armor >= 5) {
      ctx.fillStyle = '#e2e8f0';
      for (let i = -2; i <= 2; i++) {
        ctx.fillRect(cx + i * 9 - 2.5, cy - 27, 5, 4);
      }
    }
  }

  // Pillow
  ctx.fillStyle = '#fef9c3';
  roundRect(ctx, cx - 20, cy - 18, 40, 14, 5);
  ctx.fill();

  // Sam (left) & Maya (right) heads
  // Hair back
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.arc(cx - 9, cy - 10, 7.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(cx + 9, cy - 10, 7.2, 0, Math.PI * 2);
  ctx.arc(cx + 14, cy - 15, 3.6, 0, Math.PI * 2); // Maya bun
  ctx.fill();
  // Faces
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(cx - 9, cy - 8.5, 5.8, 0, Math.PI * 2);
  ctx.arc(cx + 9, cy - 8.5, 5.8, 0, Math.PI * 2);
  ctx.fill();
  // Tiny beanie on Sam
  ctx.fillStyle = '#2563eb';
  ctx.beginPath();
  ctx.arc(cx - 9, cy - 11.5, 5.6, Math.PI, 0);
  ctx.fill();
  // Peaceful eyes
  ctx.strokeStyle = '#431407';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  if (state.phase === 'day') {
    // Happy awake arcs
    ctx.arc(cx - 10.8, cy - 8.2, 1.3, 0, Math.PI * 2);
    ctx.arc(cx - 7.2, cy - 8.2, 1.3, 0, Math.PI * 2);
    ctx.arc(cx + 7.2, cy - 8.2, 1.3, 0, Math.PI * 2);
    ctx.arc(cx + 10.8, cy - 8.2, 1.3, 0, Math.PI * 2);
  } else {
    ctx.arc(cx - 11, cy - 8.2, 1.6, 0.1, Math.PI - 0.1);
    ctx.arc(cx - 7, cy - 8.2, 1.6, 0.1, Math.PI - 0.1);
    ctx.arc(cx + 7, cy - 8.2, 1.6, 0.1, Math.PI - 0.1);
    ctx.arc(cx + 11, cy - 8.2, 1.6, 0.1, Math.PI - 0.1);
  }
  ctx.stroke();

  // Breathing patchwork quilt
  const quiltCol =
    eraDef.id === 1 ? '#b45309' : eraDef.id === 2 ? '#0284c7' : eraDef.id === 3 ? '#be185d' : eraDef.id === 4 ? '#6d28d9' : '#15803d';
  ctx.fillStyle = quiltCol;
  roundRect(ctx, cx - 21, cy - 2 - breath * 0.4, 42, 21 + breath * 0.4, 7);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(cx - 18, cy + 1, 14, 14);
  ctx.fillRect(cx + 4, cy + 1, 14, 14);

  // Cute Sharpie/Banner HOME label
  ctx.fillStyle = '#fef3c7';
  ctx.font = '900 8.5px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HOME', cx, cy + 9);

  // Era 2 Fairy lights / Aura sparkles
  if (eraDef.id === 2 || hu.aura >= 2) {
    const lights = ['#fde047', '#f472b6', '#4ade80', '#38bdf8'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = lights[i];
      ctx.beginPath();
      ctx.arc(cx - 15 + i * 10, cy - 23 + Math.sin(now * 3 + i) * 1.2, hu.aura >= 4 ? 3 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Family Assist Turret perched on roof (Attack Lv 1+)
  if (hu.attack >= 1) {
    const tx = cx + 18;
    const ty = cy - 21 + Math.sin(now * 4) * 1;
    ctx.fillStyle = '#0f0a19';
    ctx.fillRect(tx - 6, ty - 5, 12, 10);
    ctx.fillStyle = hu.attack >= 4 ? '#facc15' : '#fb923c';
    ctx.fillRect(tx - 4, ty - 3, 8, 6);
    ctx.fillStyle = '#fef3c7';
    ctx.font = '8px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('🥿', tx, ty + 3);
  }

  // Core HP bar
  const frac = Math.max(0, state.houseHp / Math.max(1, state.houseMaxHp));
  ctx.fillStyle = '#18181b';
  roundRect(ctx, cx - 27, cy - 35, 54, 7.5, 3.5);
  ctx.fill();
  ctx.fillStyle = frac > 0.5 ? '#4ade80' : frac > 0.25 ? '#facc15' : '#ef4444';
  roundRect(ctx, cx - 25.5, cy - 33.5, 51 * frac, 4.5, 2.5);
  ctx.fill();

  // Day callout badge on Home (repair if damaged, else tap upgrade hint)
  if (state.phase === 'day' && !selectedHome) {
    const fixCost = getHomeRepairCost(state.houseHp, state.houseMaxHp);
    if (fixCost > 0) {
      const bob = Math.sin(now * 6) * 2.5;
      ctx.fillStyle = '#0f0a19';
      roundRect(ctx, cx - 24, cy - 52 + bob, 48, 13, 4);
      ctx.fill();
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#fecdd3';
      ctx.font = '900 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`🔧${fixCost}g`, cx, cy - 45.5 + bob);
    } else if (state.houseGold >= 40) {
      const bob = Math.sin(now * 4) * 2;
      ctx.fillStyle = 'rgba(15, 10, 25, 0.85)';
      roundRect(ctx, cx - 27, cy - 51 + bob, 54, 12, 4);
      ctx.fill();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.fillStyle = '#e9d5ff';
      ctx.font = '900 7.5px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🏠 UPGRADE', cx, cy - 45 + bob);
    }
  }
  ctx.restore();
}

function drawTower(
  ctx: CanvasRenderingContext2D,
  tw: TowerState,
  selected: boolean,
  canUpgrade: boolean,
  canFuse: boolean,
  needsFix: boolean,
  now: number
) {
  const def = TOWER_DEFS[tw.type];
  const fusion = tw.fusionId ? TOWER_FUSIONS.find((f) => f.id === tw.fusionId) : null;
  const bounce = tw.pulseTimer > 0 ? 1 + tw.pulseTimer * 0.28 : 1;

  ctx.save();
  ctx.translate(tw.x, tw.y);

  // Pixel ground shadow
  ctx.fillStyle = 'rgba(10,6,20,0.45)';
  ctx.fillRect(-16, 11, 32, 8);

  ctx.scale(bounce, bounce);

  // Selection ring
  if (selected) {
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.strokeRect(-22, -22, 44, 44);
  }

  // Fusion aura halo
  if (fusion) {
    ctx.beginPath();
    ctx.arc(0, 0, 24 + Math.sin(now * 6) * 2.5, 0, Math.PI * 2);
    ctx.fillStyle = hexAlpha(fusion.color, 0.3);
    ctx.fill();
    ctx.strokeStyle = fusion.color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Chunky SNES pedestal base
  ctx.fillStyle = fusion ? fusion.color : '#221b33';
  roundRect(ctx, -19, -19, 38, 38, 6);
  ctx.fill();
  ctx.strokeStyle = '#0f0a19';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = fusion ? '#ffffff' : tw.branch ? '#fde047' : def.accent;
  ctx.lineWidth = tw.level >= 4 ? 2.4 : 1.5;
  ctx.strokeRect(-16.5, -16.5, 33, 33);

  // Crisp evolving tower pixel sprite
  drawTowerGraphic(ctx, tw.type, 0, -2, tw.angle, tw.level, tw.branch, fusion?.color ?? null, now);

  // Damaged cracks overlay so damaged towers stand out visually
  if (tw.hp < tw.maxHp * 0.85) {
    ctx.strokeStyle = 'rgba(15, 10, 25, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-10, -8);
    ctx.lineTo(-4, -2);
    ctx.lineTo(-7, 5);
    ctx.stroke();
    if (tw.hp < tw.maxHp * 0.5) {
      ctx.beginPath();
      ctx.moveTo(8, -10);
      ctx.lineTo(3, -1);
      ctx.lineTo(7, 6);
      ctx.stroke();
    }
  }

  // Level badge
  ctx.fillStyle = '#0f0a19';
  ctx.fillRect(-17, 11, 34, 11);
  ctx.fillStyle = fusion ? '#fde047' : '#fef3c7';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fusion ? 'FUSED★' : `L${tw.level}${tw.branch ?? ''}`, 0, 17);

  // Bobbing FUSE / UPGRADE / REPAIR call-out arrow during Day!
  if (canFuse || canUpgrade || needsFix) {
    const bob = Math.sin(now * 7 + tw.gx) * 3;
    const isFixOnly = needsFix && !canFuse && !canUpgrade;
    const label = canFuse ? '★FUSE!' : canUpgrade ? '↑UP' : '🔧FIX';
    const boxW = canFuse ? 44 : isFixOnly ? 32 : 24;
    const color = canFuse ? '#fde047' : canUpgrade ? '#4ade80' : '#fb7185';
    ctx.fillStyle = '#0f0a19';
    roundRect(ctx, -boxW / 2, -36 + bob, boxW, 13, 4);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.font = '900 8px monospace';
    ctx.fillText(label, 0, -29.5 + bob);
  }

  // HP bar if damaged
  if (tw.hp < tw.maxHp) {
    const frac = Math.max(0, tw.hp / Math.max(1, tw.maxHp));
    ctx.fillStyle = '#140f1f';
    ctx.fillRect(-16, -24, 32, 4.5);
    ctx.fillStyle = frac > 0.5 ? '#4ade80' : frac > 0.25 ? '#facc15' : '#fb7185';
    ctx.fillRect(-15, -23, 30 * frac, 2.5);
  }
  ctx.restore();
}

function drawTowerGraphic(
  ctx: CanvasRenderingContext2D,
  type: TowerId,
  cx: number,
  cy: number,
  _angle: number,
  level: number,
  branch: 'A' | 'B' | null,
  fusionColor: string | null,
  now: number
) {
  const spr = getTowerSprite(type, fusionColor, level, branch, Boolean(fusionColor));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const wobble = type === 'scratching_post' ? Math.sin(now * 10) * 1.2 : 0;
  ctx.drawImage(spr, Math.round(cx - spr.width / 2), Math.round(cy - spr.height / 2 + wobble));
  ctx.restore();
}

function drawProjectile(ctx: CanvasRenderingContext2D, p: Projectile, now: number) {
  ctx.save();
  ctx.translate(p.x, p.y);
  if (p.kind === 'yarn') {
    ctx.rotate(now * 12);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius * 0.6, 0, 3.5);
    ctx.stroke();
  } else if (p.kind === 'tuna') {
    ctx.rotate(now * 10);
    ctx.fillStyle = '#38bdf8';
    roundRect(ctx, -7, -5, 14, 10, 2);
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  } else {
    ctx.fillStyle = hexAlpha(p.color, 0.35);
    ctx.beginPath();
    ctx.arc(0, 0, p.radius + 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = p.from === 'kitten' ? '#ffffff' : '#0f172a';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  ctx.restore();
}

function drawKitten(
  ctx: CanvasRenderingContext2D,
  k: KittenState,
  isLocal: boolean,
  isNap: boolean,
  now: number
) {
  const moving = Math.hypot(k.vx, k.vy) > 10;
  const walkFrame: 0 | 1 | 'nap' = isNap || k.downed ? 'nap' : moving && Math.floor(now * 8 + k.animTime) % 2 === 1 ? 1 : 0;
  const bob = moving ? Math.abs(Math.sin(k.animTime * 11)) * 2.5 : Math.sin(now * 3 + k.animTime) * 0.8;
  const p1Color = POWER_DEFS[k.powers[0].id]?.color ?? '#f472b6';
  const p2Color = POWER_DEFS[k.powers[1].id]?.color ?? '#facc15';
  const armorTier: 0 | 1 | 2 | 3 =
    k.maxHp >= 230 || k.maxShield >= 65 ? 3 : k.maxHp >= 180 || k.maxShield >= 40 ? 2 : k.maxHp >= 135 || k.maxShield >= 25 ? 1 : 0;
  const modScore = k.basicShotMods.splitCount + k.basicShotMods.pierce + k.basicShotMods.ricochet;
  const shotTier: 0 | 1 | 2 | 3 =
    k.basicShotMods.gatlingApex || k.basicShotMods.prismaticApex
      ? 3
      : modScore >= 2 || Boolean(k.basicShotMods.statusOnThird)
      ? 2
      : modScore >= 1
      ? 1
      : 0;
  const hasApex = k.purchasedApexIds.length > 0;
  const spr = getKittenSprite(k.fur, walkFrame, p1Color, k.flashTimer > 0, {
    armorTier,
    shotTier,
    p1Color,
    p2Color,
    hasApex,
  });
  const flip = k.vx < -8;

  ctx.save();
  ctx.translate(k.x, k.y);

  // Crisp pixel oval ground shadow
  ctx.fillStyle = 'rgba(10,6,20,0.42)';
  ctx.fillRect(-15, 13, 30, 6);

  // Haste aura
  if (k.stats.hasteTimer > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, 23 + Math.sin(now * 16) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(192,132,252,0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Local player chunky highlight ring
  if (isLocal) {
    ctx.beginPath();
    ctx.ellipse(0, 14, 18, 7.5, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  if (k.downed) ctx.globalAlpha = 0.6;

  // Draw crisp 24x24 evolving Metroid-style kitten sprite
  ctx.save();
  ctx.translate(0, -bob);
  if (flip) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, -21, -22, 42, 42);
  ctx.restore();

  if (isNap) {
    const zOff = (now * 16) % 18;
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('Zzz', 17, -14 - zOff);
  }

  // Prominent Upgrade / Boss Evolve call-out badge above kitten!
  const hasBossEvolve = (k.bossEvolvesAvailable ?? 0) > 0;
  const hasDraft = k.pendingDrafts.length > 0;
  if (isLocal && !isNap && !k.downed && (hasBossEvolve || hasDraft)) {
    const pulseY = Math.sin(now * 6.5) * 3;
    const label = hasBossEvolve ? '👑EVOLVE!' : '↑UPGRADE!';
    ctx.fillStyle = '#0f0a19';
    roundRect(ctx, -31, -52 + pulseY, 62, 14, 4);
    ctx.fill();
    ctx.strokeStyle = hasBossEvolve ? '#fde047' : '#4ade80';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = hasBossEvolve ? '#fde047' : '#86efac';
    ctx.font = '900 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -45 + pulseY);
  }

  ctx.globalAlpha = 1;
  ctx.font = 'bold 9px monospace';
  ctx.textAlign = 'center';
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#0f0a19';
  ctx.strokeText(k.name, 0, -24);
  ctx.fillStyle = isLocal ? '#fde047' : '#f8fafc';
  ctx.fillText(k.name, 0, -24);

  const hpFrac = Math.max(0, k.hp / Math.max(1, k.maxHp));
  ctx.fillStyle = '#0f0a19';
  ctx.fillRect(-15, 16, 30, 5);
  ctx.fillStyle = k.downed ? '#fb7185' : '#4ade80';
  ctx.fillRect(-14, 17, 28 * hpFrac, 3);
  if (k.shield > 0) {
    const sFrac = Math.min(1, k.shield / Math.max(1, k.maxShield));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-14, 14.5, 28 * sFrac, 2);
  }

  if (k.downed) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 9.5px monospace';
    ctx.fillText(`REV ${Math.ceil(k.downedTimer)}s`, 0, -36);
  }
  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: EnemyState, now: number) {
  const def = ENEMY_DEFS[e.defId];
  const r = e.radius;
  const shape = def?.shape ?? 'mouse';
  const frame: 0 | 1 = Math.floor(now * 6 + e.animSeed) % 2 === 1 ? 1 : 0;
  const bob = Math.sin(now * 7 + e.animSeed) * 1.4;
  const size = Math.round(r * (e.isBoss ? 2.45 : 2.55));
  const spr = getEnemySprite(
    shape,
    def?.color ?? '#9ca3af',
    def?.accent ?? '#fca5a5',
    frame,
    e.hitFlash > 0,
    def?.hat === 'laser' || shape === 'mecha'
  );

  ctx.save();
  ctx.translate(e.x, e.y);

  // Crisp pixel ground shadow
  ctx.fillStyle = 'rgba(10,6,20,0.42)';
  ctx.fillRect(-r * 0.85, r * 0.58, r * 1.7, r * 0.48);

  // Boss glowing threat ring
  if (e.isBoss) {
    ctx.beginPath();
    ctx.ellipse(0, r * 0.68, r * 1.15, r * 0.48, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }

  // Shield bubble
  if (e.shield > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, r + 5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56,189,248,0.92)';
    ctx.lineWidth = 2.5;
    ctx.fillStyle = 'rgba(56,189,248,0.16)';
    ctx.fill();
    ctx.stroke();
  }

  // Draw crisp 16-bit critter sprite
  ctx.save();
  ctx.translate(0, bob);
  if (e.vx < -4) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(-size / 2), Math.round(-size / 2), size, size);
  ctx.restore();

  // Crisp pixel hats / armor overlays
  if (def?.hat === 'tincan') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-r * 0.55, -r * 1.12, r * 1.1, r * 0.48);
    ctx.strokeStyle = '#0f0a19';
    ctx.lineWidth = 2;
    ctx.strokeRect(-r * 0.55, -r * 1.12, r * 1.1, r * 0.48);
  } else if (def?.hat === 'helmet') {
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-r * 0.6, -r * 0.92, r * 1.2, r * 0.4);
    ctx.strokeStyle = '#0f0a19';
    ctx.lineWidth = 2;
    ctx.strokeRect(-r * 0.6, -r * 0.92, r * 1.2, r * 0.4);
  } else if (def?.hat === 'crown') {
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, -r * 0.72);
    ctx.lineTo(-r * 0.5, -r * 1.28);
    ctx.lineTo(-r * 0.16, -r * 0.94);
    ctx.lineTo(0, -r * 1.38);
    ctx.lineTo(r * 0.16, -r * 0.94);
    ctx.lineTo(r * 0.5, -r * 1.28);
    ctx.lineTo(r * 0.5, -r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (def?.hat === 'trashlid') {
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#0f0a19';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-r * 0.65, 2, r * 0.54, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Status tag dots
  const activeStatuses = Object.keys(e.statuses) as StatusTag[];
  if (activeStatuses.length > 0) {
    activeStatuses.forEach((st, idx) => {
      const mx = (idx - (activeStatuses.length - 1) / 2) * 11;
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(TAG_META[st].icon, mx, r + 10);
    });
  }

  // HP bar (always visible when damaged or boss)
  if (e.hp < e.maxHp || e.isBoss) {
    const bw = e.isBoss ? 64 : Math.max(26, r * 2.0);
    const frac = Math.max(0, e.hp / Math.max(1, e.maxHp));
    ctx.fillStyle = '#0f0a19';
    ctx.fillRect(-bw / 2, -r - 13, bw, e.isBoss ? 7 : 5);
    ctx.fillStyle = e.isBoss ? '#f43f5e' : '#ef4444';
    ctx.fillRect(-bw / 2 + 1, -r - 12, (bw - 2) * frac, e.isBoss ? 5 : 3);
  }

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function hexAlpha(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) || 255;
  const g = parseInt(clean.slice(2, 4), 16) || 200;
  const b = parseInt(clean.slice(4, 6), 16) || 100;
  return `rgba(${r},${g},${b},${alpha})`;
}

function drawOffscreenIndicators(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  canvasW: number,
  canvasH: number,
  t: WorldTransform,
  now: number
) {
  const padX = 24;
  const padTop = 76;
  const padBot = 104;
  const drawEdgeArrow = (wx: number, wy: number, color: string, label: string, pulse: boolean) => {
    const sx = t.offsetX + wx * t.scale;
    const sy = t.offsetY + wy * t.scale;
    if (sx >= -10 && sx <= canvasW + 10 && sy >= 20 && sy <= canvasH - 40) return;

    const midX = canvasW / 2;
    const midY = (padTop + (canvasH - padBot)) / 2;
    const ang = Math.atan2(sy - midY, sx - midX);
    const maxDx = canvasW / 2 - padX;
    const maxDy = (canvasH - padTop - padBot) / 2;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const tx = Math.abs(cos) > 0.001 ? maxDx / Math.abs(cos) : Infinity;
    const ty = Math.abs(sin) > 0.001 ? maxDy / Math.abs(sin) : Infinity;
    const distEdge = Math.min(tx, ty);
    const ex = midX + cos * distEdge;
    const ey = midY + sin * distEdge;

    ctx.save();
    ctx.translate(ex, ey);
    if (pulse) {
      const s = 1 + Math.sin(now * 16) * 0.2;
      ctx.scale(s, s);
    }
    ctx.fillStyle = '#0f0a19';
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Directional chevron on outside edge
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(12, -5.5);
    ctx.lineTo(12, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.font = '11px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, 1);
    ctx.restore();
  };

  // Home arrow (flashes bright red when attacked!)
  const coreX = (state.coreGx + 0.5) * TILE_SIZE;
  const coreY = (state.coreGy + 0.5) * TILE_SIZE;
  const attacked = (state.homeHitFlash ?? 0) > 0;
  drawEdgeArrow(coreX, coreY, attacked ? '#ef4444' : '#4ade80', attacked ? '❗' : '🏠', attacked);

  // Active Boss arrows
  for (const e of state.enemies) {
    if (!e.isBoss) continue;
    drawEdgeArrow(e.x, e.y, '#facc15', '👑', true);
  }
}

function drawMiniMap(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  canvasW: number,
  canvasH: number,
  t: WorldTransform,
  localPlayerId: string,
  now: number
) {
  const maxW = canvasW < 500 ? 94 : 118;
  const maxH = canvasW < 500 ? 68 : 84;
  const scale = Math.min(maxW / t.worldW, maxH / t.worldH);
  const mw = Math.round(t.worldW * scale);
  const mh = Math.round(t.worldH * scale);
  const mx = 10;
  const my = canvasH - mh - 14;

  ctx.save();
  ctx.fillStyle = 'rgba(15, 10, 28, 0.82)';
  roundRect(ctx, mx - 3, my - 3, mw + 6, mh + 6, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.45)';
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Active spawn doors
  ctx.fillStyle = '#fb7185';
  for (const s of state.spawns) {
    ctx.fillRect(
      mx + s.x * TILE_SIZE * scale,
      my + s.y * TILE_SIZE * scale,
      Math.max(3, TILE_SIZE * scale),
      Math.max(3, TILE_SIZE * scale)
    );
  }

  // Towers
  ctx.fillStyle = '#94a3b8';
  for (const tw of state.towers) {
    ctx.fillRect(mx + tw.x * scale - 1.5, my + tw.y * scale - 1.5, 3, 3);
  }

  // Enemies & Bosses
  for (const e of state.enemies) {
    ctx.fillStyle = e.isBoss ? '#facc15' : '#ef4444';
    const sz = e.isBoss ? 5 : 2.5;
    ctx.fillRect(mx + e.x * scale - sz / 2, my + e.y * scale - sz / 2, sz, sz);
  }

  // Home
  const coreX = (state.coreGx + 0.5) * TILE_SIZE;
  const coreY = (state.coreGy + 0.5) * TILE_SIZE;
  ctx.fillStyle = (state.homeHitFlash ?? 0) > 0 && Math.sin(now * 20) > 0 ? '#ef4444' : '#4ade80';
  ctx.fillRect(mx + coreX * scale - 3, my + coreY * scale - 3, 6, 6);

  // Kittens
  for (const k of state.kittens) {
    ctx.fillStyle = k.id === localPlayerId ? '#fef08a' : '#38bdf8';
    ctx.beginPath();
    ctx.arc(mx + k.x * scale, my + k.y * scale, 2.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Live Camera Viewport rectangle
  const vx = Math.max(0, (-t.offsetX / t.scale) * scale);
  const vy = Math.max(0, (-t.offsetY / t.scale) * scale);
  const vw = Math.min(mw - vx, (canvasW / t.scale) * scale);
  const vh = Math.min(mh - vy, (canvasH / t.scale) * scale);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = 1;
  ctx.strokeRect(mx + vx, my + vy, Math.max(4, vw), Math.max(4, vh));

  ctx.restore();
}
