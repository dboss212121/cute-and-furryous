import type { TowerState, Vec2 } from './types';

export function buildBlockedSet(
  obstacles: Vec2[],
  towers: TowerState[],
  extraBlock?: Vec2
): Set<string> {
  const blocked = new Set<string>();
  for (const o of obstacles) blocked.add(`${o.x},${o.y}`);
  for (const t of towers) blocked.add(`${t.gx},${t.gy}`);
  if (extraBlock) blocked.add(`${extraBlock.x},${extraBlock.y}`);
  return blocked;
}

export function computeDistanceField(
  gridW: number,
  gridH: number,
  coreGx: number,
  coreGy: number,
  blocked: Set<string>
): Int16Array {
  const dist = new Int16Array(gridW * gridH);
  dist.fill(-1);
  const qx = new Int16Array(gridW * gridH);
  const qy = new Int16Array(gridW * gridH);
  let head = 0;
  let tail = 0;

  const coreKey = coreGy * gridW + coreGx;
  dist[coreKey] = 0;
  qx[tail] = coreGx;
  qy[tail] = coreGy;
  tail++;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];

  while (head < tail) {
    const cx = qx[head];
    const cy = qy[head];
    head++;
    const cd = dist[cy * gridW + cx];

    for (const [dx, dy] of dirs) {
      const nx = cx + dx;
      const ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= gridW || ny >= gridH) continue;
      const idx = ny * gridW + nx;
      if (dist[idx] !== -1) continue;
      if (blocked.has(`${nx},${ny}`)) continue;
      dist[idx] = cd + 1;
      qx[tail] = nx;
      qy[tail] = ny;
      tail++;
    }
  }
  return dist;
}

export function canPlaceTower(
  gridW: number,
  gridH: number,
  gx: number,
  gy: number,
  coreGx: number,
  coreGy: number,
  spawns: Vec2[],
  obstacles: Vec2[],
  towers: TowerState[]
): { ok: boolean; reason?: string } {
  if (gx < 0 || gy < 0 || gx >= gridW || gy >= gridH) {
    return { ok: false, reason: 'Out of bounds!' };
  }
  if (gx === coreGx && gy === coreGy) {
    return { ok: false, reason: 'That’s Sam & Maya’s bed!' };
  }
  if (Math.abs(gx - coreGx) <= 0 && Math.abs(gy - coreGy) <= 0) {
    return { ok: false, reason: 'Too close to the bed!' };
  }
  for (const s of spawns) {
    if (Math.max(Math.abs(s.x - gx), Math.abs(s.y - gy)) <= 1) {
      return { ok: false, reason: 'Keep a 2-tile buffer around critter doors!' };
    }
  }
  for (const o of obstacles) {
    if (o.x === gx && o.y === gy) return { ok: false, reason: 'Obstacle in the way!' };
  }
  for (const t of towers) {
    if (t.gx === gx && t.gy === gy) return { ok: false, reason: 'Already a tower there!' };
  }

  // Ensure every spawn still has a valid path to the core
  const blocked = buildBlockedSet(obstacles, towers, { x: gx, y: gy });
  const field = computeDistanceField(gridW, gridH, coreGx, coreGy, blocked);
  for (const s of spawns) {
    if (field[s.y * gridW + s.x] === -1) {
      return { ok: false, reason: 'Critters need a path to reach us!' };
    }
  }
  return { ok: true };
}

export function getFlowDirection(
  dist: Int16Array,
  gridW: number,
  gridH: number,
  gx: number,
  gy: number
): Vec2 | null {
  const cx = Math.max(0, Math.min(gridW - 1, gx));
  const cy = Math.max(0, Math.min(gridH - 1, gy));
  const cur = dist[cy * gridW + cx];
  if (cur === 0) return { x: 0, y: 0 };

  let bestX = cx;
  let bestY = cy;
  let bestD = cur === -1 ? 9999 : cur;

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [dx, dy] of dirs) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (nx < 0 || ny < 0 || nx >= gridW || ny >= gridH) continue;
    const nd = dist[ny * gridW + nx];
    if (nd !== -1 && nd < bestD) {
      bestD = nd;
      bestX = nx;
      bestY = ny;
    }
  }
  if (bestX === cx && bestY === cy) return null;
  return { x: bestX - cx, y: bestY - cy };
}
