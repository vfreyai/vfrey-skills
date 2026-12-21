// Velvet Deck: lithograph card painter. Every card is printed from separate ink plates (yellow, red, blue, black, gold)
// that are grained like a litho stone, offset a few pixels (misregistration) and multiplied onto aged paper.
// Pure functions of a seed: same pixels every run.
export const CW = 1024, CH = 1792;
const INK = { y: "#E9B93C", r: "#C8372B", b: "#1F66B5", k: "#1B1410" };
export const GOLD = "#D4A12F";
const OFF = { y: [2, -3], r: [3, 2], b: [-3, 1], k: [0, 0], g: [-1, 2] };
const PAPER = "#EADEC0";

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const lerp = (a, b, t) => a + (b - a) * t;
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), ux), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), ux), uy); }
export const mk = (w = CW, h = CH) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };

// ---------------------------------------------------------------- plates
export function plates() {
  const P = {};
  for (const k of ["y", "r", "b", "k", "g"]) { const c = mk(); P[k] = c.getContext("2d"); P[k].lineJoin = "round"; P[k].lineCap = "round"; P[k + "_c"] = c; }
  return P;
}
export const ink = (P, k) => { const c = k === "g" ? GOLD : INK[k]; P[k].fillStyle = c; P[k].strokeStyle = c; return P[k]; };
export function poly(ctx, pts, close = true) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); if (close) ctx.closePath(); }
export function smooth(ctx, pts, close = true) { // Catmull-Rom through points
  const n = pts.length; ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  const at = (i) => pts[close ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const last = close ? n : n - 1;
  for (let i = 0; i < last; i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]); }
  if (close) ctx.closePath();
}
export function hatch(ctx, clip, ang, gap, lw, x0 = 0, y0 = 0, x1 = CW, y1 = CH) {
  ctx.save(); clip(); ctx.clip(); ctx.lineWidth = lw; ctx.lineCap = "butt";
  const d = Math.hypot(x1 - x0, y1 - y0), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, ca = Math.cos(ang), sa = Math.sin(ang);
  ctx.beginPath(); for (let o = -d / 2; o < d / 2; o += gap) { ctx.moveTo(cx - sa * o - ca * d, cy + ca * o - sa * d); ctx.lineTo(cx - sa * o + ca * d, cy + ca * o + sa * d); } ctx.stroke(); ctx.restore();
}
export function halftone(ctx, clip, gap, ang, rfn, x0 = 0, y0 = 0, x1 = CW, y1 = CH) {
  ctx.save(); clip(); ctx.clip(); const ca = Math.cos(ang), sa = Math.sin(ang), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, d = Math.hypot(x1 - x0, y1 - y0);
  ctx.beginPath(); for (let u = -d / 2; u < d / 2; u += gap) for (let v = -d / 2; v < d / 2; v += gap) { const x = cx + u * ca - v * sa, y = cy + u * sa + v * ca; const r = rfn(x, y) * gap * 0.5; if (r > 0.4) { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832); } }
  ctx.fill(); ctx.restore();
}
export function star4(ctx, x, y, r, f = 0.28) { ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? r * f : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
export function starN(ctx, x, y, r, n, f = 0.5, rot = -Math.PI / 2) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n + rot, rr = i % 2 ? r * f : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fill(); }
export function fitText(ctx, s, cx, cy, maxW, size, weight = 800, fam = '"Playfair Display", serif', ls = 0) {
  let sz = size; ctx.font = `${weight} ${sz}px ${fam}`; ctx.letterSpacing = ls + "px";
  let w = ctx.measureText(s).width; if (w > maxW) { sz = Math.floor(size * maxW / w); ctx.font = `${weight} ${sz}px ${fam}`; }
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(s, cx, cy); ctx.letterSpacing = "0px"; return sz;
}

// ---------------------------------------------------------------- stone grain on one plate
function grain(cv, seed, tooth) {
  const ctx = cv.getContext("2d"), img = ctx.getImageData(0, 0, cv.width, cv.height), d = img.data, w = cv.width;
  for (let i = 3, p = 0; i < d.length; i += 4, p++) {
    if (d[i] === 0) continue; const x = p % w, y = (p / w) | 0;
    const n = hash2(x, y, seed), blot = vnoise(x / 7, y / 7, seed + 5);
    let a = d[i] / 255; a *= 0.9 + 0.1 * blot; if (n > 1 - tooth) a *= 0.25 + 0.5 * hash2(x, y, seed + 9); else if (n < 0.04) a *= 0.7;
    d[i] = a * 255;
  }
  ctx.putImageData(img, 0, 0);
}

// ---------------------------------------------------------------- aged paper
export function paper(seed, wear = 1) {
  const c = mk(), x = c.getContext("2d"), r = rng(seed);
  x.fillStyle = PAPER; x.fillRect(0, 0, CW, CH);
  const img = x.getImageData(0, 0, CW, CH), d = img.data;
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const o = (j * CW + i) * 4, ed = Math.min(i, CW - i, j, CH - j) / 110, tone = Math.max(0, 1 - ed);
    const fib = (hash2(i >> 1, j >> 1, seed) - 0.5) * 16 + (vnoise(i / 3, j / 38, seed + 2) - 0.5) * 22 + (vnoise(i / 90, j / 90, seed + 4) - 0.5) * 26;
    d[o] = d[o] + fib - tone * 34 * wear; d[o + 1] = d[o + 1] + fib - tone * 46 * wear; d[o + 2] = d[o + 2] + fib - tone * 70 * wear;
  }
  x.putImageData(img, 0, 0);
  for (let i = 0; i < 46; i++) { const px = r() * CW, py = r() * CH, rr = 4 + r() * 22; const g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, "rgba(140,96,40,0.24)"); g.addColorStop(1, "rgba(140,96,40,0)"); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); } // foxing
  x.strokeStyle = "rgba(90,66,36,0.10)"; x.lineWidth = 2; // a faint crease
  x.beginPath(); x.moveTo(0, 520 + r() * 300); x.bezierCurveTo(300, 540 + r() * 60, 700, 500 + r() * 60, CW, 560 + r() * 280); x.stroke();
  return c;
}

// ---------------------------------------------------------------- print: plates onto paper, plus the gilt mask
export function press(P, seed, wearCorners = true) {
  const pc = paper(seed), x = pc.getContext("2d");
  const tooth = { y: 0.07, r: 0.08, b: 0.08, k: 0.05 };
  for (const k of ["y", "r", "b", "k"]) { grain(P[k + "_c"], seed + k.charCodeAt(0), tooth[k]); x.globalCompositeOperation = "multiply"; x.drawImage(P[k + "_c"], OFF[k][0], OFF[k][1]); }
  x.globalCompositeOperation = "source-over";
  // gilt on top; also its mask for the metalness map
  grain(P.g_c, seed + 71, 0.04);
  { // burnished gilt: a pale-to-deep gold sweep, hammered flecks, so it is not one flat orange
    const gb = mk(), q = gb.getContext("2d"); q.drawImage(P.g_c, 0, 0); q.globalCompositeOperation = "source-atop";
    const sw = q.createLinearGradient(0, 0, CW, CH); sw.addColorStop(0, "rgba(255,238,168,0.75)"); sw.addColorStop(0.35, "rgba(214,150,32,0.45)"); sw.addColorStop(0.6, "rgba(255,226,130,0.65)"); sw.addColorStop(1, "rgba(150,92,12,0.6)"); q.fillStyle = sw; q.fillRect(0, 0, CW, CH);
    const rg = rng(seed + 91); for (let i = 0; i < 520; i++) { const px = rg() * CW, py = rg() * CH, rr = 2 + rg() * 5; q.fillStyle = rg() < 0.5 ? "rgba(255,248,200,0.5)" : "rgba(120,70,8,0.35)"; q.beginPath(); q.arc(px, py, rr, 0, 6.2832); q.fill(); }
    P.g_c.getContext("2d").drawImage(gb, 0, 0);
  }
  x.drawImage(P.g_c, OFF.g[0], OFF.g[1]);
  const orm = mk(), o = orm.getContext("2d");
  o.fillStyle = "#00C800"; o.fillRect(0, 0, CW, CH);   // G = roughness 0.78, B = metalness 0
  const gm = mk(), g = gm.getContext("2d"); g.drawImage(P.g_c, OFF.g[0], OFF.g[1]); g.globalCompositeOperation = "source-in"; g.fillStyle = "#0059FF"; g.fillRect(0, 0, CW, CH); // gold: G 1.0*? B 1.0
  o.drawImage(gm, 0, 0);
  // worn corners and scuffs: lighter, rougher paper showing through
  const r = rng(seed + 13);
  if (wearCorners) for (const [cx, cy] of [[0, 0], [CW, 0], [0, CH], [CW, CH]]) { const rr = 40 + r() * 50, gg = x.createRadialGradient(cx, cy, 0, cx, cy, rr); gg.addColorStop(0, "rgba(236,226,196,0.95)"); gg.addColorStop(0.7, "rgba(236,226,196,0.5)"); gg.addColorStop(1, "rgba(236,226,196,0)"); x.fillStyle = gg; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
  for (let i = 0; i < 70; i++) { const px = r() * CW, py = r() * CH, len = 6 + r() * 26, a = r() * 6.28; x.strokeStyle = `rgba(245,236,210,${0.25 + r() * 0.35})`; x.lineWidth = 1 + r() * 1.6; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * len, py + Math.sin(a) * len); x.stroke(); } // scratches
  return { color: pc, orm };
}
