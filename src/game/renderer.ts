import { FUR_PALETTES, TAG_META, TILE_SIZE } from './constants';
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

export interface RenderOptions {
  selectedTowerType: TowerId | null;
  selectedTowerUid: string | null;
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

export function computeWorldTransform(
  state: GameState,
  canvasW: number,
  canvasH: number,
  topPad = 56,
  bottomPad = 100
): WorldTransform {
  const worldW = state.gridW * TILE_SIZE;
  const worldH = state.gridH * TILE_SIZE;
  const availW = Math.max(120, canvasW - 12);
  const availH = Math.max(120, canvasH - topPad - bottomPad);
  const scale = Math.min(availW / worldW, availH / worldH);
  const offsetX = (canvasW - worldW * scale) / 2;
  const offsetY = topPad + (availH - worldH * scale) / 2;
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

  // Spawn doorways with glowing chevron arrows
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
      state.spawns,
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
  drawHouseCore(ctx, state, eraDef, now);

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

  // Towers (with Day upgrade/fuse call-out arrows!)
  for (const tw of state.towers) {
    const canUp =
      state.phase === 'day' &&
      tw.level < 5 &&
      state.houseGold >= getTowerUpgradeCost(tw.type, tw.level);
    const canFuse =
      canUp &&
      tw.level === 4 &&
      state.synergyLinks.some((l) => l.aId === tw.id || l.bId === tw.id);
    drawTower(ctx, tw, opts.selectedTowerUid === tw.id, canUp, canFuse, now);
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

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Era-specific outer ground texture
  if (state.era === 1 || state.era === 4) {
    const bh = 22;
    const bw = 44;
    ctx.strokeStyle = 'rgba(0,0,0,0.24)';
    ctx.lineWidth = 1.5;
    for (let y = 0; y < canvasH; y += bh) {
      const off = (Math.floor(y / bh) % 2) * (bw / 2);
      for (let x = -bw; x < canvasW + bw; x += bw) {
        const h = tileHash(x, y, state.era);
        if (h > 0.62) {
          ctx.fillStyle = state.era === 1 ? 'rgba(120, 72, 48, 0.18)' : 'rgba(71, 85, 105, 0.22)';
          ctx.fillRect(x + off, y, bw, bh);
        }
        ctx.strokeRect(x + off, y, bw, bh);
      }
    }
  } else if (state.era === 2 || state.era === 5) {
    for (let i = 0; i < 75; i++) {
      const gx = tileHash(i, 1, state.era) * canvasW;
      const gy = tileHash(i, 2, state.era) * canvasH;
      if (gx > arenaX && gx < arenaR && gy > arenaY && gy < arenaB) continue;
      ctx.fillStyle = i % 3 === 0 ? 'rgba(74, 222, 128, 0.22)' : 'rgba(21, 128, 61, 0.28)';
      ctx.fillRect(Math.round(gx), Math.round(gy), 4, 8);
      ctx.fillRect(Math.round(gx + 5), Math.round(gy + 2), 4, 6);
    }
    if (state.era === 2) {
      ctx.fillStyle = 'rgba(14, 165, 233, 0.4)';
      ctx.beginPath();
      ctx.ellipse(arenaX * 0.45, canvasH * 0.72, Math.max(28, arenaX * 0.52), 24, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(186, 230, 253, 0.4)';
      const sh = Math.sin(now * 2.5) * 6;
      ctx.fillRect(arenaX * 0.3 + sh, canvasH * 0.71, 18, 3);
      ctx.fillRect(arenaX * 0.48 - sh, canvasH * 0.73, 14, 3);
    }
  } else if (state.era === 3) {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.24)';
    for (let y = 70; y < canvasH - 70; y += 72) {
      if (arenaX > 50) ctx.fillRect(10, y, Math.min(90, arenaX - 24), 4);
      if (canvasW - arenaR > 50) ctx.fillRect(arenaR + 14, y, Math.min(90, canvasW - arenaR - 24), 4);
    }
  }

  const place = (id: SceneryId, x: number, y: number, scale = 1.15, glowColor?: string) => {
    const spr = getScenerySprite(id);
    const w = spr.width * scale;
    const h = spr.height * scale;
    if (x + w * 0.3 > arenaX && x - w * 0.3 < arenaR && y + h * 0.3 > arenaY && y - h * 0.3 < arenaB) {
      return;
    }
    if (glowColor) {
      const pulse = 0.24 + Math.sin(now * 4 + x) * 0.06;
      const g = ctx.createRadialGradient(x, y - h * 0.2, 4, x, y - h * 0.2, w * 1.45);
      g.addColorStop(0, hexAlpha(glowColor, state.phase === 'night' ? pulse * 1.9 : pulse * 0.7));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y - h * 0.2, w * 1.45, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(Math.round(x - w * 0.38), Math.round(y + h * 0.35), Math.round(w * 0.76), 7);
    ctx.drawImage(spr, Math.round(x - w / 2), Math.round(y - h / 2), Math.round(w), Math.round(h));
  };

  const leftW = Math.max(0, arenaX);
  const rightX = arenaR;
  const rightW = Math.max(0, canvasW - arenaR);

  if (state.era === 1) {
    if (leftW > 65) {
      place('streetlamp', leftW * 0.68, canvasH * 0.22, 1.35, '#fde047');
      place('dumpster', leftW * 0.42, canvasH * 0.44, 1.4);
      place('trashbag', leftW * 0.7, canvasH * 0.56, 1.1);
      place('crate', leftW * 0.45, canvasH * 0.72, 1.2);
    }
    if (rightW > 65) {
      place('dumpster', rightX + rightW * 0.56, canvasH * 0.26, 1.35);
      place('crate', rightX + rightW * 0.42, canvasH * 0.48, 1.25);
      place('streetlamp', rightX + rightW * 0.34, canvasH * 0.68, 1.35, '#fde047');
      place('trashbag', rightX + rightW * 0.68, canvasH * 0.75, 1.05);
    }
  } else if (state.era === 2) {
    if (leftW > 55) {
      place('pine_tree', leftW * 0.25, canvasH * 0.19, 1.65);
      place('oak_tree', leftW * 0.66, canvasH * 0.27, 1.55);
      place('pine_tree', leftW * 0.32, canvasH * 0.42, 1.55);
      place('boulder', leftW * 0.72, canvasH * 0.49, 1.2);
      place('campfire', leftW * 0.58, canvasH * 0.6, 1.25, '#fb923c');
      place('wildflower', leftW * 0.26, canvasH * 0.66, 1.15);
      place('oak_tree', leftW * 0.38, canvasH * 0.82, 1.5);
      place('wildflower', leftW * 0.74, canvasH * 0.8, 1.1);
    }
    if (rightW > 55) {
      place('oak_tree', rightX + rightW * 0.34, canvasH * 0.2, 1.6);
      place('pine_tree', rightX + rightW * 0.72, canvasH * 0.26, 1.7);
      place('wildflower', rightX + rightW * 0.28, canvasH * 0.42, 1.1);
      place('pine_tree', rightX + rightW * 0.64, canvasH * 0.48, 1.6);
      place('boulder', rightX + rightW * 0.34, canvasH * 0.6, 1.25);
      place('oak_tree', rightX + rightW * 0.68, canvasH * 0.72, 1.55);
      place('wildflower', rightX + rightW * 0.38, canvasH * 0.78, 1.2);
    }
  } else if (state.era === 3) {
    if (leftW > 65) {
      place('streetlamp', leftW * 0.74, canvasH * 0.2, 1.35, '#fde047');
      place('retro_car_red', leftW * 0.44, canvasH * 0.36, 1.55);
      place('shopping_cart', leftW * 0.6, canvasH * 0.56, 1.2);
      place('retro_car_teal', leftW * 0.45, canvasH * 0.73, 1.5);
    }
    if (rightW > 65) {
      place('retro_car_teal', rightX + rightW * 0.54, canvasH * 0.28, 1.55);
      place('streetlamp', rightX + rightW * 0.28, canvasH * 0.46, 1.35, '#fde047');
      place('retro_car_red', rightX + rightW * 0.56, canvasH * 0.64, 1.5);
      place('shopping_cart', rightX + rightW * 0.34, canvasH * 0.78, 1.2);
    }
  } else if (state.era === 4) {
    if (leftW > 65) {
      place('window_moon', leftW * 0.48, canvasH * 0.22, 1.35, '#93c5fd');
      place('bookshelf', leftW * 0.5, canvasH * 0.45, 1.45);
      place('floor_lamp', leftW * 0.76, canvasH * 0.62, 1.3, '#fde047');
      place('radiator', leftW * 0.42, canvasH * 0.76, 1.2);
    }
    if (rightW > 65) {
      place('window_moon', rightX + rightW * 0.52, canvasH * 0.22, 1.35, '#93c5fd');
      place('monstera', rightX + rightW * 0.44, canvasH * 0.44, 1.35);
      place('bookshelf', rightX + rightW * 0.58, canvasH * 0.68, 1.4);
      place('floor_lamp', rightX + rightW * 0.28, canvasH * 0.72, 1.3, '#fde047');
    }
  } else {
    if (leftW > 50) {
      place('apple_tree', leftW * 0.44, canvasH * 0.24, 1.55);
      place('hedge', leftW * 0.56, canvasH * 0.44, 1.25);
      place('flowerbed', leftW * 0.46, canvasH * 0.58, 1.25);
      place('mailbox', leftW * 0.68, canvasH * 0.72, 1.25);
    }
    if (rightW > 50) {
      place('apple_tree', rightX + rightW * 0.56, canvasH * 0.24, 1.55);
      place('birdbath', rightX + rightW * 0.44, canvasH * 0.44, 1.3);
      place('flowerbed', rightX + rightW * 0.56, canvasH * 0.58, 1.25);
      place('hedge', rightX + rightW * 0.48, canvasH * 0.74, 1.25);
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
  const dir = gx < state.coreGx ? 1 : -1;

  ctx.save();
  ctx.fillStyle = `rgba(244, 63, 94, ${state.phase === 'night' ? 0.36 : 0.24})`;
  roundRect(ctx, gx * TILE_SIZE + 2, gy * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4, 9);
  ctx.fill();
  ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Animated inward chevron
  const shift = Math.sin(now * 6) * 3 * dir;
  ctx.strokeStyle = '#ffe4e6';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(sx - 5 * dir + shift, sy - 6);
  ctx.lineTo(sx + 2 * dir + shift, sy);
  ctx.lineTo(sx - 5 * dir + shift, sy + 6);
  ctx.stroke();

  ctx.fillStyle = '#fecdd3';
  ctx.font = '900 8px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('IN!', sx, sy + 14);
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
  now: number
) {
  const cx = (state.coreGx + 0.5) * TILE_SIZE;
  const cy = (state.coreGy + 0.5) * TILE_SIZE;
  const breath = Math.sin(now * 2.2) * 1.4;

  ctx.save();
  // Soft cozy glow halo
  ctx.beginPath();
  ctx.arc(cx, cy, 35 + breath, 0, Math.PI * 2);
  ctx.fillStyle = hexAlpha(eraDef.theme.coreColor, 0.22);
  ctx.fill();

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

  // Era 2 Fairy lights
  if (eraDef.id === 2) {
    const lights = ['#fde047', '#f472b6', '#4ade80', '#38bdf8'];
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = lights[i];
      ctx.beginPath();
      ctx.arc(cx - 15 + i * 10, cy - 23 + Math.sin(now * 3 + i) * 1, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Core HP bar
  const frac = Math.max(0, state.houseHp / Math.max(1, state.houseMaxHp));
  ctx.fillStyle = '#18181b';
  roundRect(ctx, cx - 27, cy - 35, 54, 7.5, 3.5);
  ctx.fill();
  ctx.fillStyle = frac > 0.5 ? '#4ade80' : frac > 0.25 ? '#facc15' : '#ef4444';
  roundRect(ctx, cx - 25.5, cy - 33.5, 51 * frac, 4.5, 2.5);
  ctx.fill();
  ctx.restore();
}

function drawTower(
  ctx: CanvasRenderingContext2D,
  tw: TowerState,
  selected: boolean,
  canUpgrade: boolean,
  canFuse: boolean,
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

  // Crisp 16-bit tower pixel sprite
  drawTowerGraphic(ctx, tw.type, 0, -1, tw.angle, tw.level, tw.branch, fusion?.color ?? null, now);

  // Level badge
  ctx.fillStyle = '#0f0a19';
  ctx.fillRect(-17, 11, 34, 11);
  ctx.fillStyle = fusion ? '#fde047' : '#fef3c7';
  ctx.font = 'bold 8.5px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fusion ? 'FUSED★' : `L${tw.level}${tw.branch ?? ''}`, 0, 17);

  // Bobbing UPGRADE / FUSE call-out arrow during Day!
  if (canFuse || canUpgrade) {
    const bob = Math.sin(now * 7 + tw.gx) * 3.5;
    ctx.fillStyle = '#0f0a19';
    roundRect(ctx, canFuse ? -22 : -11, -35 + bob, canFuse ? 44 : 22, 13, 4);
    ctx.fill();
    ctx.strokeStyle = canFuse ? '#fde047' : '#4ade80';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = canFuse ? '#fde047' : '#86efac';
    ctx.font = '900 8.5px monospace';
    ctx.fillText(canFuse ? '★FUSE!' : '↑UP', 0, -28.5 + bob);
  }

  // HP bar if damaged
  if (tw.hp < tw.maxHp) {
    const frac = Math.max(0, tw.hp / Math.max(1, tw.maxHp));
    ctx.fillStyle = '#140f1f';
    ctx.fillRect(-16, -24, 32, 4);
    ctx.fillStyle = frac > 0.5 ? '#4ade80' : '#fb7185';
    ctx.fillRect(-15, -23, 30 * frac, 2);
  }
  ctx.restore();
}

function drawTowerGraphic(
  ctx: CanvasRenderingContext2D,
  type: TowerId,
  cx: number,
  cy: number,
  _angle: number,
  _level: number,
  _branch: 'A' | 'B' | null,
  fusionColor: string | null,
  now: number
) {
  const spr = getTowerSprite(type, fusionColor);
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
  const collarColor = POWER_DEFS[k.powers[0].id]?.color ?? '#f472b6';
  const spr = getKittenSprite(k.fur, walkFrame, collarColor, k.flashTimer > 0);
  const flip = k.vx < -8;

  ctx.save();
  ctx.translate(k.x, k.y);

  // Crisp pixel oval ground shadow
  ctx.fillStyle = 'rgba(10,6,20,0.42)';
  ctx.fillRect(-13, 12, 26, 6);

  // Haste aura
  if (k.stats.hasteTimer > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, 21 + Math.sin(now * 16) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(192,132,252,0.9)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([4, 3]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Local player chunky highlight ring
  if (isLocal) {
    ctx.beginPath();
    ctx.ellipse(0, 12, 16, 7, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.9)';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }

  if (k.downed) ctx.globalAlpha = 0.6;

  // Draw crisp 16-bit kitten sprite
  ctx.save();
  ctx.translate(0, -bob);
  if (flip) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, -18, -18, 36, 36);
  ctx.restore();

  if (k.purchasedApexIds.length > 0) {
    ctx.font = '12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('👑', 0, -20);
  }

  if (isNap) {
    const zOff = (now * 16) % 18;
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('Zzz', 15, -12 - zOff);
  }

  // Prominent Upgrade / Boss Evolve call-out badge above kitten!
  const hasBossEvolve = (k.bossEvolvesAvailable ?? 0) > 0;
  const hasDraft = k.pendingDrafts.length > 0;
  if (isLocal && !isNap && !k.downed && (hasBossEvolve || hasDraft)) {
    const pulseY = Math.sin(now * 6.5) * 3;
    const label = hasBossEvolve ? '👑EVOLVE!' : '↑UPGRADE!';
    ctx.fillStyle = '#0f0a19';
    roundRect(ctx, -31, -48 + pulseY, 62, 14, 4);
    ctx.fill();
    ctx.strokeStyle = hasBossEvolve ? '#fde047' : '#4ade80';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = hasBossEvolve ? '#fde047' : '#86efac';
    ctx.font = '900 8.5px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, 0, -41 + pulseY);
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
