// Canopy Scan: the world. A pure, seeded model of a lowland Maya city (meters, x east, z south, y up) and the point sampler for it.
// Nothing here touches three.js or the clock: the same window always gives the same points.
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), ux), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), ux), uy); }
const fbm = (x, y, s) => vnoise(x, y, s) * 0.6 + vnoise(x * 2.1, y * 2.1, s + 3) * 0.28 + vnoise(x * 4.3, y * 4.3, s + 7) * 0.12;

// ---------------------------------------------------------------- terrain
export const FLATS = [[-1500, 0, 160]];
export const FORT = { x: 900, z: 0, hill: 26, rHill: 118, rWall: 96, rDitch: 111 };
const RES = { x: 135, z: 112, r: 28, depth: 3.6 };   // a reservoir
export function terrain(x, z) {
  // gently rolling karst, nearly flat under the city core and along the big causeway
  let a = 1;
  const core = smooth(300, 460, Math.hypot(x, z)); a *= 0.12 + 0.88 * core;
  for (let i = 0; i < FLATS.length; i++) { const f = FLATS[i]; a *= 0.1 + 0.9 * smooth(f[2], f[2] + 90, Math.hypot(x - f[0], z - f[1])); }
  if (z > 90 && z < 1700) a *= 0.2 + 0.8 * smooth(55, 150, Math.abs(x));
  let h = (4.8 * fbm(x / 170, z / 170, 11) + 1.3 * fbm(x / 38, z / 38, 5)) * a + 0.25 * vnoise(x / 9, z / 9, 2);
  const rr = Math.hypot(x - RES.x, z - RES.z); h -= RES.depth * (1 - smooth(RES.r - 10, RES.r, rr));
  // the hill fort: a rounded hill with terraced flanks and a ditch ring
  const fx = x - FORT.x, fz = z - FORT.z, fr = Math.hypot(fx, fz);
  if (fr < 260) {
    const hill = FORT.hill * Math.exp(-Math.pow(fr / FORT.rHill, 2.2));
    const tread = 2.4, q = Math.floor(hill / tread) * tread, f = hill / tread - Math.floor(hill / tread);
    const terr = q + tread * smooth(0.78, 1.0, f);               // flat treads with short risers
    const flank = smooth(24, 38, fr) * (1 - smooth(FORT.rWall - 8, FORT.rWall - 2, fr));   // terraces only on the flank
    h += lerp(hill, terr, flank);
    h -= 4.6 * (1 - smooth(0, 4.5, Math.abs(fr - FORT.rDitch)));  // the ditch
  }
  return h;
}

// ---------------------------------------------------------------- boxes
// kind 1 building (yellow), 2 earthwork (lime), sp = point spacing in meters
let BOXES = null;
function B(cx, cz, hw, hd, y0, y1, o) { return Object.assign({ cx, cz, hw, hd, y0, y1, rot: 0, kind: 1, sp: 1.0 }, o || {}); }
function pyramid(out, cx, cz, base, tiers, rise, inset, o) {
  // stepped pyramid with a three-step stair per tier on its 'face' side (dx, dz unit vector); steps rise toward the next tier face
  const { face = [-1, 0], sp = 0.5, stairW = 4.4 } = o || {};
  const hw0 = base / 2;
  for (let k = 0; k < tiers; k++) out.push(B(cx, cz, hw0 - inset * k, hw0 - inset * k, k * rise - 2, (k + 1) * rise, { sp, tier: k }));
  for (let k = -1; k < tiers - 1; k++) {
    const hwf = hw0 - inset * (k + 1), L = (k + 1) * rise;
    for (let j = 0; j < 3; j++) {
      const dj = inset * (3 - j) / 3, off = hwf + dj / 2;
      const bx = cx + face[0] * off, bz = cz + face[1] * off, hx = face[0] !== 0 ? dj / 2 : stairW, hz = face[1] !== 0 ? dj / 2 : stairW;
      out.push(B(bx, bz, hx, hz, L - 1.5, L + rise * (j + 1) / 3, { sp: sp * 0.8, stair: 1 }));
    }
  }
  return hw0 - inset * (tiers - 1);
}
function templeOn(out, cx, cz, hwTop, topY, w, d, h, comb, o) {
  out.push(B(cx, cz, w, d, topY, topY + h, Object.assign({ sp: 0.45 }, o)));
  out.push(B(cx, cz, w * 0.8, d * 0.28, topY + h, topY + h + comb, Object.assign({ sp: 0.45 }, o)));       // the roof comb
  out.push(B(cx + (o && o.face ? o.face[0] * (w + 1.4) : 0), cz + (o && o.face ? o.face[1] * (d + 1.4) : 0), (o && o.face && o.face[0] ? 1.4 : w * 0.6), (o && o.face && o.face[1] ? 1.4 : d * 0.6), topY, topY + h * 0.3, { sp: 0.4 }));  // doorstep
}
function stairRun(out, x0, z0, x1, z1, hw, y0, y1, n, o) {
  // a straight stair: n steps from (x0,z0) at height y0 to (x1,z1) at y1 (each step is a box that reaches down to the ground)
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz), ang = Math.atan2(dz, dx);
  for (let i = 0; i < n; i++) {
    const a = i / n, b = (i + 1) / n, c = (a + b) / 2;
    out.push(B(x0 + dx * c, z0 + dz * c, len / n / 2, hw, y0 - 1, y0 + (y1 - y0) * b, { rot: ang, sp: 0.5, kind: 1, stair: 1 }));
  }
}
export function structures() {
  if (BOXES) return BOXES;
  const o = [];
  // Great Plaza
  o.push(B(0, 0, 55, 35, -2, 0.9, { sp: 1.25, kind: 2 }));
  // Temple I (east of the plaza, stair on its west face): nine tiers
  { const top = pyramid(o, 86, 0, 46, 9, 3.6, 1.6, { face: [-1, 0], sp: 0.55, stairW: 4.6 }); templeOn(o, 86, 0, top, 9 * 3.6, 5.6, 3.6, 8, 6, { face: [-1, 0] }); }
  // Temple II (west of the plaza, stair on its east face): seven tiers
  { const top = pyramid(o, -86, 0, 38, 7, 3.4, 1.7, { face: [1, 0], sp: 0.55, stairW: 4 }); templeOn(o, -86, 0, top, 7 * 3.4, 4.6, 3, 6.5, 4.5, { face: [1, 0] }); }
  // North Acropolis: a long platform with five small temples and a stair down to the plaza
  o.push(B(0, -72, 54, 25, -2, 10, { sp: 0.9 }));
  stairRun(o, 0, -36.5, 0, -46.5, 8, 0.9, 10, 9);
  [-40, -20, 0, 20, 40].forEach((x, i) => {
    const big = i === 2, base = big ? 18 : 13, tiers = big ? 5 : 4;
    const top = pyramid(o.__tmp = [], x, -62, base, tiers, 2.2, 1.0, { face: [0, 1], sp: 0.5, stairW: 2.4 });
    o.__tmp.forEach((b) => { b.y0 += 10; b.y1 += 10; o.push(b); });
    templeOn(o, x, -62, top, 10 + tiers * 2.2, big ? 4 : 3, big ? 3 : 2.4, 4.2, 2.6, { face: [0, 1] });
  });
  // Central Acropolis: a palace platform with long range buildings round courtyards
  o.push(B(0, 78, 48, 34, -2, 6, { sp: 0.9 }));
  [[-24, 62, 16, 4, 6, 7], [24, 62, 16, 4, 6, 7], [0, 96, 30, 4.5, 6, 7.5], [-34, 80, 4, 12, 6, 6.5], [34, 80, 4, 12, 6, 6.5], [0, 80, 5, 5, 6, 12]].forEach(([x, z, hw, hd, y0, h]) => o.push(B(x, z, hw, hd, y0, y0 + h, { sp: 0.6 })));
  stairRun(o, 0, 113, 0, 120, 8, 0.1, 6, 6);   // the stair down to the south causeway
  // Ballcourt: two parallel mounds with an alley
  o.push(B(38, 140, 14, 4.2, -1, 4.2, { sp: 0.6 }), B(38, 152, 14, 4.2, -1, 4.2, { sp: 0.6 }));
  // E-group: a radial pyramid on the west, a long platform with three temples on the east
  pyramid(o, -190, 150, 26, 4, 2.6, 2.2, { face: [1, 0], sp: 0.6, stairW: 3 });
  o.push(B(-112, 150, 6, 32, -1, 3, { sp: 0.8 }));
  [120, 150, 180].forEach((z) => o.push(B(-112, z, 3.2, 3.2, 3, 7.2, { sp: 0.5 })));
  // causeways (sacbeob): raised 2.6 m, 14 to 16 m wide
  o.push(B(0, 112 + 760, 7.5, 760, -3, 2.6, { sp: 1.2, kind: 2, causeway: 1 }));                          // south, 1520 m
  o.push(B(-103 - 230, 0, 230, 8, -3, 2.4, { sp: 1.2, kind: 2, causeway: 1 }));                          // west
  { const a = -Math.PI / 4, L = 380, cx = 60 + Math.cos(a) * L / 2, cz = -96 + Math.sin(a) * L / 2; o.push(B(cx, cz, L / 2, 7, -3, 2.5, { rot: a, sp: 1.2, kind: 2, causeway: 1 })); }   // north-east
  { const a = Math.atan2(150 - 78, -150 + 48), L = 130, cx = -48 + Math.cos(a) * L / 2, cz = 78 + Math.sin(a) * L / 2; o.push(B(cx, cz, L / 2, 6, -3, 2.3, { rot: a, sp: 1.0, kind: 2, causeway: 1 })); }  // to the E-group
  // a far temple at the south end of the long causeway
  { const top = pyramid(o.__tmp = [], 0, 1560, 34, 6, 3.2, 1.9, { face: [0, -1], sp: 1.0, stairW: 3.5 }); o.__tmp.forEach((b) => o.push(b)); }
  // the hill fort: a rampart ring (24 segments), a small temple on the summit
  const seg = 28, rr = FORT.rWall;
  for (let i = 0; i < seg; i++) {
    const a = (i + 0.5) / seg * Math.PI * 2, L = 2 * Math.PI * rr / seg * 0.5 + 0.4;
    if (i === 6 || i === 7) continue;                     // a gate gap
    const th = terrain(FORT.x + Math.cos(a) * rr, FORT.z + Math.sin(a) * rr);
    o.push(B(FORT.x + Math.cos(a) * rr, FORT.z + Math.sin(a) * rr, 6, L, th - 2, th + 6.2, { rot: a, sp: 0.8, kind: 2, wall: 1 }));
  }
  { const th = FORT.hill; pyramid(o.__tmp = [], FORT.x, FORT.z, 20, 3, 2.4, 1.6, { face: [-1, 0], sp: 0.5, stairW: 3 }); o.__tmp.forEach((b) => { b.y0 += th; b.y1 += th; o.push(b); }); o.push(B(FORT.x, FORT.z, 3.6, 2.8, th + 7.2, th + 12, { sp: 0.45 })); }
  delete o.__tmp;
  BOXES = o; prepHash(o); return o;
}

// ---------------------------------------------------------------- spatial hash for coverage tests
const CELL = 32; let HASH = null;
function prepBox(b) { b.c = Math.cos(b.rot); b.s = Math.sin(b.rot); const ex = Math.abs(b.c) * b.hw + Math.abs(b.s) * b.hd, ez = Math.abs(b.s) * b.hw + Math.abs(b.c) * b.hd; b.x0 = b.cx - ex; b.x1 = b.cx + ex; b.z0 = b.cz - ez; b.z1 = b.cz + ez; }
function insert(h, b) { for (let i = Math.floor(b.x0 / CELL); i <= Math.floor(b.x1 / CELL); i++) for (let j = Math.floor(b.z0 / CELL); j <= Math.floor(b.z1 / CELL); j++) { const k = i + "," + j; (h.get(k) || h.set(k, []).get(k)).push(b); } }
function prepHash(list) { HASH = new Map(); list.forEach((b) => { prepBox(b); insert(HASH, b); }); }
function local(b, x, z) { const dx = x - b.cx, dz = z - b.cz; return [dx * b.c + dz * b.s, -dx * b.s + dz * b.c]; }
const NONE = [];
function near(x, z, extra) { const a = HASH.get(Math.floor(x / CELL) + "," + Math.floor(z / CELL)) || NONE; return extra && extra.length ? a.concat(extra) : a; }
export function covered(x, y, z, self, extra, eps = 0.05) {
  const l = near(x, z, extra);
  for (let i = 0; i < l.length; i++) { const b = l[i]; if (b === self) continue; if (y > b.y1 - 0.04 || y < b.y0) continue; const [u, v] = local(b, x, z); if (Math.abs(u) <= b.hw + eps && Math.abs(v) <= b.hd + eps) return true; }
  return false;
}
export function surfaceY(x, z, extra) {
  let y = terrain(x, z); const l = near(x, z, extra);
  for (let i = 0; i < l.length; i++) { const b = l[i], [u, v] = local(b, x, z); if (Math.abs(u) <= b.hw && Math.abs(v) <= b.hd && b.y1 > y) y = b.y1; }
  return y;
}

// ---------------------------------------------------------------- house groups: four low mounds round a patio, in jittered cells
export function houseGroups(x0, z0, x1, z1) {
  const out = [], C = 36;
  for (let i = Math.floor(x0 / C); i <= Math.floor(x1 / C); i++) for (let j = Math.floor(z0 / C); j <= Math.floor(z1 / C); j++) {
    const cx = (i + 0.15 + 0.7 * hash2(i, j, 1)) * C, cz = (j + 0.15 + 0.7 * hash2(i, j, 2)) * C;
    const r = Math.hypot(cx, cz), fr = Math.hypot(cx - FORT.x, cz - FORT.z);
    const p = lerp(0.92, 0.5, smooth(80, 560, r)) * (r < 130 ? 0.55 : 1);
    if (hash2(i, j, 3) > p || fr < 250 || (Math.abs(cx) < 140 && cz > 70 && cz < 1700 && Math.abs(cx) < 22)) continue;
    if (cx > 28 && cx < 245 && cz > 80 && cz < 150 && Math.hypot(cx - RES.x, cz - RES.z) < RES.r + 10) continue;
    const rot = (hash2(i, j, 4) - 0.5) * 0.32 + (hash2(i, j, 5) > 0.7 ? 0.5 : 0);
    out.push({ cx, cz, rot, patio: 7 + 3 * hash2(i, j, 6), i, j });
  }
  return out;
}
function houseBoxes(g) {
  const o = [], c = Math.cos(g.rot), s = Math.sin(g.rot), e = g.patio;
  [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach(([dx, dz], k) => {
    if (hash2(g.i, g.j, 20 + k) < 0.12) return;                       // some groups have three
    const w = 2.6 + 1.8 * hash2(g.i, g.j, 30 + k), d = 1.6 + 1.2 * hash2(g.i, g.j, 40 + k), h = 0.5 + 1.1 * hash2(g.i, g.j, 50 + k);
    const lx = dx * (e + (dx ? d : w) * 0.6), lz = dz * (e + (dz ? d : w) * 0.6), x = g.cx + lx * c - lz * s, z = g.cz + lx * s + lz * c, ty = terrain(x, z);
    const hw = dx ? d : w, hd = dz ? d : w, big = hw >= hd, hr = h * 0.62 + 0.25;
    o.push(B(x, z, hw, hd, ty - 0.5, ty + h, { rot: g.rot, sp: 0.56, kind: 1, house: 1 }));
    // roof: a ridge box along the long side, narrower than the walls, so the cloud has a gable line and eaves
    o.push(B(x, z, big ? hw * 1.12 : hw * 0.42, big ? hd * 0.42 : hd * 1.12, ty + h, ty + h + hr, { rot: g.rot, sp: 0.5, kind: 1, house: 1 }));
    if (hash2(g.i, g.j, 60 + k) > 0.55) o.push(B(x + (big ? hw * 0.9 : 0) * c, z + (big ? hw * 0.9 : 0) * s, 0.5, 0.5, ty + h + hr, ty + h + hr + 0.7, { rot: g.rot, sp: 0.35, kind: 1, house: 1 }));  // a chimney or roof lantern on some
    if (hash2(g.i, g.j, 70 + k) > 0.6) o.push(B(x - dx * (hw * 0.5 + 1.2) * c + dz * (hd * 0.5 + 1.2) * s, z - dx * (hw * 0.5 + 1.2) * s - dz * (hd * 0.5 + 1.2) * c, 1.0 + 0.6 * hash2(g.i, g.j, 80 + k), 0.9, ty - 0.5, ty + h * 0.45, { rot: g.rot, sp: 0.5, kind: 1, house: 1 }));  // a lean-to annex
  });
  o.push(B(g.cx, g.cz, 1.1, 1.1, terrain(g.cx, g.cz) - 0.5, terrain(g.cx, g.cz) + 0.55, { rot: g.rot, sp: 0.35, kind: 1, house: 1 }));   // the well in the patio
  return o;
}

// ---------------------------------------------------------------- the point sampler
// out: arrays of floats. One growable store per layer; layout per ground point: x y z, rel, shade, kind (0 ground 1 building 2 earthwork), edge, seed
class Store { constructor() { this.a = []; } push(...v) { for (let i = 0; i < v.length; i++) this.a.push(v[i]); } get n() { return this.a.length / 8; } }
const L = (() => { const v = [-0.5, 0.78, -0.4], m = Math.hypot(...v); return v.map((q) => q / m); })();
function shadeOf(nx, ny, nz) { const d = nx * L[0] + ny * L[1] + nz * L[2]; return clamp(0.5 + 0.62 * d, 0.2, 1.0); }
function terrainNormal(x, z) { const e = 1.1, hx = terrain(x + e, z) - terrain(x - e, z), hz = terrain(x, z + e) - terrain(x, z - e); const m = Math.hypot(hx, 2 * e, hz); return [-hx / m, 2 * e / m, -hz / m]; }

export function generate(win) {
  const { cx, cz, w, d, gs, canopyCell = 0, spMul = null, houses = true } = win;
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - d / 2, z1 = cz + d / 2;
  const mul = (x, z) => (spMul ? spMul(x, z) : 1);
  const extra = (win.extraBoxes || []).slice();
  extra.forEach(prepBox);
  if (houses && win.houseOn !== false) { houseGroups(x0 - 20, z0 - 20, x1 + 20, z1 + 20).forEach((g) => houseBoxes(g).forEach((b) => { prepBox(b); extra.push(b); })); }
  // extra boxes join the lookup through a local hash overlay
  const overlay = new Map(); extra.forEach((b) => insert(overlay, b));
  const nearAll = (x, z) => { const k = Math.floor(x / CELL) + "," + Math.floor(z / CELL); const a = HASH.get(k) || NONE, b = overlay.get(k) || NONE; return b.length ? a.concat(b) : a; };
  const cov = (x, y, z, self, eps) => { const l = nearAll(x, z); for (let i = 0; i < l.length; i++) { const b = l[i]; if (b === self) continue; if (y > b.y1 - 0.04 || y < b.y0) continue; const [u, v] = local(b, x, z); if (Math.abs(u) <= b.hw + (eps ?? 0.05) && Math.abs(v) <= b.hd + (eps ?? 0.05)) return true; } return false; };
  const topY = (x, z) => { let y = terrain(x, z); const l = nearAll(x, z); for (let i = 0; i < l.length; i++) { const b = l[i], [u, v] = local(b, x, z); if (Math.abs(u) <= b.hw && Math.abs(v) <= b.hd && b.y1 > y) y = b.y1; } return y; };
  const G = new Store(), R = rng(1234 + (win.seed || 0));
  // ground
  for (let x = x0; x < x1; x += gs * 0.5) for (let z = z0; z < z1; z += gs * 0.5) {
    const m = mul(x, z), keep = 1 / (m * m * 4);                  // gs*0.5 cells, thinned to the local spacing
    if (hash2(Math.round(x * 3), Math.round(z * 3), 77) > keep) continue;
    const px = x + (R() - 0.5) * gs * 0.6, pz = z + (R() - 0.5) * gs * 0.6, py = terrain(px, pz);
    if (px < x0 || px > x1 || pz < z0 || pz > z1 || cov(px, py, pz, null, 0.3)) continue;
    const n = terrainNormal(px, pz);
    G.push(px, py, pz, 0, shadeOf(n[0], n[1], n[2]), 0, 0, R());
  }
  // boxes: top and four sides
  const boxes = []; const l0 = new Set();
  const ci0 = Math.floor(x0 / CELL) - 1, ci1 = Math.floor(x1 / CELL) + 1, cj0 = Math.floor(z0 / CELL) - 1, cj1 = Math.floor(z1 / CELL) + 1;
  for (let i = ci0; i <= ci1; i++) for (let j = cj0; j <= cj1; j++) { const k = i + "," + j; (HASH.get(k) || NONE).concat(overlay.get(k) || NONE).forEach((b) => { if (!l0.has(b)) { l0.add(b); boxes.push(b); } }); }
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  boxes.forEach((b) => {
    if (b.x1 < x0 || b.x0 > x1 || b.z1 < z0 || b.z0 > z1) return;
    const sp = b.sp, kind = b.kind, rel0 = terrain(b.cx, b.cz);
    const add = (u, v, y, nl, edge) => { const x = b.cx + u * b.c - v * b.s, z = b.cz + u * b.s + v * b.c; if (x < x0 || x > x1 || z < z0 || z > z1) return; const mm = mul(x, z); if (mm > 1 && hash2(Math.round(x * 5), Math.round(z * 5 + y * 7), 91) > 1 / (mm * mm)) return; if (cov(x, y, z, b, 0.02)) return; if (y < terrain(x, z) - 0.08) return;
      const nx = nl[0] * b.c - nl[1] * b.s, nz = nl[0] * b.s + nl[1] * b.c; const ny = nl[2];
      G.push(x, y, z, Math.max(0, y - (b.causeway || b.wall ? terrain(x, z) : rel0)), shadeOf(nx, ny, nz), kind, edge, R()); };
    // top
    const nu = Math.max(2, Math.round(b.hw * 2 / sp)), nv = Math.max(2, Math.round(b.hd * 2 / sp));
    for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
      const u = -b.hw + 2 * b.hw * (i + (i && i < nu ? R() * 0.5 - 0.25 : 0)) / nu, v = -b.hd + 2 * b.hd * (j + (j && j < nv ? R() * 0.5 - 0.25 : 0)) / nv;
      const e = (b.hw - Math.abs(u) < Math.max(0.9, sp * 1.5) || b.hd - Math.abs(v) < Math.max(0.9, sp * 1.5)) ? 1 : 0; add(u, v, b.y1, [0, 0, 1], e);
    }
    // sides
    const hgt = b.y1 - Math.max(b.y0, -1), ny = Math.max(1, Math.round(hgt / sp));
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([sx, sz]) => {
      const len = sx ? b.hd : b.hw, n = Math.max(2, Math.round(len * 2 / sp));
      for (let i = 0; i <= n; i++) {
        const t = -len + 2 * len * (i + (i && i < n ? R() * 0.4 - 0.2 : 0)) / n;
        for (let k = 0; k <= ny; k++) {
          const y = b.y1 - hgt * (k + (k && k < ny ? R() * 0.4 - 0.2 : 0)) / ny;
          const u = sx ? sx * b.hw : t, v = sz ? sz * b.hd : t;
          add(u, v, y, [sx, sz, 0], k === 0 ? 1 : 0);
        }
      }
    });
  });
  // the hill fort's terrace risers and ditch walls are sampled as vertical faces (the heightfield alone would miss them)
  if (win.fort) {
    const tread = 2.4;
    for (let n = 1; n <= 10; n++) {
      const hh = n * tread; if (hh >= FORT.hill) break;
      const r = FORT.rHill * Math.pow(Math.log(FORT.hill / hh), 1 / 2.2); if (r < 36 || r > 92) continue;
      const na = Math.round(2 * Math.PI * r / 0.8);
      for (let i = 0; i < na; i++) { const a = i / na * Math.PI * 2, x = FORT.x + Math.cos(a) * r, z = FORT.z + Math.sin(a) * r; if (x < x0 || x > x1 || z < z0 || z > z1) continue;
        for (let y = hh - tread; y <= hh + 0.01; y += 0.5) G.push(x, y, z, 2 + (y - hh + tread), shadeOf(-Math.cos(a), 0.2, -Math.sin(a)) * 0.9, 2, y > hh - 0.3 ? 1 : 0, R()); }
    }
    [-1, 1].forEach((sg) => {
      const r = FORT.rDitch + sg * 5.2, na = Math.round(2 * Math.PI * r / 0.8);
      for (let i = 0; i < na; i++) { const a = i / na * Math.PI * 2, x = FORT.x + Math.cos(a) * r, z = FORT.z + Math.sin(a) * r; if (x < x0 || x > x1 || z < z0 || z > z1) continue;
        const top = terrain(x, z) + 0.2; for (let y = top; y > top - 4.8; y -= 0.55) G.push(x, y, z, 2.5, shadeOf(-sg * Math.cos(a), 0.2, -sg * Math.sin(a)) * 0.85, 2, y > top - 0.3 ? 1 : 0, R()); }
    });
  }
  // canopy: one crown per cell, a dome of points; trees stand on whatever the ground is, so the buried ruins lift the forest
  let C = null;
  if (canopyCell) {
    C = new Store(); const cc = canopyCell, per = win.crownPts || 46;
    for (let x = x0; x < x1; x += cc) for (let z = z0; z < z1; z += cc) {
      const i = Math.round(x / cc), j = Math.round(z / cc), px = x + cc * (0.1 + 0.8 * hash2(i, j, 8)), pz = z + cc * (0.1 + 0.8 * hash2(i, j, 9));
      if (win.swath && Math.abs(px - win.swath.x) > win.swath.w + 10) { /* trees outside the swath stay: they are part of the forest */ }
      const base = topY(px, pz), big = hash2(i, j, 10) > 0.9, th = 20 + 11 * fbm(px / 60, pz / 60, 21) + 6 * hash2(i, j, 11) + (big ? 10 : 0), r = (3.1 + 2.3 * hash2(i, j, 12)) * (cc / 8) * (big ? 1.25 : 1);
      const top = base + th;
      for (let k = 0; k < per; k++) {
        const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * r, dome = top - 0.55 * r * Math.pow(rr / r, 2) - R() * 1.2;
        const qx = px + Math.cos(a) * rr, qz = pz + Math.sin(a) * rr;
        const lit = clamp(0.62 + 0.38 * (1 - rr / r) + 0.25 * (Math.cos(a) * -0.5 + Math.sin(a) * -0.4) * (rr / r), 0.3, 1.0);
        C.push(qx, dome, qz, dome - base, lit * (0.7 + 0.3 * hash2(i, j, 13)), 0, 0, R());
      }
    }
  }
  return { ground: new Float32Array(G.a), canopy: C ? new Float32Array(C.a) : null, nGround: G.n, nCanopy: C ? C.n : 0, boxes: boxes.length };
}

// the survey region (line 3): a coarse forest, ground, and a few schematic sites, 30 m per dot. Not to scale at the dot level; labelled as a model in the notes.
export function generateRegion(win) {
  const { cx, cz, w, d, gs } = win, x0 = cx - w / 2, z0 = cz - d / 2, G = new Store(), C = new Store(), R = rng(555);
  // relief is exaggerated about 8 times so the survey block reads as land, not a flat card
  const H = (x, z) => 300 * fbm(x / 1800, z / 1800, 5) + 90 * fbm(x / 500, z / 500, 8);
  const sh = (x, z) => { const e = 70, hx = H(x + e, z) - H(x - e, z), hz = H(x, z + e) - H(x, z - e), m = Math.hypot(hx, 2 * e, hz); return shadeOf(-hx / m, 2 * e / m, -hz / m); };
  const bk = win.block || [x0, x0 + w, z0, z0 + d];
  for (let x = x0; x < cx + w / 2; x += gs) for (let z = z0; z < cz + d / 2; z += gs) {
    const px = x + R() * gs, pz = z + R() * gs, inb = px >= bk[0] && px <= bk[1] && pz >= bk[2] && pz <= bk[3];
    const rv = Math.abs(pz - (1500 * Math.sin(px / 1700 + 0.6) + 300)), river = inb && rv < 150;   // a river winding across the block
    const h = H(px, pz) - (river ? 30 * (1 - rv / 150) : 0), s = sh(px, pz) * (river ? 0.22 : 1);
    if (inb) G.push(px, h, pz, river ? 0 : 0, s, 0, 0, R());
    C.push(px, h + 24 + 10 * R(), pz, 24 + 10 * R(), (0.25 + 0.5 * s) * (0.8 + 0.4 * vnoise(px / 70, pz / 70, 9)) * (inb ? 1 : 0.42), 0, 0, R());
  }
  const sites = win.sites || [];
  // field lines and roads: a paddy grid (rows of points every 520 m), roads joining the sites, a moat around the big ones
  if (win.block) {
    for (let fx = bk[0]; fx <= bk[1]; fx += 520) for (let fz = bk[2]; fz <= bk[3]; fz += gs * 0.7) { const rvv = Math.abs(fz - (1500 * Math.sin(fx / 1700 + 0.6) + 300)); if (rvv > 190) G.push(fx, H(fx, fz) + 4, fz, 1, 0.9, 2, 1, R()); }
    for (let fz = bk[2]; fz <= bk[3]; fz += 640) for (let fx = bk[0]; fx <= bk[1]; fx += gs * 0.7) { const rvv = Math.abs(fz - (1500 * Math.sin(fx / 1700 + 0.6) + 300)); if (rvv > 190) G.push(fx, H(fx, fz) + 4, fz, 1, 0.75, 2, 1, R()); }
  }
  for (let a = 0; a + 1 < sites.length; a++) {
    const [ax, az] = sites[a], [bx, bz] = sites[a + 1], x1 = cx + ax * w, z1 = cz + az * d, x2 = cx + bx * w, z2 = cz + bz * d, n = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / (gs * 0.55));
    for (let k = 0; k <= n; k++) { const t = k / n, x = x1 + (x2 - x1) * t + 90 * Math.sin(t * 9 + a), z = z1 + (z2 - z1) * t + 90 * Math.cos(t * 7 + a); G.push(x, H(x, z) + 7, z, 4, 1, 1, 1, R()); }   // a road in building yellow
  }
  sites.forEach(([sx, sz, big]) => {
    const px = cx + sx * w, pz = cz + sz * d;
    if (big) for (let k = 0; k < 90; k++) { const a = k / 90 * Math.PI * 2, x = px + Math.cos(a) * 470, z = pz + Math.sin(a) * 470 * 0.8; G.push(x, H(x, z) + 5, z, 2, 0.9, 2, 1, R()); }
    for (let k = 0; k < (big ? 520 : 260); k++) { const a = R() * Math.PI * 2, r = Math.pow(R(), 1.6) * (big ? 380 : 230); const x = px + Math.cos(a) * r, z = pz + Math.sin(a) * r; G.push(x, H(x, z) + 6, z, 3 + 9 * R(), 0.95, 1, 1, R()); }
    for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; for (let m = 0; m < 5; m++) { const x = px + Math.cos(a) * (60 + m * 16), z = pz + Math.sin(a) * (60 + m * 16) * 0.8; G.push(x, H(x, z) + 6, z, 12 - Math.abs(m - 2) * 3, 1, 2, 1, R()); } }
  });
  return { ground: new Float32Array(G.a), canopy: new Float32Array(C.a), nGround: G.n, nCanopy: C.n };
}

// a small ruin for the plane shot: a plaza, a six-tier temple, two mounds (placed on flat ground)
export function ruinGroup(cx, cz) {
  const o = [];
  o.push(B(cx, cz, 26, 20, -2, 0.9, { sp: 1.0, kind: 2 }));
  const top = pyramid(o.__tmp = [], cx, cz - 6, 24, 6, 3.0, 1.7, { face: [0, 1], sp: 0.7, stairW: 3 }); o.__tmp.forEach((b) => o.push(b)); delete o.__tmp;
  templeOn(o, cx, cz - 6, top, 18, 3.8, 2.6, 5, 3.4, { face: [0, 1] });
  o.push(B(cx - 16, cz + 8, 5, 3, -1, 1.5, { sp: 0.8 }), B(cx + 16, cz + 8, 5, 3, -1, 1.2, { sp: 0.8 }));
  return o;
}
