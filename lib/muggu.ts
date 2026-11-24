/**
 * Sikku muggu (kolam) generator.
 *
 * Dots (pulli) sit on an `cols × rows` grid at odd coordinates (2i+1, 2j+1)
 * inside the box [0, 2·cols] × [0, 2·rows]. The line runs diagonally between
 * the dots, passing through the midpoints between neighbouring dots, and
 * bounces off the box edges — which draws a loop around each edge dot.
 *
 * Without internal mirrors this gives gcd(cols, rows) closed loops, so a grid
 * with coprime sides (e.g. 4 × 5) is drawn as ONE unbroken line — the
 * traditional sikku muggu, and the site's motif.
 */

export type Pt = { x: number; y: number };

export interface Muggu {
  width: number;
  height: number;
  dots: Pt[];
  loops: Pt[][];
}

function key(p: Pt, dx: number, dy: number) {
  return `${p.x},${p.y},${dx},${dy}`;
}

function traceLoop(cols: number, rows: number, start: Pt, sdx: number, sdy: number, seen: Set<string>): Pt[] {
  const W = 2 * cols;
  const H = 2 * rows;
  const pts: Pt[] = [];
  let p = { ...start };
  let dx = sdx;
  let dy = sdy;
  for (let guard = 0; guard < 8 * W * H; guard++) {
    // Reflect at the boundary *before* stepping, so the corner of the turn
    // sits on the edge point and the curve wraps around the neighbouring dot.
    if (p.x === 0 && dx < 0) dx = 1;
    if (p.x === W && dx > 0) dx = -1;
    if (p.y === 0 && dy < 0) dy = 1;
    if (p.y === H && dy > 0) dy = -1;
    const k = key(p, dx, dy);
    if (seen.has(k)) break;
    seen.add(k);
    pts.push({ ...p });
    p = { x: p.x + dx, y: p.y + dy };
  }
  return pts;
}

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export function makeMuggu(cols: number, rows: number): Muggu {
  if (cols < 1 || rows < 1) throw new Error("grid must be at least 1 × 1");
  const dots: Pt[] = [];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) dots.push({ x: 2 * i + 1, y: 2 * j + 1 });

  const seen = new Set<string>();
  const loops: Pt[][] = [];
  // Every loop passes through the top edge; start one from each unseen top
  // edge point heading down-right until all loops are found.
  const expected = gcd(cols, rows);
  for (let i = 0; i < cols && loops.length < expected; i++) {
    const start = { x: 2 * i + 1, y: 0 };
    // y = 0 reflects dy to +1, so both incoming directions land in the same state.
    if (seen.has(key(start, 1, 1)) || seen.has(key(start, -1, 1))) continue;
    loops.push(traceLoop(cols, rows, start, 1, 1, seen));
  }
  return { width: 2 * cols, height: 2 * rows, dots, loops };
}

const fmt = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/**
 * Tangent of travel at loop[i]: the average of the incoming and outgoing
 * steps. Where the line runs straight through a crossing that is the
 * diagonal; where it bounces off an edge it is parallel to the edge, which
 * turns the bounce into a round loop around the edge dot.
 */
function tangent(loop: Pt[], i: number): Pt {
  const n = loop.length;
  const prev = loop[(i - 1 + n) % n];
  const next = loop[(i + 1) % n];
  const t = { x: next.x - prev.x, y: next.y - prev.y };
  const len = Math.hypot(t.x, t.y) || 1;
  return { x: t.x / len, y: t.y / len };
}

/** The one dot a diagonal step passes closest to (odd–odd point nearest its middle). */
function hugDot(p: Pt, q: Pt): Pt {
  const mx = (p.x + q.x) / 2; // always k + 0.5
  const my = (p.y + q.y) / 2;
  const odd = (v: number) => (Math.floor(v) % 2 === 1 ? Math.floor(v) : Math.ceil(v));
  return { x: odd(mx), y: odd(my) };
}

const HANDLE = 0.55; // along the line of travel, in grid units
const BOW = 0.26; // sideways, away from the dot being passed

/**
 * Closed SVG path through a loop, drawn the way a muggu is drawn by hand.
 * Every step bows outward around the dot it passes, so each dot sits inside
 * a rounded cell; at crossings the bows on either side cancel and the line
 * passes straight through on the diagonal; at the edges the line wraps the
 * edge dot in a round loop. One smooth line throughout.
 */
export function loopToPath(loop: Pt[], scale = 1, offset = 0): string {
  const n = loop.length;
  if (n < 3) return "";
  const s = (p: Pt) => `${fmt(p.x * scale + offset)} ${fmt(p.y * scale + offset)}`;
  const tans = loop.map((_, i) => tangent(loop, i));
  // A bounce point's tangent runs along the edge (one component is 0).
  const isBounce = tans.map((t) => Math.abs(t.x) < 1e-9 || Math.abs(t.y) < 1e-9);
  let d = `M ${s(loop[0])}`;
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const p = loop[i];
    const q = loop[j];
    const c = hugDot(p, q);
    // unit vector from the dot to the step's middle — the direction to bow in
    const ux = (p.x + q.x) / 2 - c.x;
    const uy = (p.y + q.y) / 2 - c.y;
    const ul = Math.hypot(ux, uy) || 1;
    const bow = (k: number) => (isBounce[k] ? 0 : BOW);
    const h = (k: number) => (isBounce[k] ? HANDLE * 1.35 : HANDLE);
    const c1 = {
      x: p.x + h(i) * tans[i].x + bow(i) * (ux / ul),
      y: p.y + h(i) * tans[i].y + bow(i) * (uy / ul),
    };
    const c2 = {
      x: q.x - h(j) * tans[j].x + bow(j) * (ux / ul),
      y: q.y - h(j) * tans[j].y + bow(j) * (uy / ul),
    };
    d += ` C ${s(c1)} ${s(c2)} ${s(q)}`;
  }
  return `${d} Z`;
}
