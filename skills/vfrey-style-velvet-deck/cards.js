// Velvet Deck: the original lithograph cards (drawn here, not copied from any published deck).
import { CW, CH, GOLD, rng, mk, plates, ink, poly, smooth, hatch, halftone, star4, starN, fitText, press } from "./litho.js";
const WX = 90, WY = 230, WW = 844, WH = 1110, SER = '"Playfair Display", serif';
const FONT = (w, s) => `${w} ${s}px ${SER}`;
const rect = (c, x, y, w, h) => () => { c.beginPath(); c.rect(x, y, w, h); };
const winP = (c) => rect(c, WX, WY, WW, WH);
// knock a shape out of the lower plates so an object in front hides what is behind it
function clear(P, path, keys = ["y", "r", "b", "k"]) { for (const k of keys) { const c = P[k]; c.save(); c.globalCompositeOperation = "destination-out"; path(c); c.fill(); c.restore(); } }
const pathPoly = (pts) => (c) => poly(c, pts);
const pathCircle = (x, y, r) => (c) => { c.beginPath(); c.arc(x, y, r, 0, 6.2832); };
const pathEll = (x, y, rx, ry, rot = 0) => (c) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832); };
const withAlpha = (c, a, fn) => { c.save(); c.globalAlpha = a; fn(); c.restore(); };
const fillStroke = (P, path, fillKey, fa = 1, lw = 7) => { if (fillKey) { const f = ink(P, fillKey); withAlpha(f, fa, () => { path(f); f.fill(); }); } const k = ink(P, "k"); k.lineWidth = lw; path(k); k.stroke(); };

// ---------------------------------------------------------------- frame shared by every face
export function frame(P, numeral, title) {
  const k = ink(P, "k"); k.lineWidth = 12; k.strokeRect(34, 34, 956, 1724); k.lineWidth = 4; k.strokeRect(58, 58, 908, 1676);
  k.lineWidth = 9; k.strokeRect(WX, WY, WW, WH);
  k.font = FONT(800, 96); fitText(k, numeral, 512, 148, 280, 96, 800);
  k.lineWidth = 6; for (const [a, b] of [[300, 390], [634, 724]]) { k.beginPath(); k.moveTo(a, 150); k.lineTo(b, 150); k.stroke(); }
  star4(k, 150, 150, 30); star4(k, 874, 150, 30);
  const rb = [[64, 1396], [960, 1396], [926, 1478], [960, 1560], [64, 1560], [98, 1478]];
  const r = ink(P, "r"); poly(r, rb); r.fill();
  r.save(); r.globalCompositeOperation = "destination-out"; fitText(r, title, 512, 1482, 740, 124, 800, SER, 3); r.restore();
  k.lineWidth = 7; poly(k, rb); k.stroke();
  const g = ink(P, "g"); g.lineWidth = 5; g.strokeRect(74, 74, 876, 1644); g.lineWidth = 4; g.beginPath(); g.moveTo(112, 1413); g.lineTo(912, 1413); g.moveTo(112, 1543); g.lineTo(912, 1543); g.stroke();
  for (const [x, y] of [[74, 74], [950, 74], [74, 1718], [950, 1718]]) { g.beginPath(); g.arc(x, y, 13, 0, 6.2832); g.fill(); }
  for (let i = -2; i <= 2; i++) { const cx = 512 + i * 70, cy = 1668; g.beginPath(); g.moveTo(cx, cy - 20); g.lineTo(cx + 15, cy); g.lineTo(cx, cy + 20); g.lineTo(cx - 15, cy); g.closePath(); g.fill(); k.lineWidth = 3; k.stroke(); }
}

// ---------------------------------------------------------------- suits (Italian: cups, coins, swords, batons)
export function suit(P, kind, cx, cy, s) {
  const k = ink(P, "k"); k.lineWidth = Math.max(3, s * 0.07);
  if (kind === "coin") { const y = ink(P, "y"); y.beginPath(); y.arc(cx, cy, s, 0, 6.2832); y.fill(); k.beginPath(); k.arc(cx, cy, s, 0, 6.2832); k.stroke(); k.beginPath(); k.arc(cx, cy, s * 0.7, 0, 6.2832); k.stroke(); const r = ink(P, "r"); starN(r, cx, cy, s * 0.5, 6, 0.45); }
  if (kind === "cup") { const r = ink(P, "r"), bowl = [[cx - s, cy - s * 0.9], [cx + s, cy - s * 0.9], [cx + s * 0.8, cy - s * 0.1], [cx + s * 0.35, cy + s * 0.35], [cx - s * 0.35, cy + s * 0.35], [cx - s * 0.8, cy - s * 0.1]];
    poly(r, bowl); r.fill(); poly(k, bowl); k.stroke(); k.beginPath(); k.moveTo(cx, cy + s * 0.35); k.lineTo(cx, cy + s * 0.8); k.stroke(); k.beginPath(); k.moveTo(cx - s * 0.5, cy + s * 0.95); k.lineTo(cx + s * 0.5, cy + s * 0.95); k.lineWidth = s * 0.14; k.stroke(); const y = ink(P, "y"); y.beginPath(); y.arc(cx, cy - s * 0.4, s * 0.2, 0, 6.2832); y.fill(); }
  if (kind === "sword") { const b = ink(P, "b"), bl = [[cx, cy - s * 1.15], [cx + s * 0.2, cy - s * 0.9], [cx + s * 0.17, cy + s * 0.5], [cx - s * 0.17, cy + s * 0.5], [cx - s * 0.2, cy - s * 0.9]]; poly(b, bl); b.fill(); poly(k, bl); k.stroke(); k.lineWidth = s * 0.16; k.beginPath(); k.moveTo(cx - s * 0.55, cy + s * 0.5); k.lineTo(cx + s * 0.55, cy + s * 0.5); k.stroke(); k.lineWidth = s * 0.14; k.beginPath(); k.moveTo(cx, cy + s * 0.5); k.lineTo(cx, cy + s * 1.0); k.stroke(); k.beginPath(); k.arc(cx, cy + s * 1.1, s * 0.12, 0, 6.2832); k.fill(); }
  if (kind === "baton") { const pts = [[cx - s * 0.12, cy + s * 1.1], [cx + s * 0.12, cy + s * 1.1], [cx + s * 0.22, cy - s * 0.4], [cx + s * 0.4, cy - s * 0.8], [cx + s * 0.1, cy - s * 1.15], [cx - s * 0.3, cy - s * 0.95], [cx - s * 0.28, cy - s * 0.4]]; const y = ink(P, "y"), b = ink(P, "b"); poly(y, pts); y.fill(); withAlpha(b, 0.85, () => { poly(b, pts); b.fill(); }); poly(k, pts); k.stroke(); k.lineWidth = s * 0.05; for (const dy of [-0.2, 0.3, 0.75]) { k.beginPath(); k.moveTo(cx - s * 0.2, cy + s * dy); k.lineTo(cx + s * 0.2, cy + s * dy - s * 0.06); k.stroke(); } }
}

// ---------------------------------------------------------------- I. THE GAME: a hand of cards under a ducal crown
function game(P) {
  const b = ink(P, "b"), y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r"), g = ink(P, "g");
  b.lineWidth = 4; for (let yy = WY + 6, i = 0; yy < WY + 760; yy += 15, i++) { b.lineWidth = 3 + (yy - WY) / 100; b.globalAlpha = 0.95; b.beginPath(); b.moveTo(WX, yy); b.lineTo(WX + WW, yy); b.stroke(); } b.globalAlpha = 1;
  // sunburst behind the crown
  y.save(); winP(y)(); y.clip(); for (let i = 0; i < 20; i++) { const a0 = i * 0.3142, a1 = a0 + 0.1571; y.beginPath(); y.moveTo(512, 540); y.lineTo(512 + Math.cos(a0) * 900, 540 + Math.sin(a0) * 900); y.lineTo(512 + Math.cos(a1) * 900, 540 + Math.sin(a1) * 900); y.closePath(); y.globalAlpha = 0.8; y.fill(); } y.restore();
  // table, green by overprinting blue on yellow
  const tbl = [[WX, 960], [WX + WW, 960], [WX + WW, WY + WH], [WX, WY + WH]];
  clear(P, pathPoly(tbl)); withAlpha(y, 0.85, () => { poly(y, tbl); y.fill(); }); withAlpha(b, 0.7, () => { poly(b, tbl); b.fill(); });
  k.lineWidth = 3; hatch(k, () => poly(k, tbl), -0.5, 16, 3); k.lineWidth = 8; k.beginPath(); k.moveTo(WX, 960); k.lineTo(WX + WW, 960); k.stroke();
  // ducal crown (gilt)
  const cr = [[392, 520], [392, 400], [452, 452], [512, 360], [572, 452], [632, 400], [632, 520]];
  clear(P, pathPoly(cr)); g.beginPath(); poly(g, cr); g.fill(); k.lineWidth = 8; poly(k, cr); k.stroke();
  for (const [x, yy] of [[392, 400], [512, 360], [632, 400]]) { g.beginPath(); g.arc(x, yy - 14, 20, 0, 6.2832); g.fill(); k.lineWidth = 6; k.beginPath(); k.arc(x, yy - 14, 20, 0, 6.2832); k.stroke(); }
  g.fillRect(380, 520, 264, 46); k.lineWidth = 8; k.strokeRect(380, 520, 264, 46);
  for (const x of [440, 512, 584]) { r.beginPath(); r.arc(x, 543, 15, 0, 6.2832); r.fill(); k.lineWidth = 4; k.beginPath(); k.arc(x, 543, 15, 0, 6.2832); k.stroke(); }
  // the hand: five cards fanned
  const kinds = ["cup", "coin", "sword", "baton", "cup"];
  [-34, -17, 0, 17, 34].forEach((deg, i) => {
    const rad = deg * Math.PI / 180, cardPath = (c) => { c.beginPath(); c.roundRect(-118, -388, 236, 388, 14); };
    const inFrame = (key, fn) => { const c = P[key]; c.save(); c.translate(512, 1290); c.rotate(rad); fn(c); c.restore(); };
    for (const key of ["y", "r", "b", "k"]) inFrame(key, (c) => { c.globalCompositeOperation = "destination-out"; cardPath(c); c.fill(); });
    inFrame("k", (c) => { c.lineWidth = 7; cardPath(c); c.stroke(); c.lineWidth = 3; c.beginPath(); c.roundRect(-104, -374, 208, 360, 8); c.stroke(); });
    for (const key of ["y", "r", "b", "k"]) { P[key].save(); P[key].translate(512, 1290); P[key].rotate(rad); }
    suit(P, kinds[i], 0, -200, 62); suit(P, kinds[i], -76, -338, 20);
    for (const key of ["y", "r", "b", "k"]) P[key].restore();
  });
  // a small pile of gilt coins on the table
  for (let i = 0; i < 5; i++) { const x = 190, yy = 1290 - i * 22; const p = pathEll(x, yy, 74, 26); clear(P, p); g.beginPath(); p(g); g.fill(); k.lineWidth = 6; p(k); k.stroke(); }
  for (let i = 0; i < 4; i++) { const x = 840, yy = 1300 - i * 22; const p = pathEll(x, yy, 66, 24); clear(P, p); g.beginPath(); p(g); g.fill(); k.lineWidth = 6; p(k); k.stroke(); }
}

// ---------------------------------------------------------------- II. ITALY
const LON0 = 6.5, LAT0 = 47.2, SX = 62, SY = 84, OX = WX + 40, OY = WY + 64;
const mp = (lon, lat) => [OX + (lon - LON0) * SX, OY + (LAT0 - lat) * SY];
const ITALY = [[6.8, 45.1], [7.6, 45.9], [9.0, 46.4], [10.5, 46.9], [12.2, 47.0], [13.7, 46.5], [13.6, 45.7], [12.3, 45.2], [12.5, 44.6], [12.6, 44.1], [13.6, 43.6], [14.2, 42.5], [15.2, 42.0], [16.2, 41.9], [15.9, 41.6], [16.9, 41.1], [17.9, 40.6], [18.5, 40.1], [18.35, 39.8], [17.2, 40.4], [16.6, 39.9], [17.1, 39.2], [16.6, 38.9], [16.5, 38.4], [16.1, 37.95], [15.65, 38.0], [15.85, 38.6], [16.0, 39.3], [15.6, 40.0], [14.8, 40.6], [14.2, 40.8], [13.7, 41.2], [12.6, 41.5], [12.3, 41.7], [11.2, 42.4], [10.5, 42.9], [10.3, 43.5], [9.9, 44.0], [8.9, 44.4], [7.6, 43.8], [7.2, 44.4]].map(([a, b]) => mp(a, b));
const SICILY = [[12.45, 37.8], [13.1, 38.2], [14.0, 38.0], [15.2, 38.2], [15.6, 38.25], [15.1, 37.4], [15.1, 36.7], [14.4, 36.9], [13.4, 37.1], [12.5, 37.6]].map(([a, b]) => mp(a, b));
const SARD = [[8.2, 41.2], [9.2, 41.2], [9.7, 40.5], [9.6, 39.2], [9.0, 38.95], [8.4, 39.0], [8.4, 40.0], [8.2, 40.9]].map(([a, b]) => mp(a, b));
const CORS = [[8.6, 42.9], [9.4, 43.0], [9.55, 42.2], [9.3, 41.4], [8.7, 41.6], [8.6, 42.3]].map(([a, b]) => mp(a, b));
function italy(P) {
  const b = ink(P, "b"), y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r");
  withAlpha(b, 0.5, () => { winP(b)(); b.fill(); });
  b.lineWidth = 4; b.save(); winP(b)(); b.clip(); for (let yy = WY + 20, row = 0; yy < WY + WH; yy += 30, row++) { b.beginPath(); for (let x = WX; x <= WX + WW; x += 16) { const yv = yy + Math.sin(x / 26 + row * 1.7) * 5; x === WX ? b.moveTo(x, yv) : b.lineTo(x, yv); } b.stroke(); } b.restore();
  const land = [ITALY, SICILY, SARD, CORS];
  for (const L of land) { clear(P, (c) => smooth(c, L, true)); withAlpha(y, 0.92, () => { smooth(y, L, true); y.fill(); }); }
  withAlpha(b, 0.3, () => { for (const L of land) { smooth(b, L, true); b.fill(); } });
  // northern Italy tinted red in dots
  r.save(); smooth(r, ITALY, true); r.clip(); r.beginPath(); r.rect(0, 0, CW, mp(0, 43.55)[1]); r.clip();
  halftone(r, () => { r.beginPath(); r.rect(0, 0, CW, CH); }, 15, 0.6, () => 0.85); r.restore();
  // coast lines and mountains
  k.lineWidth = 7; for (const L of land) { smooth(k, L, true); k.stroke(); }
  { // the Alps: a ridge of seven jagged peaks, back row taller, snow caps left as bare paper, the shadow side hatched
    const rb = ink(P, "b");
    for (let i = 0; i < 7; i++) { const t = i / 6, lon = 7.3 + t * 5.6, lat = 46.2 + 0.32 * Math.sin(t * 3.14) + (i % 2 ? -0.1 : 0.06), [x, yy] = mp(lon, Math.min(46.55, lat)); const w = 40 + ((i * 5) % 3) * 12, h = 52 + ((i * 7) % 4) * 14;
      const poly0 = [[x - w, yy + 16], [x - w * 0.62, yy - h * 0.36], [x - w * 0.34, yy - h * 0.2], [x - w * 0.08, yy - h * 0.72], [x, yy - h], [x + w * 0.14, yy - h * 0.7], [x + w * 0.4, yy - h * 0.38], [x + w * 0.58, yy - h * 0.5], [x + w, yy + 16]];
      const snow = [[x - w * 0.34, yy - h * 0.2], [x - w * 0.08, yy - h * 0.72], [x, yy - h], [x + w * 0.14, yy - h * 0.7], [x + w * 0.4, yy - h * 0.38], [x + w * 0.1, yy - h * 0.46], [x - w * 0.1, yy - h * 0.3]];
      const shade = [[x, yy - h], [x + w * 0.14, yy - h * 0.7], [x + w * 0.4, yy - h * 0.38], [x + w * 0.58, yy - h * 0.5], [x + w, yy + 16], [x + w * 0.1, yy + 16]];
      clear(P, pathPoly(poly0)); withAlpha(rb, 0.38, () => { poly(rb, poly0); rb.fill(); }); clear(P, pathPoly(snow)); k.lineWidth = 5; poly(k, poly0); k.stroke(); k.lineWidth = 3; poly(k, snow); k.stroke(); k.lineWidth = 3; hatch(k, () => poly(k, shade), 0.9, 8, 3, x - w, yy - h, x + w, yy + 16); }
  }
  // the Apennine spine
  k.lineWidth = 4; k.setLineDash([2, 12]); k.beginPath(); [[10, 44.2], [11.4, 43.2], [13.3, 42.3], [14.8, 41.0], [16.0, 40.0], [16.2, 39.0]].forEach(([a, bb], i) => { const [x, yy] = mp(a, bb); i ? k.lineTo(x, yy) : k.moveTo(x, yy); }); k.stroke(); k.setLineDash([]);
  // the four cities; Milan is the star
  for (const [lon, lat] of [[11.6, 44.84], [11.25, 43.77], [11.34, 44.49]]) { const [x, yy] = mp(lon, lat); k.beginPath(); k.arc(x, yy, 14, 0, 6.2832); k.fill(); }
  { const [x, yy] = mp(9.19, 45.46); starN(r, x, yy, 46, 5, 0.46); k.lineWidth = 6; k.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 21 : 46; k.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr); } k.closePath(); k.stroke(); }
  // compass rose and a ship
  { const cx = 790, cy = 420; k.lineWidth = 5; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? 56 : 100; k.beginPath(); k.moveTo(cx, cy); k.lineTo(cx + Math.cos(a) * rr * 0.28 - Math.sin(a) * 14, cy + Math.sin(a) * rr * 0.28 + Math.cos(a) * 14); k.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); k.lineTo(cx + Math.cos(a) * rr * 0.28 + Math.sin(a) * 14, cy + Math.sin(a) * rr * 0.28 - Math.cos(a) * 14); k.closePath(); k.fill(); }
    k.beginPath(); k.arc(cx, cy, 108, 0, 6.2832); k.stroke(); star4(r, cx, cy - 100, 30, 0.35); }
  { const hull = [[760, 1246], [900, 1246], [874, 1296], [786, 1296]]; clear(P, pathPoly(hull)); fillStroke(P, pathPoly(hull), "r", 1, 6); const sail = [[836, 1236], [836, 1110], [904, 1220]]; clear(P, pathPoly(sail)); fillStroke(P, pathPoly(sail), null, 1, 5); k.lineWidth = 6; k.beginPath(); k.moveTo(836, 1246); k.lineTo(836, 1090); k.stroke(); const sail2 = [[826, 1236], [826, 1130], [776, 1224]]; clear(P, pathPoly(sail2)); fillStroke(P, pathPoly(sail2), "y", 1, 5); }
  k.font = FONT(800, 150); k.textAlign = "center"; const s = "1440s"; const tp = (c) => { c.beginPath(); c.rect(WX + 360, 1060, 260, 150); };
  clear(P, (c) => { c.beginPath(); c.roundRect(WX + 40, 1110, 400, 150, 24); }); ink(P, "k"); k.lineWidth = 7; k.beginPath(); k.roundRect(WX + 40, 1110, 400, 150, 24); k.stroke();
  fitText(k, s, WX + 240, 1188, 360, 124, 800);
}

// ---------------------------------------------------------------- III. MILAN: gilt ground and the serpent of the Visconti
function milan(P) {
  const g = ink(P, "g"), k = ink(P, "k"), b = ink(P, "b"), y = ink(P, "y"), r = ink(P, "r");
  g.fillRect(WX, WY, WW, WH); g.save(); g.globalCompositeOperation = "destination-out"; for (let yy = WY + 14, row = 0; yy < WY + WH; yy += 26, row++) for (let x = WX + 14 + (row % 2) * 13; x < WX + WW; x += 26) { g.beginPath(); g.arc(x, yy, 3.2, 0, 6.2832); g.fill(); } g.restore();
  // a red lozenge frame inside the window
  r.lineWidth = 14; r.strokeRect(WX + 26, WY + 26, WW - 52, WH - 52); k.lineWidth = 4; k.strokeRect(WX + 40, WY + 40, WW - 80, WH - 80);
  // the serpent along a coiling path
  const path = [[200, 1230], [370, 1130], [620, 1180], [760, 1020], [640, 860], [380, 820], [330, 640], [470, 500], [640, 470]];
  const pts = []; { const n = path.length; const at = (i) => path[Math.max(0, Math.min(n - 1, i))]; for (let i = 0; i < n - 1; i++) { const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2); for (let s = 0; s < 24; s++) { const t = s / 24, t2 = t * t, t3 = t2 * t; pts.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3), 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } } }
  const N = pts.length, wd = (i) => { const t = i / (N - 1); return 18 + 56 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.75 + 0.05) * (t > 0.9 ? 1 - (t - 0.9) * 2.4 : 1); };
  for (let i = 0; i < N; i++) { const [x, yy] = pts[i], w = wd(i); k.beginPath(); k.arc(x, yy, w + 9, 0, 6.2832); k.fill(); }
  for (let i = 0; i < N; i++) { const [x, yy] = pts[i], w = wd(i); for (const key of ["g", "y", "r", "b", "k"]) { const c = P[key]; c.save(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(x, yy, w + (key === "k" ? 0 : 3), 0, 6.2832); c.fill(); c.restore(); } }
  for (let i = 0; i < N; i++) { const [x, yy] = pts[i], w = wd(i); b.beginPath(); b.arc(x, yy, w, 0, 6.2832); b.fill(); }
  for (let i = 4; i < N - 6; i += 5) { const [x, yy] = pts[i], [x2, y2] = pts[i + 1], dx = x2 - x, dy = y2 - yy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = wd(i); y.lineWidth = 11; y.beginPath(); y.moveTo(x + nx * w * 0.9, yy + ny * w * 0.9); y.lineTo(x - nx * w * 0.9, yy - ny * w * 0.9); y.stroke(); r.lineWidth = 5; r.beginPath(); r.moveTo(x + nx * w * 0.5, yy + ny * w * 0.5); r.lineTo(x - nx * w * 0.5, yy - ny * w * 0.5); r.stroke(); }
  for (let i = 2; i < N - 3; i += 3) { const [x, yy] = pts[i], [x2, y2] = pts[i + 1], dx = x2 - x, dy = y2 - yy, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = wd(i); k.lineWidth = 3; k.beginPath(); k.arc(x + nx * w * 0.8, yy + ny * w * 0.8, 6, 0, 6.2832); k.stroke(); }
  // head: jaw, eye, tongue and a small crown
  { const [hx, hy] = pts[N - 1]; clear(P, pathEll(hx + 36, hy - 6, 96, 62, -0.08), ["y", "r", "b", "k", "g"]); const hp = pathEll(hx + 36, hy - 6, 96, 62, -0.08); b.beginPath(); hp(b); b.fill(); k.lineWidth = 9; hp(k); k.stroke();
    r.lineWidth = 12; r.beginPath(); r.moveTo(hx + 128, hy - 4); r.lineTo(hx + 180, hy - 4); r.moveTo(hx + 180, hy - 4); r.lineTo(hx + 214, hy - 26); r.moveTo(hx + 180, hy - 4); r.lineTo(hx + 214, hy + 18); r.stroke();
    k.beginPath(); k.arc(hx + 56, hy - 24, 17, 0, 6.2832); k.fill(); const cw = ink(P, "y"); cw.beginPath(); cw.arc(hx + 52, hy - 28, 6, 0, 6.2832); cw.fill();
    const cr = [[hx - 20, hy - 56], [hx - 28, hy - 112], [hx + 4, hy - 86], [hx + 36, hy - 124], [hx + 68, hy - 86], [hx + 100, hy - 112], [hx + 92, hy - 56]]; clear(P, pathPoly(cr), ["y", "r", "b", "k", "g"]); g.beginPath(); poly(g, cr); g.fill(); k.lineWidth = 7; poly(k, cr); k.stroke(); }
  // four-point stars on the gilt
  for (const [x, yy] of [[250, 400], [780, 360], [230, 1010], [800, 1250]]) { const rc = ink(P, "r"); star4(rc, x, yy, 36); k.lineWidth = 4; k.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? 10 : 36; k.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr); } k.closePath(); k.stroke(); }
}

// ---------------------------------------------------------------- IV. FRANCE 1781: an open book and a pyramid it dreamed up
export function pyramid(P, cx, top, base, halfW, clearIt = true) {
  const y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r");
  const tri = [[cx, top], [cx - halfW, base], [cx + halfW, base]]; if (clearIt) clear(P, pathPoly(tri));
  withAlpha(y, 0.95, () => { poly(y, tri); y.fill(); });
  const shade = [[cx, top], [cx + halfW, base], [cx + halfW * 0.18, base]]; r.save(); poly(r, shade); r.clip(); halftone(r, () => { r.beginPath(); r.rect(0, 0, CW, CH); }, 13, 0.5, () => 0.7); r.restore();
  k.lineWidth = 7; poly(k, tri); k.stroke(); k.lineWidth = 3.5;
  for (let i = 1; i < 8; i++) { const t = i / 8, yy = top + (base - top) * t, w = halfW * t; k.beginPath(); k.moveTo(cx - w, yy); k.lineTo(cx + w, yy); k.stroke(); }
  k.beginPath(); k.moveTo(cx, top); k.lineTo(cx + halfW * 0.18, base); k.stroke();
}
function y1781(P) {
  const b = ink(P, "b"), y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r");
  // dusk: red dots thinning downward
  r.save(); winP(r)(); r.clip(); halftone(r, winP(r), 18, 0.5, (x, yy) => Math.max(0, 0.95 - (yy - WY) / 760)); r.restore();
  y.save(); winP(y)(); y.clip(); halftone(y, winP(y), 18, 0.5, (x, yy) => Math.max(0, (yy - WY - 250) / 600 - 0.1)); y.restore();
  for (let i = 0; i < 16; i++) { const rr = rng(i + 3); star4(ink(P, "k"), WX + 60 + rr() * 720, WY + 40 + rr() * 220, 8 + rr() * 8, 0.3); }
  // sun disc and rays behind the pyramid
  { const sx = 512, sy = 470; withAlpha(y, 0.95, () => { y.beginPath(); y.arc(sx, sy, 150, 0, 6.2832); y.fill(); }); k.lineWidth = 5; for (let i = 0; i < 24; i++) { const a = i * 0.2618; k.beginPath(); k.moveTo(sx + Math.cos(a) * 172, sy + Math.sin(a) * 172); k.lineTo(sx + Math.cos(a) * (230 + (i % 2) * 34), sy + Math.sin(a) * (230 + (i % 2) * 34)); k.stroke(); } }
  pyramid(P, 512, 330, 690, 200);
  // desk
  const desk = [[WX, 900], [WX + WW, 900], [WX + WW, WY + WH], [WX, WY + WH]]; clear(P, pathPoly(desk)); withAlpha(y, 0.8, () => { poly(y, desk); y.fill(); }); withAlpha(r, 0.62, () => { poly(r, desk); r.fill(); });
  k.lineWidth = 3; hatch(k, () => poly(k, desk), 0.03, 18, 3, WX, 900, WX + WW, WY + WH); k.lineWidth = 8; k.beginPath(); k.moveTo(WX, 900); k.lineTo(WX + WW, 900); k.stroke();
  // red cover, then two pages with printed lines
  const cover = [[110, 1030], [512, 996], [914, 1030], [914, 1066], [512, 1034], [110, 1066]]; clear(P, pathPoly(cover)); fillStroke(P, pathPoly(cover), "r", 1, 7);
  const L = [[140, 1004], [505, 968], [505, 740], [152, 772]], R = [[519, 968], [884, 1004], [872, 772], [519, 740]];
  for (const pg of [L, R]) { clear(P, pathPoly(pg)); fillStroke(P, pathPoly(pg), null, 1, 7); }
  k.lineWidth = 3.4; for (const [pg, sgn] of [[L, 1], [R, 1]]) { for (let i = 1; i < 12; i++) { const t = i / 12, a = [pg[0][0] + (pg[3][0] - pg[0][0]) * t, pg[0][1] + (pg[3][1] - pg[0][1]) * t], bb = [pg[1][0] + (pg[2][0] - pg[1][0]) * t, pg[1][1] + (pg[2][1] - pg[1][1]) * t]; const sh = i % 4 === 0 ? 0.55 : 0.88; k.beginPath(); if (pg === L) { k.moveTo(a[0] + 18, a[1]); k.lineTo(bb[0] - 18 - (1 - sh) * 280, bb[1]); } else { k.moveTo(a[0] + 18, a[1]); k.lineTo(a[0] + 18 + sh * 320, bb[1]); } k.stroke(); } }
  // title block on the left page
  fitText(k, "1781", 330, 870, 220, 110, 800);
  // inkwell and quill
  const bottle = [[724, 1190], [824, 1190], [836, 1110], [814, 1086], [734, 1086], [712, 1110]]; clear(P, pathPoly(bottle)); fillStroke(P, pathPoly(bottle), "b", 0.95, 7);
  { const vane = [[772, 1070], [806, 830], [846, 650], [912, 744], [880, 900], [826, 1060]]; clear(P, pathPoly(vane)); fillStroke(P, (c) => poly(c, vane), null, 1, 5); const cw = ink(P, "b"); withAlpha(cw, 0.55, () => { poly(cw, vane); cw.fill(); }); k.lineWidth = 3; for (let i = 0; i < 11; i++) { const t = 0.08 + i * 0.08, px = 784 + (846 - 784) * t, py = 1086 + (652 - 1086) * t; k.beginPath(); k.moveTo(px, py); k.lineTo(px + 52 - i * 1.5, py + 22); k.stroke(); k.beginPath(); k.moveTo(px, py); k.lineTo(px - 24, py + 24); k.stroke(); } k.lineWidth = 7; k.beginPath(); k.moveTo(784, 1088); k.lineTo(846, 650); k.stroke(); }
}

// ---------------------------------------------------------------- V. NO EVIDENCE: the pyramid claim, searched and found empty
function noev(P) {
  const b = ink(P, "b"), y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r");
  b.save(); winP(b)(); b.clip(); halftone(b, winP(b), 17, 0.4, (x, yy) => Math.max(0, 0.9 - (yy - WY) / 760)); b.restore();
  const dunes = [[WX, 1010], [260, 960], [520, 1000], [WX + WW, 940], [WX + WW, WY + WH], [WX, WY + WH]]; clear(P, (c) => poly(c, dunes)); withAlpha(y, 0.85, () => { poly(y, dunes); y.fill(); });
  k.lineWidth = 3; hatch(k, () => poly(k, dunes), -0.9, 14, 3); k.lineWidth = 8; poly(k, dunes); k.stroke();
  pyramid(P, 512, 360, 1000, 300);
  // a big red X, two brush strokes
  r.lineWidth = 78; r.lineCap = "round"; for (const [a, bb, c, d] of [[220, 380, 810, 1080], [810, 380, 220, 1080]]) { r.beginPath(); r.moveTo(a, bb); r.bezierCurveTo(a + (c - a) * 0.35, bb + 40, a + (c - a) * 0.65, d - 30, c, d); r.stroke(); }
  k.lineWidth = 6; for (const [a, bb, c, d] of [[220, 380, 810, 1080], [810, 380, 220, 1080]]) for (const o of [-40, 40]) { k.beginPath(); k.moveTo(a + o * 0.7, bb - o * 0.7); k.bezierCurveTo(a + (c - a) * 0.35 + o * 0.7, bb + 40 - o * 0.7, a + (c - a) * 0.65 + o * 0.7, d - 30 - o * 0.7, c + o * 0.7, d - o * 0.7); k.stroke(); }
  // an empty scroll and a magnifying glass over it
  const sc = (c) => { c.beginPath(); c.roundRect(170, 1150, 560, 130, 26); }; clear(P, sc); fillStroke(P, sc, null, 1, 7);
  for (const x of [170, 730]) { const e = pathEll(x, 1215, 30, 65); clear(P, e); fillStroke(P, e, "y", 0.8, 7); k.lineWidth = 4; k.beginPath(); k.ellipse(x, 1215, 12, 30, 0, 0, 6.2832); k.stroke(); }
  { const lx = 670, ly = 1110, lr = 118; k.lineWidth = 26; k.beginPath(); k.moveTo(lx + lr * 0.72, ly + lr * 0.72); k.lineTo(lx + 230, ly + 230); k.stroke(); const lens = pathCircle(lx, ly, lr); clear(P, lens); withAlpha(b, 0.18, () => { lens(b); b.fill(); }); k.lineWidth = 20; lens(k); k.stroke(); y.lineWidth = 10; y.beginPath(); y.arc(lx, ly, lr + 18, 0.2, 5.8); y.stroke(); b.lineWidth = 8; b.beginPath(); b.arc(lx, ly, lr - 30, 3.6, 4.6); b.stroke(); }
}

// ---------------------------------------------------------------- VI. LONDON 1909: the artist's desk
function y1909(P) {
  const b = ink(P, "b"), y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r");
  withAlpha(b, 0.85, () => { winP(b)(); b.fill(); }); b.save(); b.globalCompositeOperation = "destination-out"; for (let yy = WY + 8; yy < WY + 560; yy += 22) { b.lineWidth = 2 + (yy - WY) / 120; b.beginPath(); b.moveTo(WX, yy); b.lineTo(WX + WW, yy); b.stroke(); } b.restore();
  for (let i = 0; i < 22; i++) { const rr = rng(i + 41); const sx = WX + 40 + rr() * 760, sy = WY + 30 + rr() * 360; y.beginPath(); star4(y, sx, sy, 10 + rr() * 10, 0.28); k.beginPath(); }
  // moon
  { const mx = 220, my = 420; clear(P, pathCircle(mx, my, 70)); y.beginPath(); y.arc(mx, my, 70, 0, 6.2832); y.fill(); k.lineWidth = 6; k.beginPath(); k.arc(mx, my, 70, 0, 6.2832); k.stroke(); }
  // skyline with a clock tower
  const sky = [[WX, 800], [WX, 700], [170, 700], [170, 640], [240, 640], [240, 700], [330, 700], [330, 600], [364, 570], [398, 600], [398, 560], [412, 560], [412, 520], [560, 520], [560, 560], [575, 560], [575, 600], [610, 570], [644, 600], [644, 700], [700, 700], [700, 650], [790, 650], [790, 720], [WX + WW, 720], [WX + WW, 800]];
  const tower = [[440, 800], [440, 420], [474, 396], [512, 290], [550, 396], [584, 420], [584, 800]];
  clear(P, pathPoly(sky)); k.beginPath(); poly(k, sky); k.fill();
  clear(P, pathPoly(tower)); k.beginPath(); poly(k, tower); k.fill();
  { const cl = pathCircle(512, 470, 46); cl(y); y.fill(); cl(P.k); P.k.save(); P.k.globalCompositeOperation = "destination-out"; cl(P.k); P.k.fill(); P.k.restore(); y.beginPath(); y.arc(512, 470, 44, 0, 6.2832); y.fill(); k.lineWidth = 5; k.beginPath(); k.arc(512, 470, 46, 0, 6.2832); k.stroke(); k.lineWidth = 6; k.beginPath(); k.moveTo(512, 470); k.lineTo(512, 438); k.moveTo(512, 470); k.lineTo(536, 480); k.stroke(); }
  for (const [x, yy] of [[220, 740], [300, 740], [740, 760], [830, 770], [532, 560], [492, 560], [532, 640], [492, 640]]) { y.fillRect(x - 10, yy - 14, 20, 28); }
  // the desk
  const desk = [[WX, 840], [WX + WW, 840], [WX + WW, WY + WH], [WX, WY + WH]]; clear(P, pathPoly(desk)); withAlpha(y, 0.8, () => { poly(y, desk); y.fill(); }); withAlpha(r, 0.6, () => { poly(r, desk); r.fill(); });
  k.lineWidth = 3; hatch(k, () => poly(k, desk), 0.03, 18, 3, WX, 840, WX + WW, WY + WH); k.lineWidth = 8; k.beginPath(); k.moveTo(WX, 840); k.lineTo(WX + WW, 840); k.stroke();
  // a sheet with a card sketched on it
  const sheet = [[250, 1250], [330, 930], [780, 960], [720, 1280]]; clear(P, pathPoly(sheet)); fillStroke(P, pathPoly(sheet), null, 1, 7);
  const card = [[420, 1180], [458, 1010], [610, 1022], [580, 1196]]; fillStroke(P, pathPoly(card), null, 1, 5); const c2 = [[434, 1166], [468, 1026], [598, 1036], [570, 1180]]; k.lineWidth = 3; poly(k, c2); k.stroke(); star4(r, 520, 1104, 26); k.beginPath(); k.arc(480, 1060, 11, 0, 6.2832); y.beginPath(); y.arc(480, 1060, 11, 0, 6.2832); y.fill();
  // pen, brush, ink bottle, palette
  k.lineWidth = 12; k.beginPath(); k.moveTo(210, 1330); k.lineTo(640, 1030); k.stroke(); const nib = [[640, 1030], [680, 1000], [660, 1046]]; poly(k, nib); k.fill();
  k.lineWidth = 11; k.beginPath(); k.moveTo(260, 960); k.lineTo(620, 1080); k.stroke(); b.lineWidth = 11; b.beginPath(); b.moveTo(600, 1074); b.lineTo(660, 1096); b.stroke();
  const bottle = [[770, 1240], [880, 1240], [892, 1160], [866, 1136], [786, 1136], [758, 1160]]; clear(P, pathPoly(bottle)); fillStroke(P, pathPoly(bottle), "b", 0.95, 7); k.lineWidth = 7; k.beginPath(); k.moveTo(790, 1136); k.lineTo(790, 1100); k.lineTo(860, 1100); k.lineTo(860, 1136); k.stroke();
  const pal = pathEll(180, 1190, 120, 80, -0.3); clear(P, pal); fillStroke(P, pal, null, 1, 7); for (const [x, yy, key] of [[120, 1160, "r"], [180, 1140, "b"], [240, 1170, "y"], [150, 1220, "y"], [220, 1228, "r"]]) { const c = ink(P, key); c.beginPath(); c.arc(x, yy, 17, 0, 6.2832); c.fill(); k.lineWidth = 3; k.beginPath(); k.arc(x, yy, 17, 0, 6.2832); k.stroke(); }
}

// ---------------------------------------------------------------- the back, point-symmetric so a flip never shows it upside down
export function paintBack() {
  const P = plates(), k = ink(P, "k"), r = ink(P, "r"), b = ink(P, "b"), y = ink(P, "y"), g = ink(P, "g");
  k.lineWidth = 12; k.strokeRect(34, 34, 956, 1724); k.lineWidth = 4; k.strokeRect(58, 58, 908, 1676); g.lineWidth = 5; g.strokeRect(74, 74, 876, 1644);
  r.fillRect(96, 96, 832, 1600); const win = (c) => { c.beginPath(); c.rect(132, 132, 760, 1528); };
  clear(P, win, ["r"]); k.lineWidth = 8; k.strokeRect(132, 132, 760, 1528);
  b.lineWidth = 5; hatch(b, () => { b.beginPath(); b.rect(132, 132, 760, 1528); }, Math.PI / 4, 54, 5); hatch(b, () => { b.beginPath(); b.rect(132, 132, 760, 1528); }, -Math.PI / 4, 54, 5);
  for (let i = 0; i < 14; i++) for (let j = 0; j < 28; j++) { const x = 132 + 27 + i * 54, yy = 132 + 27 + j * 54; if (Math.abs(x - 512) < 240 && Math.abs(yy - 896) < 330) continue; if (x > 892 || yy > 1660) continue; y.beginPath(); y.arc(x, yy, 6.5, 0, 6.2832); y.fill(); }
  // central rosette
  const cx = 512, cy = 896; clear(P, pathCircle(cx, cy, 300), ["b", "y"]); const ring = pathCircle(cx, cy, 300); k.lineWidth = 9; ring(k); k.stroke();
  withAlpha(y, 0.9, () => { ring(y); y.fill(); }); r.beginPath(); r.arc(cx, cy, 230, 0, 6.2832); r.fill(); k.lineWidth = 6; k.beginPath(); k.arc(cx, cy, 230, 0, 6.2832); k.stroke();
  b.lineWidth = 26; b.beginPath(); b.arc(cx, cy, 264, 0, 6.2832); b.stroke();
  g.beginPath(); for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16 - Math.PI / 2, rr = i % 2 ? 100 : 205; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); g.fill(); k.lineWidth = 5; k.beginPath(); for (let i = 0; i < 32; i++) { const a = i * Math.PI / 16 - Math.PI / 2, rr = i % 2 ? 100 : 205; k.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } k.closePath(); k.stroke();
  r.beginPath(); r.arc(cx, cy, 62, 0, 6.2832); r.fill(); k.lineWidth = 6; k.beginPath(); k.arc(cx, cy, 62, 0, 6.2832); k.stroke();
  const pr = ink(P, "y"); pr.beginPath(); pr.arc(cx, cy, 22, 0, 6.2832); pr.fill();
  // corner ornaments
  for (const [x, yy] of [[190, 190], [834, 190], [190, 1602], [834, 1602]]) { clear(P, pathCircle(x, yy, 58), ["b", "y"]); r.beginPath(); r.arc(x, yy, 50, 0, 6.2832); r.fill(); g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? 14 : 38; g.lineTo(x + Math.cos(a) * rr, yy + Math.sin(a) * rr); } g.closePath(); g.fill(); k.lineWidth = 5; k.beginPath(); k.arc(x, yy, 54, 0, 6.2832); k.stroke(); }
  return press(P, 9101);
}

// ---------------------------------------------------------------- the cream paper tag that closes the film
export function paintTag(lines) {
  const W = 1600, H = 900, c = mk(W, H), x = c.getContext("2d"), r = rng(77);
  x.fillStyle = "#F1EAD6"; x.fillRect(0, 0, W, H);
  const img = x.getImageData(0, 0, W, H), d = img.data; for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4, n = (Math.sin(i * 0.31 + j * 0.07) * 0.5 + (((i * 73856093) ^ (j * 19349663)) >>> 0) % 255 / 255 - 0.5) * 9; d[o] += n; d[o + 1] += n; d[o + 2] += n * 1.1; } x.putImageData(img, 0, 0);
  for (let i = 0; i < 40; i++) { const px = r() * W, py = r() * H, rr = 6 + r() * 26, g = x.createRadialGradient(px, py, 0, px, py, rr); g.addColorStop(0, "rgba(150,110,56,0.16)"); g.addColorStop(1, "rgba(150,110,56,0)"); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); }
  x.strokeStyle = "#1A1414"; x.lineWidth = 12; x.strokeRect(44, 44, W - 88, H - 88); x.lineWidth = 4; x.strokeRect(70, 70, W - 140, H - 140);
  lines.forEach((ln, i) => { x.fillStyle = ln.color; x.font = `800 ${ln.size}px ${SER}`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(ln.text, W / 2 + 60, ln.y); });
  // string hole
  x.fillStyle = "#3a2a22"; x.beginPath(); x.arc(150, H / 2, 30, 0, 6.2832); x.fill(); x.fillStyle = "#F1EAD6"; x.beginPath(); x.arc(150, H / 2, 20, 0, 6.2832); x.fill();
  return c;
}

export function paintAll() {
  const mkFace = (fn, num, title, seed) => { const P = plates(); fn(P); frame(P, num, title); return press(P, seed); };
  return {
    back: paintBack(),
    game: mkFace(game, "I", "THE GAME", 1101),
    italy: mkFace(italy, "II", "ITALY", 1102),
    milan: mkFace(milan, "III", "MILAN", 1103),
    y1781: mkFace(y1781, "IV", "FRANCE", 1104),
    noev: mkFace(noev, "V", "NO EVIDENCE", 1105),
    y1909: mkFace(y1909, "VI", "LONDON", 1106),
  };
}

export { WX, WY, WW, WH, SER, FONT, rect, winP, clear, pathPoly, pathCircle, pathEll, withAlpha, fillStroke };
