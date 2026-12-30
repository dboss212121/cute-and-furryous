import { FUR_PALETTES, TAG_META, TILE_SIZE } from './constants';
import { ENEMY_DEFS } from './enemies';
import { getEraDef } from './eras';
import { canPlaceTower } from './pathfinding';
import { getTowerComputedStats, TOWER_DEFS, TOWER_FUSIONS } from './towers';
import type {
  EnemyState,
  GameState,
  KittenState,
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
  ctx.fillStyle = eraDef.theme.bg;
  ctx.fillRect(0, 0, canvasW, canvasH);

  ctx.translate(t.offsetX, t.offsetY);
  ctx.scale(t.scale, t.scale);

  // Outer frame
  ctx.fillStyle = eraDef.theme.wall;
  roundRect(ctx, -12, -12, t.worldW + 24, t.worldH + 24, 18);
  ctx.fill();
  ctx.strokeStyle = eraDef.theme.border;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Floor tiles
  for (let y = 0; y < state.gridH; y++) {
    for (let x = 0; x < state.gridW; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? eraDef.theme.tileA : eraDef.theme.tileB;
      ctx.fillRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      if (state.phase === 'day') {
        ctx.strokeStyle = 'rgba(255,255,255,0.06)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x * TILE_SIZE, y * TILE_SIZE, TILE_SIZE, TILE_SIZE);
      }
    }
  }

  // Spawn doorways
  for (const s of state.spawns) {
    const sx = (s.x + 0.5) * TILE_SIZE;
    const sy = (s.y + 0.5) * TILE_SIZE;
    const pulse = 0.55 + Math.sin(now * 4) * 0.2;
    ctx.fillStyle = `rgba(244, 63, 94, ${state.phase === 'night' ? 0.35 : 0.22})`;
    roundRect(ctx, s.x * TILE_SIZE + 2, s.y * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4, 8);
    ctx.fill();
    ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#fecdd3';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('IN!', sx, sy);
  }

  // Obstacles (cozy era props)
  for (const o of state.obstacles) {
    const ox = o.x * TILE_SIZE;
    const oy = o.y * TILE_SIZE;
    ctx.fillStyle = eraDef.theme.wall;
    roundRect(ctx, ox + 4, oy + 4, TILE_SIZE - 8, TILE_SIZE - 8, 9);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.font = '18px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const icon = state.era === 1 ? '🥫' : state.era === 2 ? '🛒' : state.era === 3 ? '🛞' : state.era === 4 ? '📦' : '🪴';
    ctx.fillText(icon, ox + TILE_SIZE / 2, oy + TILE_SIZE / 2 + 1);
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
      ctx.strokeStyle = ok ? 'rgba(74,222,128,0.6)' : 'rgba(244,63,94,0.6)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = ok ? 'rgba(74,222,128,0.35)' : 'rgba(244,63,94,0.4)';
    roundRect(ctx, gx * TILE_SIZE + 2, gy * TILE_SIZE + 2, TILE_SIZE - 4, TILE_SIZE - 4, 8);
    ctx.fill();
    ctx.font = '22px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(def.icon, cx, cy);
  }

  // Synergy Links between compatible towers
  for (const link of state.synergyLinks) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(link.ax, link.ay);
    ctx.lineTo(link.bx, link.by);
    ctx.strokeStyle = link.color;
    ctx.lineWidth = link.active ? 4.5 : 2.5;
    ctx.globalAlpha = link.active ? 0.85 : 0.45 + Math.sin(now * 4) * 0.2;
    ctx.setLineDash(link.active ? [] : [6, 5]);
    ctx.stroke();
    ctx.restore();
  }

  // Hazards
  for (const h of state.hazards) {
    const alpha = Math.min(0.42, (h.life / h.maxLife) * 0.45);
    ctx.save();
    ctx.beginPath();
    ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
    ctx.fillStyle = hexAlpha(h.color, alpha);
    ctx.fill();
    ctx.strokeStyle = hexAlpha(h.color, Math.min(0.85, alpha * 2));
    ctx.lineWidth = h.isVortex ? 3 : 1.8;
    if (h.isVortex) {
      ctx.setLineDash([10, 6]);
      ctx.lineDashOffset = -now * 55;
    }
    ctx.stroke();
    ctx.restore();
  }

  // House Core (Sam & Maya sleeping under blankets!)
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
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  // Towers
  for (const tw of state.towers) {
    drawTower(ctx, tw, opts.selectedTowerUid === tw.id, now);
  }

  // XP Orbs
  for (const orb of state.xpOrbs) {
    const bob = Math.sin(now * 6 + orb.x) * 2.5;
    ctx.beginPath();
    ctx.arc(orb.x, orb.y + bob, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 1.5;
    ctx.stroke();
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
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(e.telegraphX, e.telegraphY, e.telegraphRadius * prog, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(239,68,68,0.32)';
      ctx.fill();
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

  // Beams
  for (const b of state.beams) {
    const a = b.life / b.maxLife;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.moveTo(b.x1, b.y1);
    ctx.lineTo(b.x2, b.y2);
    ctx.strokeStyle = b.color;
    ctx.lineWidth = b.width * (0.6 + a * 0.5);
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  // Projectiles
  for (const p of state.projectiles) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = p.color;
    ctx.fill();
    if (p.from === 'kitten') {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else if (p.from === 'enemy') {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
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

  // Night cozy tint
  if (state.phase === 'night' || state.phase === 'nap') {
    ctx.fillStyle = state.phase === 'nap' ? 'rgba(25, 18, 52, 0.45)' : eraDef.theme.nightTint;
    ctx.fillRect(0, 0, t.worldW, t.worldH);
  }

  // Floating texts
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const f of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, (f.life / f.maxLife) * 1.4);
    ctx.font = `900 ${f.size}px system-ui, sans-serif`;
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#18181b';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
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
  const pulse = Math.sin(now * 2.5) * 2;

  ctx.save();
  // Glow ring
  ctx.beginPath();
  ctx.arc(cx, cy, 30 + pulse * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = hexAlpha(eraDef.theme.coreColor, 0.25);
  ctx.fill();

  // Bed / House shape
  ctx.fillStyle = eraDef.theme.coreColor;
  roundRect(ctx, cx - 24, cy - 22, 48, 44, 11);
  ctx.fill();
  ctx.strokeStyle = eraDef.theme.accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  // Cute blanket & 2 sleepy heads (Sam & Maya)
  ctx.fillStyle = '#fef3c7';
  roundRect(ctx, cx - 19, cy - 17, 38, 13, 5);
  ctx.fill();
  // Sam & Maya heads
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(cx - 8, cy - 8, 6.5, 0, Math.PI * 2);
  ctx.arc(cx + 8, cy - 8, 6.5, 0, Math.PI * 2);
  ctx.fill();
  // Blanket over them
  ctx.fillStyle = eraDef.id === 1 ? '#b45309' : eraDef.id === 2 ? '#0284c7' : eraDef.id === 3 ? '#be185d' : eraDef.id === 4 ? '#6d28d9' : '#15803d';
  roundRect(ctx, cx - 20, cy - 2, 40, 20, 6);
  ctx.fill();
  // Little roof / flap
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 9px system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('HOME', cx, cy + 9);

  // Core HP bar
  const frac = Math.max(0, state.houseHp / Math.max(1, state.houseMaxHp));
  ctx.fillStyle = '#18181b';
  roundRect(ctx, cx - 26, cy - 32, 52, 7, 3);
  ctx.fill();
  ctx.fillStyle = frac > 0.5 ? '#4ade80' : frac > 0.25 ? '#facc15' : '#ef4444';
  roundRect(ctx, cx - 25, cy - 31, 50 * frac, 5, 2.5);
  ctx.fill();
  ctx.restore();
}

function drawTower(
  ctx: CanvasRenderingContext2D,
  tw: TowerState,
  selected: boolean,
  now: number
) {
  const def = TOWER_DEFS[tw.type];
  const fusion = tw.fusionId ? TOWER_FUSIONS.find((f) => f.id === tw.fusionId) : null;
  const bounce = tw.pulseTimer > 0 ? 1 + tw.pulseTimer * 0.35 : 1;

  ctx.save();
  ctx.translate(tw.x, tw.y);
  ctx.scale(bounce, bounce);

  // Selection ring
  if (selected) {
    ctx.beginPath();
    ctx.arc(0, 0, 25, 0, Math.PI * 2);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Fusion aura
  if (fusion) {
    ctx.beginPath();
    ctx.arc(0, 0, 22 + Math.sin(now * 6) * 2, 0, Math.PI * 2);
    ctx.fillStyle = hexAlpha(fusion.color, 0.28);
    ctx.fill();
  }

  // Base pedestal
  ctx.fillStyle = fusion ? fusion.color : def.color;
  roundRect(ctx, -18, -18, 36, 36, 10);
  ctx.fill();
  ctx.strokeStyle = tw.branch ? '#fde047' : def.accent;
  ctx.lineWidth = tw.level >= 4 ? 3 : 2;
  ctx.stroke();

  // Icon
  ctx.font = '20px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fusion ? fusion.icon : def.icon, 0, 1);

  // Level stars
  ctx.fillStyle = '#18181b';
  roundRect(ctx, -16, 12, 32, 10, 4);
  ctx.fill();
  ctx.fillStyle = fusion ? '#fde047' : '#fef3c7';
  ctx.font = 'bold 8.5px system-ui';
  ctx.fillText(fusion ? 'MAX★' : `L${tw.level}${tw.branch ?? ''}`, 0, 17.5);

  // HP bar if damaged
  if (tw.hp < tw.maxHp) {
    const frac = Math.max(0, tw.hp / Math.max(1, tw.maxHp));
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-16, -24, 32, 4);
    ctx.fillStyle = frac > 0.5 ? '#4ade80' : '#fb7185';
    ctx.fillRect(-15, -23, 30 * frac, 2);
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
  const pal = FUR_PALETTES[k.fur] ?? FUR_PALETTES.tabby;
  const bob = Math.abs(Math.sin(k.animTime * (k.stats.hasteTimer > 0 ? 14 : 7))) * (Math.hypot(k.vx, k.vy) > 10 ? 3.5 : 1);
  const earTwitch = Math.sin(now * 5 + k.animTime) * 0.08;

  ctx.save();
  ctx.translate(k.x, k.y);

  // Ground shadow
  ctx.beginPath();
  ctx.ellipse(0, 13, 13, 5.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fill();

  // Haste aura
  if (k.stats.hasteTimer > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, 21 + Math.sin(now * 16) * 2, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(192,132,252,0.85)';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Local player ring
  if (isLocal) {
    ctx.beginPath();
    ctx.arc(0, 2, 18, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.7)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  if (k.downed) {
    ctx.globalAlpha = 0.6;
  }

  ctx.translate(0, -bob);

  // Wagging tail
  ctx.save();
  ctx.strokeStyle = pal.body;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const wag = Math.sin(now * 7 + k.animTime) * 5;
  ctx.beginPath();
  ctx.moveTo(-10, 6);
  ctx.quadraticCurveTo(-20, -2 + wag, -16, -12 + wag);
  ctx.stroke();
  ctx.restore();

  // Ears
  ctx.save();
  ctx.fillStyle = pal.body;
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.6;
  // Left ear
  ctx.beginPath();
  ctx.moveTo(-11, -5);
  ctx.lineTo(-13 + earTwitch * 10, -18);
  ctx.lineTo(-3, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Right ear
  ctx.beginPath();
  ctx.moveTo(11, -5);
  ctx.lineTo(13 - earTwitch * 10, -18);
  ctx.lineTo(3, -11);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Ear inners
  ctx.fillStyle = pal.earInner;
  ctx.beginPath();
  ctx.moveTo(-9, -7);
  ctx.lineTo(-10.5, -14);
  ctx.lineTo(-5, -10);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, -7);
  ctx.lineTo(10.5, -14);
  ctx.lineTo(5, -10);
  ctx.fill();
  ctx.restore();

  // Chubby kitten body/head
  ctx.fillStyle = k.flashTimer > 0 ? '#ffffff' : pal.body;
  ctx.beginPath();
  ctx.ellipse(0, 1, 14, 12.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Belly patch
  ctx.fillStyle = pal.belly;
  ctx.beginPath();
  ctx.ellipse(0, 5.5, 7.5, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tabby forehead stripes
  ctx.fillStyle = pal.stripe;
  ctx.fillRect(-1.5, -9, 3, 4.5);
  ctx.fillRect(-6, -8, 2.2, 3.5);
  ctx.fillRect(3.8, -8, 2.2, 3.5);

  // Cute face (sleepy eyes during Nap or KO)
  if (isNap || k.downed) {
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(-5, -1, 2.8, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5, -1, 2.8, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(-5, -1, 2.3, 0, Math.PI * 2);
    ctx.arc(5, -1, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.2, -1.8, 0.9, 0, Math.PI * 2);
    ctx.arc(5.8, -1.8, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  // Tiny pink nose
  ctx.fillStyle = pal.nose;
  ctx.beginPath();
  ctx.arc(0, 2, 1.8, 0, Math.PI * 2);
  ctx.fill();

  // Tiny crown if has Apex evolution!
  if (k.purchasedApexIds.length > 0) {
    ctx.font = '12px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText('👑', 0, -20);
  }

  // Nap Zzz bubbles
  if (isNap) {
    const zOff = (now * 16) % 18;
    ctx.fillStyle = '#e0f2fe';
    ctx.font = 'bold 11px system-ui';
    ctx.fillText('Zzz', 14, -12 - zOff);
  }

  // Name & HP/Shield bar
  ctx.globalAlpha = 1;
  ctx.font = 'bold 9.5px system-ui';
  ctx.textAlign = 'center';
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#18181b';
  ctx.strokeText(k.name, 0, -24);
  ctx.fillStyle = isLocal ? '#fde047' : '#f8fafc';
  ctx.fillText(k.name, 0, -24);

  const hpFrac = Math.max(0, k.hp / Math.max(1, k.maxHp));
  ctx.fillStyle = '#18181b';
  ctx.fillRect(-14, 15, 28, 4.5);
  ctx.fillStyle = k.downed ? '#fb7185' : '#4ade80';
  ctx.fillRect(-13, 16, 26 * hpFrac, 2.5);
  if (k.shield > 0) {
    const sFrac = Math.min(1, k.shield / Math.max(1, k.maxShield));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-13, 13.5, 26 * sFrac, 2);
  }

  if (k.downed) {
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 10px system-ui';
    ctx.fillText(`REV ${Math.ceil(k.downedTimer)}s`, 0, -34);
  }

  ctx.restore();
}

function drawEnemy(ctx: CanvasRenderingContext2D, e: EnemyState, now: number) {
  const def = ENEMY_DEFS[e.defId];
  const r = e.radius;
  const wobble = Math.sin(now * 9 + e.animSeed) * 2;

  ctx.save();
  ctx.translate(e.x, e.y + wobble * 0.5);

  // Shadow
  ctx.beginPath();
  ctx.ellipse(0, r * 0.78, r * 0.85, r * 0.35, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.fill();

  // Shield bubble
  if (e.shield > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, r + 4.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(56,189,248,0.85)';
    ctx.lineWidth = 2.4;
    ctx.fillStyle = 'rgba(56,189,248,0.16)';
    ctx.fill();
    ctx.stroke();
  }

  // Critter ears
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : (def?.color ?? '#9ca3af');
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(-r * 0.65, -r * 0.62, r * 0.38, 0, Math.PI * 2);
  ctx.arc(r * 0.65, -r * 0.62, r * 0.38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Body
  ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : (def?.color ?? '#9ca3af');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = e.isBoss ? '#fde047' : '#18181b';
  ctx.lineWidth = e.isBoss ? 3 : 1.8;
  ctx.stroke();

  // Goofy eyes
  ctx.fillStyle = def?.hat === 'mask' ? '#18181b' : '#ffffff';
  if (def?.hat === 'mask') {
    roundRect(ctx, -r * 0.72, -r * 0.36, r * 1.44, r * 0.44, 5);
    ctx.fill();
  }
  ctx.fillStyle = def?.hat === 'laser' ? '#ef4444' : '#18181b';
  ctx.beginPath();
  ctx.arc(-r * 0.32, -r * 0.14, Math.max(2, r * 0.14), 0, Math.PI * 2);
  ctx.arc(r * 0.32, -r * 0.14, Math.max(2, r * 0.14), 0, Math.PI * 2);
  ctx.fill();

  // Goofy hats!
  ctx.font = `${Math.round(r * 0.9)}px system-ui`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (def?.hat === 'tincan') ctx.fillText('🥫', 0, -r * 0.92);
  else if (def?.hat === 'helmet') ctx.fillText('⛑️', 0, -r * 0.9);
  else if (def?.hat === 'crown') ctx.fillText('👑', 0, -r * 0.95);
  else if (def?.hat === 'trashlid') ctx.fillText('🛡️', -r * 0.7, 0);
  else if (def?.hat === 'goggles') ctx.fillText('🥽', 0, -r * 0.55);

  // Status tag dots
  const activeStatuses = Object.keys(e.statuses) as StatusTag[];
  if (activeStatuses.length > 0) {
    activeStatuses.forEach((st, idx) => {
      const mx = (idx - (activeStatuses.length - 1) / 2) * 11;
      ctx.font = '10px system-ui';
      ctx.fillText(TAG_META[st].icon, mx, r + 9);
    });
  }

  // HP bar
  if (e.hp < e.maxHp || e.isBoss) {
    const bw = e.isBoss ? 56 : Math.max(24, r * 1.9);
    const frac = Math.max(0, e.hp / Math.max(1, e.maxHp));
    ctx.fillStyle = '#18181b';
    ctx.fillRect(-bw / 2, -r - 10, bw, e.isBoss ? 6 : 4);
    ctx.fillStyle = e.isBoss ? '#f43f5e' : '#ef4444';
    ctx.fillRect(-bw / 2 + 1, -r - 9, (bw - 2) * frac, e.isBoss ? 4 : 2);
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
