// Foil Pull: every painted surface (cards, card backs, pack, table mat, stat rows). Canvas 2D only, seeded, pure.
export const CW = 1024, CH = 1434;                 // card texture size
export const LAYOUT = { name: [56, 184], art: [204, 704], ribbon: [716, 776], stats: [800, 1400], rowH: 190, rowGap: 15 };
const TAU = Math.PI * 2;
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const mk = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
export const hexRgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const ramp = (stops, t) => { t = clamp(t); const n = stops.length - 1, f = t * n, i = Math.min(n - 1, Math.floor(f)), k = f - i, a = hexRgb(stops[i]), b = hexRgb(stops[i + 1]); return [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)]; };

// card outline: unequal chamfers, our own silhouette (top-left and bottom-right cut deep, the other two corners cut shallow)
export const CH_DEEP = 128, CH_SHALLOW = 44;
export function cardPath(ctx, x0, y0, x1, y1, inset = 0) {
  const d = CH_DEEP - inset * 0.4, s = CH_SHALLOW - inset * 0.3;
  ctx.beginPath(); ctx.moveTo(x0 + d, y0); ctx.lineTo(x1 - s, y0); ctx.lineTo(x1, y0 + s); ctx.lineTo(x1, y1 - d); ctx.lineTo(x1 - d, y1); ctx.lineTo(x0 + s, y1); ctx.lineTo(x0, y1 - s); ctx.lineTo(x0, y0 + d); ctx.closePath();
}
function chamferRect(ctx, x0, y0, x1, y1, c) { ctx.beginPath(); ctx.moveTo(x0 + c, y0); ctx.lineTo(x1 - c * 0.4, y0); ctx.lineTo(x1, y0 + c * 0.4); ctx.lineTo(x1, y1 - c); ctx.lineTo(x1 - c, y1); ctx.lineTo(x0 + c * 0.4, y1); ctx.lineTo(x0, y1 - c * 0.4); ctx.lineTo(x0, y0 + c); ctx.closePath(); }
function poly(ctx, pts, fill, stroke, lw) { ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); } }
function star(ctx, x, y, r, a = 1, col = "255,255,255") { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.25, `rgba(${col},${a * 0.45})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x, y - r * 0.09); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r * 0.09); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.09, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.09, y); ctx.closePath(); ctx.fill(); }

export const MIN = {
  quartz:   { key: "quartz", name: "QUARTZ", formula: ["SiO", "2", ""], rarity: 1, rarityWord: "COMMON", hard: 7, dens: 2.65, ri: 1.54,
              frame: ["#EDE8FA", "#A79DCB", "#5C5480"], panel: "#18142C", panel2: "#2A2347", accent: "#B9A4FF", glow: "#7F62D8", ink: "#F3EEFF", gem: ["#3B2F6B", "#7C68C8", "#C9BDF5", "#FFFFFF"] },
  sapphire: { key: "sapphire", name: "SAPPHIRE", formula: ["Al", "2", "O", "3"], rarity: 3, rarityWord: "RARE", hard: 9, dens: 4.0, ri: 1.77,
              frame: ["#BFD6FF", "#5B86D8", "#1B3A8A"], panel: "#091840", panel2: "#12296A", accent: "#6FC3FF", glow: "#2C66E8", ink: "#EAF3FF", gem: ["#081C55", "#1B4FD0", "#67B1FF", "#E6F4FF"] },
  diamond:  { key: "diamond", name: "DIAMOND", formula: ["C", "", ""], rarity: 5, rarityWord: "ULTRA RARE", hard: 10, dens: 3.5, ri: 2.42,
              frame: ["#FFFFFF", "#C9D7EE", "#7F8DB0"], panel: "#07081A", panel2: "#12142E", accent: "#FFFFFF", glow: "#5F7BFF", ink: "#FFFFFF", gem: ["#5C6A8C", "#A9B8D4", "#EAF2FF", "#FFFFFF"] },
};

// Topic content: the pack's printed words and the three cards in order (common, rare, ultra rare). Edit these, nothing else, for a new topic.
// art: "crystals" (a cluster on a rock bed), "oval" (a wide cut gem), "round" (a round brilliant). hard is 0..10 pips, dens 0..5 bar, ri 1.0..2.6 bar.
export const PACK = { brand: "FACETS", sub: "MINERAL CARDS", count: "3 CARDS", series: "SERIES 1" };
export const DECK = ["quartz", "sapphire", "diamond"];
export const ROWS = { hard: ["HARDNESS", "Mohs"], dens: ["DENSITY", "g/cm\u00b3"], ri: ["REFRACTION", "index"] };
MIN.topaz = { key: "topaz", art: "oval", name: "TOPAZ", formula: ["Al", "2", "SiO", "4", "(F,OH)", "2"], rarity: 1, rarityWord: "COMMON", hard: 8, dens: 3.53, ri: 1.62,
  frame: ["#FFE9CC", "#D99A4A", "#7A4410"], panel: "#1E1006", panel2: "#3A1F0C", accent: "#FFC070", glow: "#E58A20", ink: "#FFF3E2", gem: ["#5A2E08", "#C9741A", "#FFC46B", "#FFF1D2"] };
MIN.ruby = { key: "ruby", art: "oval", name: "RUBY", formula: ["Al", "2", "O", "3"], rarity: 3, rarityWord: "RARE", hard: 9, dens: 4.0, ri: 1.77,
  frame: ["#FFD0D4", "#D8505E", "#7A1020"], panel: "#2A060C", panel2: "#4A0E1A", accent: "#FF7A88", glow: "#E02040", ink: "#FFEDEF", gem: ["#4A0612", "#B8162E", "#FF6A7C", "#FFE0E4"] };

// ---------------------------------------------------------------- art window backdrops and gems
function backdrop(ctx, w, h, m, seed) {
  const r = rng(seed), g = ctx.createRadialGradient(w * 0.5, h * 0.55, 10, w * 0.5, h * 0.55, w * 0.62);
  g.addColorStop(0, m.glow); g.addColorStop(0.55, m.panel2); g.addColorStop(1, m.panel); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 9; i++) { const a = -0.9 + i * 0.22 + r() * 0.05, x0 = w * 0.5, y0 = -40; ctx.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.03})`; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + Math.tan(a - 0.05) * (h + 80), h); ctx.lineTo(x0 + Math.tan(a + 0.05) * (h + 80), h); ctx.closePath(); ctx.fill(); }
  for (let i = 0; i < 34; i++) { const x = r() * w, y = r() * h, rad = 6 + r() * 26, gg = ctx.createRadialGradient(x, y, 0, x, y, rad); gg.addColorStop(0, "rgba(255,255,255,0.16)"); gg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = gg; ctx.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  ctx.restore();
  // floating prism shards
  for (let i = 0; i < 14; i++) { const x = r() * w, y = r() * h * 0.8, s = 14 + r() * 40, a = r() * TAU; ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.globalAlpha = 0.10 + r() * 0.12; poly(ctx, [[0, -s], [s * 0.7, 0], [0, s * 0.9], [-s * 0.6, 0]], "#fff"); ctx.restore(); }
  // pedestal glow
  const pg = ctx.createRadialGradient(w * 0.5, h * 0.9, 4, w * 0.5, h * 0.9, w * 0.45); pg.addColorStop(0, "rgba(255,255,255,0.35)"); pg.addColorStop(1, "rgba(255,255,255,0)"); ctx.save(); ctx.translate(0, 0); ctx.scale(1, 0.28); ctx.translate(0, h * 0.9 * (1 / 0.28 - 1)); ctx.fillStyle = pg; ctx.fillRect(0, h * 0.5 / 0.28, w, h); ctx.restore();
}
// a brilliant-cut gem seen from above: table, star facets, bezel kites, girdle triangles. rx, ry ellipse radii, rampStops colour ramp, lightAngle for shading
export function brilliant(ctx, cx, cy, rx, ry, stops, seed, rot = 0) {
  const r = rng(seed), N = 8;
  const G = [], T = [], S = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU + rot; G.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  for (let k = 0; k < N; k++) { const a = (k / N) * TAU + rot; T.push([cx + Math.cos(a) * rx * 0.46, cy + Math.sin(a) * ry * 0.46]); const b = ((k + 0.5) / N) * TAU + rot; S.push([cx + Math.cos(b) * rx * 0.74, cy + Math.sin(b) * ry * 0.74]); }
  const L = -2.2;                                                           // light from the upper left
  const shade = (pts, bias = 0) => { let mx = 0, my = 0; pts.forEach((p) => { mx += p[0]; my += p[1]; }); mx /= pts.length; my /= pts.length; const a = Math.atan2(my - cy, mx - cx), d = Math.hypot((mx - cx) / rx, (my - cy) / ry); const lit = 0.5 + 0.5 * Math.cos(a - L); return clamp(0.14 + 0.72 * lit * (0.55 + 0.6 * d) + bias + (r() - 0.5) * 0.18); };
  const facets = [];
  for (let k = 0; k < N; k++) {
    const k1 = (k + 1) % N, km = (k + N - 1) % N;
    facets.push([[T[k], T[k1], S[k]], 0.16]);                              // star facet
    facets.push([[T[k], S[km], G[(2 * k) % 16], S[k]], 0.0]);               // bezel kite
    facets.push([[S[k], G[(2 * k + 1) % 16 === 0 ? 0 : (2 * k) % 16], G[(2 * k + 1) % 16]], 0.06]);
    facets.push([[S[k], G[(2 * k + 1) % 16], G[(2 * k + 2) % 16]], -0.02]);
  }
  ctx.save(); ctx.beginPath(); G.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.fillStyle = rgba(ramp(stops, 0.15), 1); ctx.fill(); ctx.restore();
  facets.forEach(([pts, b]) => { const c = ramp(stops, shade(pts, b)); poly(ctx, pts, rgba(c, 1), "rgba(255,255,255,0.28)", 2); });
  poly(ctx, T, rgba(ramp(stops, 0.86), 1), "rgba(255,255,255,0.55)", 3);          // table
  // a soft window reflection on the table
  const tg = ctx.createLinearGradient(cx - rx * 0.4, cy - ry * 0.4, cx + rx * 0.3, cy + ry * 0.3); tg.addColorStop(0, "rgba(255,255,255,0.65)"); tg.addColorStop(0.5, "rgba(255,255,255,0.06)"); tg.addColorStop(1, "rgba(255,255,255,0.3)"); poly(ctx, T, tg);
  ctx.beginPath(); G.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 4; ctx.stroke();
}
function prism(ctx, x, baseY, w, h, tilt, stops, seed) {            // one hexagonal quartz crystal: three side faces and a pyramid tip
  const r = rng(seed); ctx.save(); ctx.translate(x, baseY); ctx.rotate(tilt);
  const e = [-w / 2, -w * 0.18, w * 0.2, w / 2], ph = w * 0.62, ax = w * 0.04;
  const faces = [[e[0], e[1], 0.42], [e[1], e[2], 0.88], [e[2], e[3], 0.22]];
  faces.forEach(([a, b, l]) => { const g = ctx.createLinearGradient(a, 0, b, 0); const c0 = ramp(stops, l - 0.1), c1 = ramp(stops, l + 0.14); g.addColorStop(0, rgba(c0, 0.97)); g.addColorStop(1, rgba(c1, 0.97)); poly(ctx, [[a, 0], [b, 0], [b, -h], [a, -h]], g, "rgba(255,255,255,0.35)", 2.5); });
  [[e[0], e[1], 0.5], [e[1], e[2], 0.98], [e[2], e[3], 0.3]].forEach(([a, b, l]) => { const c = ramp(stops, l); poly(ctx, [[a, -h], [b, -h], [ax, -h - ph]], rgba(c, 0.98), "rgba(255,255,255,0.45)", 2.5); });
  // inner reflection streaks and a phantom line
  ctx.globalAlpha = 0.5; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; [0.1, 0.38].forEach((f) => { ctx.beginPath(); ctx.moveTo(mix(e[1], e[2], f), -h * 0.08); ctx.lineTo(mix(e[1], e[2], f), -h * (0.55 + r() * 0.25)); ctx.stroke(); }); ctx.globalAlpha = 0.25; poly(ctx, [[e[1] + 6, -h * 0.3], [e[2] - 6, -h * 0.3], [ax, -h * 0.3 - ph * 0.6]], "#fff");
  ctx.restore();
}
export function paintArt(m, w, h) {
  const cv = mk(w, h), ctx = cv.getContext("2d"); backdrop(ctx, w, h, m, m.key.length * 77);
  const shape = m.art || (m.key === "quartz" ? "crystals" : m.key === "sapphire" ? "oval" : "round");
  if (shape === "crystals") {
    // a dark rock bed with a cluster of crystals standing on it
    const base = h * 0.84, r = rng(5); ctx.save();
    const rg = ctx.createLinearGradient(0, base - 70, 0, h); rg.addColorStop(0, "#3A3355"); rg.addColorStop(1, "#15112A"); ctx.fillStyle = rg; ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, base + 6);
    for (let x = 0; x <= w; x += 34) ctx.lineTo(x, base - 18 - r() * 40 + Math.sin(x * 0.011) * 22); ctx.lineTo(w, h); ctx.closePath(); ctx.fill(); ctx.restore();
    const S = m.gem;
    prism(ctx, w * 0.30, base - 10, 118, 170, -0.38, S, 1); prism(ctx, w * 0.70, base - 6, 104, 150, 0.42, S, 2);
    prism(ctx, w * 0.50, base - 4, 178, 214, 0.02, S, 3);
    prism(ctx, w * 0.40, base + 4, 74, 96, -0.12, S, 4); prism(ctx, w * 0.62, base + 6, 66, 84, 0.16, S, 5); prism(ctx, w * 0.14, base + 4, 70, 70, -0.6, S, 6); prism(ctx, w * 0.86, base + 4, 62, 66, 0.66, S, 7);
    star(ctx, w * 0.5 + 8, h * 0.24, 42, 0.95, "255,255,255"); star(ctx, w * 0.29, h * 0.48, 26, 0.7); star(ctx, w * 0.72, h * 0.55, 24, 0.7);
  } else {
    const rx = shape === "oval" ? 290 : 205, ry = shape === "oval" ? 200 : 205;
    const cx = w * 0.5, cy = h * 0.49;
    const sg = ctx.createRadialGradient(cx, cy + ry * 0.9, 10, cx, cy + ry * 0.9, rx * 1.4); sg.addColorStop(0, "rgba(0,0,0,0.5)"); sg.addColorStop(1, "rgba(0,0,0,0)"); ctx.save(); ctx.translate(0, 0); ctx.scale(1, 0.3); ctx.fillStyle = sg; ctx.fillRect(0, (cy + ry * 0.7) / 0.3, w, h); ctx.restore();
    brilliant(ctx, cx, cy, rx, ry, m.gem, shape === "oval" ? 11 : 12, shape === "oval" ? 0.2 : 0.39);
    star(ctx, cx - rx * 0.55, cy - ry * 0.6, 64, 0.95); star(ctx, cx + rx * 0.5, cy + ry * 0.35, 36, 0.8); star(ctx, cx + rx * 0.2, cy - ry * 0.85, 26, 0.7);
  }
  // edge vignette so the window reads as a window
  const vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, w * 0.62); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.42)"); ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
  return cv;
}

// ---------------------------------------------------------------- the card face and its foil mask
function pip(ctx, cx, cy, s, fill, stroke) { poly(ctx, [[cx, cy - s], [cx + s * 0.78, cy], [cx, cy + s], [cx - s * 0.78, cy]], fill, stroke, 3); }
function formulaText(ctx, f, x, y, size, col) { // "SiO", "2" style: parts alternate main, sub
  ctx.fillStyle = col; let cx = x; const parts = f.filter((p) => p !== "");
  ctx.textBaseline = "alphabetic"; parts.forEach((p) => { const sub = /^[0-9]$/.test(p); ctx.font = `800 ${sub ? size * 0.66 : size}px "Google Sans Flex", "Baloo 2", sans-serif`; ctx.fillText(p, cx, y + (sub ? size * 0.22 : 0)); cx += ctx.measureText(p).width; });
  return cx - x;
}
export function formulaWidth(ctx, f, size) { let w = 0; f.filter((p) => p !== "").forEach((p) => { const sub = /^[0-9]$/.test(p); ctx.font = `800 ${sub ? size * 0.66 : size}px "Google Sans Flex", "Baloo 2", sans-serif`; w += ctx.measureText(p).width; }); return w; }
export function paintCard(m) {
  const face = mk(CW, CH), f = face.getContext("2d"), mask = mk(CW, CH), k = mask.getContext("2d");
  k.fillStyle = "#000"; k.fillRect(0, 0, CW, CH); f.clearRect(0, 0, CW, CH);
  // outer metal frame
  cardPath(f, 0, 0, CW, CH); const fg = f.createLinearGradient(0, 0, CW, CH); fg.addColorStop(0, m.frame[0]); fg.addColorStop(0.5, m.frame[1]); fg.addColorStop(1, m.frame[2]); f.fillStyle = fg; f.fill();
  // facet etching on the frame: fine diagonal cross-hatch
  f.save(); cardPath(f, 0, 0, CW, CH); f.clip(); f.strokeStyle = "rgba(255,255,255,0.28)"; f.lineWidth = 2; for (let i = -CH; i < CW + CH; i += 26) { f.beginPath(); f.moveTo(i, 0); f.lineTo(i + CH, CH); f.stroke(); } f.strokeStyle = "rgba(0,0,0,0.16)"; for (let i = -CH; i < CW + CH; i += 26) { f.beginPath(); f.moveTo(i + 13, 0); f.lineTo(i - CH + 13, CH); f.stroke(); } f.restore();
  k.save(); cardPath(k, 0, 0, CW, CH); k.clip(); k.strokeStyle = "rgba(255,255,255,0.9)"; k.lineWidth = 3; for (let i = -CH; i < CW + CH; i += 26) { k.beginPath(); k.moveTo(i, 0); k.lineTo(i + CH, CH); k.stroke(); } k.restore();
  // inner body
  cardPath(f, 30, 30, CW - 30, CH - 30, 30); const ig = f.createLinearGradient(0, 0, 0, CH); ig.addColorStop(0, m.panel2); ig.addColorStop(1, m.panel); f.fillStyle = ig; f.fill(); f.lineWidth = 4; f.strokeStyle = "rgba(255,255,255,0.5)"; f.stroke();
  k.fillStyle = "#000"; cardPath(k, 30, 30, CW - 30, CH - 30, 30); k.fill();
  // name plate (parallelogram) and rarity pips
  const ny0 = LAYOUT.name[0], ny1 = LAYOUT.name[1];
  poly(f, [[60, ny0], [690, ny0], [650, ny1], [60, ny1]], "rgba(0,0,0,0.5)", "rgba(255,255,255,0.45)", 3);
  f.fillStyle = m.ink; f.font = '800 112px "Baloo 2", sans-serif'; f.textBaseline = "alphabetic"; f.fillText(m.name, 88, ny1 - 34);
  for (let i = 0; i < 5; i++) { const cx = 748 + i * 52, cy = (ny0 + ny1) / 2; const on = i < m.rarity; pip(f, cx, cy, 26, on ? rgba(hexRgb(m.accent), 1) : "rgba(255,255,255,0.12)", on ? "#fff" : "rgba(255,255,255,0.35)"); if (on) { k.fillStyle = "#fff"; poly(k, [[cx, cy - 26], [cx + 20, cy], [cx, cy + 26], [cx - 20, cy]], "#fff"); } }
  // art window (chamfered) with its art
  const ax0 = 60, ax1 = CW - 60, ay0 = LAYOUT.art[0], ay1 = LAYOUT.art[1], aw = ax1 - ax0, ah = ay1 - ay0, art = paintArt(m, aw, ah);
  f.save(); chamferRect(f, ax0, ay0, ax1, ay1, 46); f.clip(); f.drawImage(art, ax0, ay0); f.restore(); chamferRect(f, ax0, ay0, ax1, ay1, 46); f.strokeStyle = "rgba(255,255,255,0.8)"; f.lineWidth = 5; f.stroke();
  k.save(); chamferRect(k, ax0, ay0, ax1, ay1, 46); k.clip(); k.fillStyle = "#fff"; k.fillRect(ax0, ay0, aw, ah); k.restore();
  // ribbon: rarity word left, formula chip right
  const ry0 = LAYOUT.ribbon[0], ry1 = LAYOUT.ribbon[1];
  poly(f, [[60, ry0], [CW - 60, ry0], [CW - 60, ry1], [60, ry1]], "rgba(0,0,0,0.45)", "rgba(255,255,255,0.4)", 3);
  f.fillStyle = m.rarity === 5 ? "#FFFFFF" : rgba(hexRgb(m.accent), 1); f.font = '800 62px "Google Sans Flex", "Baloo 2", sans-serif'; f.fillText(m.rarityWord, 86, ry1 - 14);
  const fw = formulaWidth(f, m.formula, 62); formulaText(f, m.formula, CW - 86 - fw, ry1 - 14, 62, m.ink);
  if (m.rarity === 5) { k.fillStyle = "#fff"; k.font = '800 62px "Google Sans Flex", "Baloo 2", sans-serif'; k.globalAlpha = 0.9; k.fillText(m.rarityWord, 86, ry1 - 14); k.globalAlpha = 1; }
  // empty stat slots (the rows themselves are a separate, animated layer)
  const sy0 = LAYOUT.stats[0];
  for (let i = 0; i < 3; i++) { const y = sy0 + i * (LAYOUT.rowH + LAYOUT.rowGap); poly(f, [[60, y], [CW - 60, y], [CW - 60, y + LAYOUT.rowH], [60, y + LAYOUT.rowH]], "rgba(0,0,0,0.38)", "rgba(255,255,255,0.28)", 2); }
  const t = new Uint8Array(0); void t;
  return { face, mask };
}

// ---------------------------------------------------------------- stat rows (dynamic canvas, drawn per frame from t)
// state: { hard: pips lit (0..10), hardOn: 0..1, dens: 0..1 fill amount, densOn, ri: 0..1, riOn, ghostRi: show quartz marker, ghostHard: marker at 7 }
export function paintStats(cv, m, st) {
  const ctx = cv.getContext("2d"), W = cv.width; ctx.clearRect(0, 0, W, cv.height);
  const rows = [
    { on: st.hardOn, label: ROWS.hard[0], unit: ROWS.hard[1], val: String(m.hard), fill: st.hard, kind: "pips" },
    { on: st.densOn, label: ROWS.dens[0], unit: ROWS.dens[1], val: Number.isInteger(m.dens) ? m.dens.toFixed(1) : String(m.dens), fill: st.dens, kind: "bar", lo: 0, hi: 5 },
    { on: st.riOn, label: ROWS.ri[0], unit: ROWS.ri[1], val: m.ri.toFixed(2), fill: st.ri, kind: "bar", lo: 1.0, hi: 2.6, ghost: st.ghostRi ? 1.54 : null },
  ];
  rows.forEach((r, i) => {
    const y = i * (LAYOUT.rowH + LAYOUT.rowGap); if (r.on < 0.999) { ctx.save(); ctx.globalAlpha = 0.22 * (1 - clamp(r.on)); ctx.fillStyle = m.ink; ctx.font = '800 62px "Google Sans Flex", "Baloo 2", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(r.label, 88, y + 72); ctx.restore(); }
    if (r.on <= 0.001) return; const a = clamp(r.on), ox = (1 - a) * -40;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(ox, 0);
    ctx.textBaseline = "alphabetic"; ctx.fillStyle = m.ink; ctx.font = '800 62px "Google Sans Flex", "Baloo 2", sans-serif'; ctx.textAlign = "left"; ctx.fillText(r.label, 88, y + 72);
    const bx = 88, bw = 520, by = y + 112, bh = 38;
    if (r.kind === "pips") {
      for (let p = 0; p < 10; p++) { const x = bx + p * (bw / 10), on = p < Math.floor(r.fill + 1e-6) , part = p === Math.floor(r.fill) ? r.fill - p : 0; const w = bw / 10 - 6; ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(x, by, w, bh); if (on || part > 0) { ctx.fillStyle = (m.hard === 10 ? "#FFFFFF" : m.accent); if (st.ghostHard && p >= st.ghostHard) ctx.fillStyle = "#FFD36B"; ctx.fillRect(x, by, w * (on ? 1 : part), bh); } }
      if (st.ghostHard) { const gx = bx + (st.ghostHard - 1) * (bw / 10) + (bw / 10 - 6) / 2; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(gx, by - 6); ctx.lineTo(gx - 11, by - 24); ctx.lineTo(gx + 11, by - 24); ctx.closePath(); ctx.fill(); }
    } else {
      ctx.fillStyle = "rgba(255,255,255,0.16)"; ctx.fillRect(bx, by, bw, bh);
      const fr = clamp((r.val ? (r.kind === "bar" ? ((i === 1 ? m.dens : m.ri) - r.lo) / (r.hi - r.lo) : 0) : 0)) * clamp(r.fill);
      const gr = ctx.createLinearGradient(bx, 0, bx + bw, 0); gr.addColorStop(0, m.accent); gr.addColorStop(1, "#FFFFFF"); ctx.fillStyle = m.hard === 10 ? "#FFFFFF" : gr; ctx.fillRect(bx, by, bw * fr, bh);
      if (r.ghost) { const gx = bx + bw * (r.ghost - r.lo) / (r.hi - r.lo); ctx.fillStyle = "#FFD36B"; ctx.fillRect(gx - 4, by - 10, 8, bh + 20); }
    }
    ctx.textAlign = "right"; ctx.fillStyle = m.ink; ctx.font = '800 104px "Baloo 2", sans-serif'; ctx.fillText(r.val, W - 90, y + 98);
    ctx.fillStyle = rgbaHex(m.accent, 0.95); ctx.font = '700 74px "Google Sans Flex", "Baloo 2", sans-serif'; ctx.fillText(r.unit, W - 90, y + 166);
    ctx.restore();
  });
}
const rgbaHex = (h, a) => rgba(hexRgb(h), a);

// floating compare chip ("QUARTZ 1.54"): a small plate with a gold notch
export function paintChip(cv, text, val) {
  const ctx = cv.getContext("2d"), w = cv.width, h = cv.height; ctx.clearRect(0, 0, w, h);
  poly(ctx, [[20, 10], [w - 10, 10], [w - 30, h - 10], [10, h - 10]], "rgba(20,16,10,0.88)", "#FFD36B", 5);
  ctx.fillStyle = "#FFD36B"; ctx.font = '800 64px "Google Sans Flex", "Baloo 2", sans-serif'; ctx.textBaseline = "middle"; ctx.textAlign = "left"; ctx.fillText(text, 46, h / 2 + 2);
  ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.font = '800 76px "Baloo 2", sans-serif'; ctx.fillText(val, w - 50, h / 2 + 4);
}

// ---------------------------------------------------------------- card back
export function paintBack() {
  const cv = mk(CW, CH), c = cv.getContext("2d");
  cardPath(c, 0, 0, CW, CH); const g = c.createLinearGradient(0, 0, CW, CH); g.addColorStop(0, "#E8D9FF"); g.addColorStop(0.5, "#8F6BE0"); g.addColorStop(1, "#3B2A86"); c.fillStyle = g; c.fill();
  cardPath(c, 28, 28, CW - 28, CH - 28, 28); const ig = c.createLinearGradient(0, 0, 0, CH); ig.addColorStop(0, "#1E1650"); ig.addColorStop(1, "#0E0A2E"); c.fillStyle = ig; c.fill();
  c.save(); cardPath(c, 28, 28, CW - 28, CH - 28, 28); c.clip();
  // lattice of nested lozenges
  for (let j = -2; j < 16; j++) for (let i = -2; i < 10; i++) { const cx = i * 128 + (j % 2 ? 64 : 0), cy = j * 100; poly(c, [[cx, cy - 56], [cx + 54, cy], [cx, cy + 56], [cx - 54, cy]], (i + j) % 2 ? "rgba(140,110,255,0.13)" : "rgba(90,200,255,0.09)", "rgba(190,170,255,0.32)", 2); }
  c.restore();
  // centre emblem: a round brilliant in line art with a halo
  const cx = CW / 2, cy = CH / 2; const hg = c.createRadialGradient(cx, cy, 20, cx, cy, 360); hg.addColorStop(0, "rgba(160,130,255,0.55)"); hg.addColorStop(1, "rgba(160,130,255,0)"); c.fillStyle = hg; c.fillRect(0, 0, CW, CH);
  brilliant(c, cx, cy, 250, 250, ["#15104A", "#4C3AB8", "#9C86F4", "#F2EDFF"], 21, 0.39);
  c.fillStyle = "#EDE6FF"; c.font = '800 96px "Baloo 2", sans-serif'; c.textAlign = "center"; c.fillText(PACK.brand, cx, CH - 118); c.font = '700 48px "Google Sans Flex", sans-serif'; c.fillText(PACK.sub, cx, CH - 66);
  return cv;
}

// ---------------------------------------------------------------- the foil pack art (front) 1024 x 1700, crimp zones top and bottom
export const PKW = 1024, PKH = 1700;
export function paintPack() {
  const cv = mk(PKW, PKH), c = cv.getContext("2d"), r = rng(77);
  const g = c.createLinearGradient(0, 0, PKW, PKH); g.addColorStop(0, "#0FA3A8"); g.addColorStop(0.45, "#3D2FB0"); g.addColorStop(1, "#B02A98"); c.fillStyle = g; c.fillRect(0, 0, PKW, PKH);
  // lozenge lattice, our own pattern
  for (let j = -1; j < 20; j++) for (let i = -1; i < 10; i++) { const cx = i * 128 + (j % 2 ? 64 : 0), cy = j * 96; poly(c, [[cx, cy - 50], [cx + 48, cy], [cx, cy + 50], [cx - 48, cy]], (i * 3 + j) % 4 === 0 ? "rgba(255,255,255,0.12)" : "rgba(0,0,20,0.12)", "rgba(255,255,255,0.14)", 2); }
  // frame
  c.lineWidth = 8; c.strokeStyle = "rgba(255,255,255,0.8)"; chamferRect(c, 70, 190, PKW - 70, PKH - 200, 70); c.stroke();
  // big wordmark
  c.textAlign = "center"; c.textBaseline = "alphabetic"; const wg = c.createLinearGradient(0, 260, 0, 420); wg.addColorStop(0, "#FFFFFF"); wg.addColorStop(1, "#BFD8FF"); c.fillStyle = "rgba(0,0,30,0.45)"; c.font = '800 218px "Baloo 2", sans-serif'; c.fillText(PACK.brand, PKW / 2 + 8, 428 + 8); c.fillStyle = wg; c.fillText(PACK.brand, PKW / 2, 428);
  poly(c, [[170, 470], [PKW - 170, 470], [PKW - 200, 548], [200, 548]], "rgba(0,0,30,0.55)", "#fff", 4); c.fillStyle = "#fff"; c.font = '800 62px "Google Sans Flex", "Baloo 2", sans-serif'; c.fillText(PACK.sub, PKW / 2, 531);
  // gem emblem: crown and pavilion, rainbow facets
  const cx = PKW / 2, top = 640, mid = 850, bot = 1380, hw = 330;
  const ptsC = [[cx - hw, mid], [cx - hw * 0.62, top], [cx + hw * 0.62, top], [cx + hw, mid]];
  const cols = ["#58E3FF", "#9C7BFF", "#FF6FD8", "#FFD36B", "#7CF3B8", "#6FA8FF"];
  const xs = [cx - hw, cx - hw * 0.62, cx - hw * 0.2, cx + hw * 0.2, cx + hw * 0.62, cx + hw]; // crown segments
  for (let i = 0; i < 5; i++) { const a = [xs[i], i < 3 ? mid : mid], tx0 = cx - hw * 0.62 + (i - 0.5) * 0, up = [[cx - hw * 0.62 + i * (hw * 1.24 / 5), top], [cx - hw * 0.62 + (i + 1) * (hw * 1.24 / 5), top]]; void a; void tx0; poly(c, [[cx - hw + i * (2 * hw / 5), mid], up[0], up[1], [cx - hw + (i + 1) * (2 * hw / 5), mid]], rgba(hexRgb(cols[i % 6]), 0.92), "rgba(255,255,255,0.8)", 4); }
  for (let i = 0; i < 5; i++) poly(c, [[cx - hw + i * (2 * hw / 5), mid], [cx - hw + (i + 1) * (2 * hw / 5), mid], [cx, bot]], rgba(hexRgb(cols[(i + 2) % 6]), 0.88), "rgba(255,255,255,0.8)", 4);
  poly(c, [[cx - hw * 0.62, top], [cx + hw * 0.62, top], [cx + hw, mid], [cx - hw, mid]], null, "#fff", 7);
  for (let i = 0; i < 3; i++) star(c, cx - hw * 0.5 + i * hw * 0.5, top + 90 + (i % 2) * 40, 70 - i * 10, 0.9);
  // badge
  poly(c, [[cx, 1440], [cx + 170, 1500], [cx, 1560], [cx - 170, 1500]], "#FFD36B", "#fff", 5); c.fillStyle = "#2B1A00"; c.font = '800 74px "Baloo 2", sans-serif'; c.fillText(PACK.count, cx, 1524);
  c.fillStyle = "rgba(255,255,255,0.9)"; c.font = '800 48px "Google Sans Flex", sans-serif'; c.fillText(PACK.series, cx, 1620 - 4);
  return cv;
}
// crimp ridges (bump) for the pack ends: vertical fine ridges; and a crinkle noise for the body
export function paintCrinkle(w, h, seed) {
  const cv = mk(w, h), c = cv.getContext("2d"), img = c.createImageData(w, h), r = rng(seed); const f1 = [], f2 = []; for (let i = 0; i < 40; i++) { f1.push([r() * 0.09 + 0.01, r() * TAU, r() * 0.6 + 0.2]); f2.push([r() * 0.09 + 0.01, r() * TAU, r() * 0.6 + 0.2]); }
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { let v = 128; for (let k = 0; k < 6; k++) v += 10 * Math.sin(i * f1[k][0] + j * f2[k][0] * 0.7 + f1[k][1]) * f1[k][2]; const o = (j * w + i) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = clamp(v, 0, 255); img.data[o + 3] = 255; }
  c.putImageData(img, 0, 0); return cv;
}
export function paintRidges(w, h) { const cv = mk(w, h), c = cv.getContext("2d"); for (let i = 0; i < w; i++) { const v = 128 + 80 * Math.sin((i / w) * 96 * Math.PI); c.fillStyle = `rgb(${v | 0},${v | 0},${v | 0})`; c.fillRect(i, 0, 1, h); } return cv; }
// playmat: dark teal leather with a printed lozenge border and a stitched edge
export function paintMat() {
  const w = 1024, h = 1024, cv = mk(w, h), c = cv.getContext("2d"), r = rng(9); c.fillStyle = "#16264A"; c.fillRect(0, 0, w, h);
  const g = c.createRadialGradient(w / 2, h / 2, 40, w / 2, h / 2, w * 0.75); g.addColorStop(0, "#1F3A73"); g.addColorStop(1, "#0C1430"); c.fillStyle = g; c.fillRect(0, 0, w, h);
  for (let j = -1; j < 12; j++) for (let i = -1; i < 9; i++) { const cx = i * 128 + (j % 2 ? 64 : 0), cy = j * 96; poly(c, [[cx, cy - 46], [cx + 44, cy], [cx, cy + 46], [cx - 44, cy]], null, "rgba(130,170,255,0.16)", 2); }
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(255,255,255,${r() * 0.05})`; c.fillRect(r() * w, r() * h, 2, 2); c.fillStyle = `rgba(0,0,0,${r() * 0.12})`; c.fillRect(r() * w, r() * h, 3, 3); }
  c.setLineDash([22, 16]); c.strokeStyle = "rgba(255,214,120,0.7)"; c.lineWidth = 5; chamferRect(c, 34, 34, w - 34, h - 34, 90); c.stroke();
  return cv;
}
export function paintSparkle(n = 64) { const cv = mk(n, n), c = cv.getContext("2d"); star(c, n / 2, n / 2, n / 2 - 1, 1, "255,255,255"); return cv; }
