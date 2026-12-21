// Starter proof deck: a different topic (moon phases) painted with the same lithograph kit.
import { plates, ink, poly, hatch, halftone, star4, starN, fitText, press, rng } from "./litho.js";
import { paintBack, paintTag, frame, WX, WY, WW, WH, winP, clear, pathPoly, pathCircle, withAlpha, fillStroke } from "./cards.js";
export { paintTag };
const crescent = (c, cx, cy, r, off) => { c.beginPath(); c.arc(cx, cy, r, Math.PI * 0.5, Math.PI * 1.5, false); c.arc(cx + off, cy, Math.sqrt(r * r + off * off) * 0.96, Math.PI * 1.5 - Math.atan2(r, off) * 0.0 - 0.0, Math.PI * 0.5, true); c.closePath(); };
function phase(P, cx, cy, r, f) { // f: lit fraction, waxing (lit on the right)
  const k = ink(P, "k"), y = ink(P, "y"), b = ink(P, "b");
  clear(P, pathCircle(cx, cy, r + 6)); withAlpha(b, 0.9, () => { b.beginPath(); b.arc(cx, cy, r, 0, 6.2832); b.fill(); });
  const w = Math.abs(1 - 2 * f) * r; y.save(); y.beginPath(); y.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2, false);
  if (f >= 0.5) y.ellipse(cx, cy, w, r, 0, Math.PI / 2, -Math.PI / 2, true); else y.ellipse(cx, cy, w, r, 0, Math.PI / 2, -Math.PI / 2, false);
  y.closePath(); y.fill(); y.restore(); k.lineWidth = 8; k.beginPath(); k.arc(cx, cy, r, 0, 6.2832); k.stroke();
}
function moon(P) {
  const b = ink(P, "b"), y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r");
  b.fillStyle = "#1F66B5"; withAlpha(b, 0.95, () => { winP(b)(); b.fill(); }); b.save(); b.globalCompositeOperation = "destination-out"; for (let yy = WY + 10; yy < WY + 700; yy += 24) { b.lineWidth = 2 + (yy - WY) / 160; b.beginPath(); b.moveTo(WX, yy); b.lineTo(WX + WW, yy); b.stroke(); } b.restore();
  for (let i = 0; i < 26; i++) { const q = rng(i + 5); star4(y, WX + 50 + q() * 740, WY + 40 + q() * 700, 8 + q() * 14, 0.28); }
  // a big crescent
  const cx = 512, cy = 640, R = 250; clear(P, pathCircle(cx, cy, R + 8)); y.beginPath(); y.arc(cx, cy, R, 0, 6.2832); y.fill(); y.save(); y.globalCompositeOperation = "destination-out"; y.beginPath(); y.arc(cx + 120, cy - 40, R * 0.92, 0, 6.2832); y.fill(); y.restore();
  k.lineWidth = 9; k.beginPath(); k.arc(cx, cy, R, Math.PI * 0.62, Math.PI * 1.32, false); k.stroke(); k.beginPath(); k.arc(cx + 120, cy - 40, R * 0.92, Math.PI * 1.28, Math.PI * 0.72, true); k.stroke();
  // hills
  const hills = [[WX, 1060], [260, 980], [520, 1040], [760, 960], [WX + WW, 1020], [WX + WW, WY + WH], [WX, WY + WH]]; clear(P, pathPoly(hills)); k.beginPath(); poly(k, hills); k.fill();
  for (const [x, yy] of [[300, 1180], [420, 1220], [650, 1170], [790, 1230]]) { y.fillRect(x, yy, 26, 34); }
}
function sun(P) {
  const b = ink(P, "b"), y = ink(P, "y"), k = ink(P, "k"), r = ink(P, "r");
  withAlpha(b, 0.35, () => { winP(b)(); b.fill(); }); b.save(); winP(b)(); b.clip(); halftone(b, winP(b), 18, 0.5, (x, yy) => Math.max(0, (yy - WY) / 1110 - 0.2)); b.restore();
  const sx = 330, sy = 520; for (let i = 0; i < 18; i++) { const a = i * 0.349, len = i % 2 ? 90 : 150; const tri = [[sx + Math.cos(a - 0.09) * 190, sy + Math.sin(a - 0.09) * 190], [sx + Math.cos(a) * (190 + len), sy + Math.sin(a) * (190 + len)], [sx + Math.cos(a + 0.09) * 190, sy + Math.sin(a + 0.09) * 190]]; r.beginPath(); poly(r, tri); r.fill(); k.lineWidth = 5; poly(k, tri); k.stroke(); }
  y.beginPath(); y.arc(sx, sy, 180, 0, 6.2832); y.fill(); r.save(); r.globalAlpha = 0.35; r.beginPath(); r.arc(sx, sy, 180, 0, 6.2832); r.fill(); r.restore(); k.lineWidth = 9; k.beginPath(); k.arc(sx, sy, 180, 0, 6.2832); k.stroke();
  // three arrows of light to a small moon
  const mx = 690, my = 1090; k.lineWidth = 10; for (const dy of [-40, 0, 40]) { const x0 = 470, y0 = 760 + dy * 2.2, x1 = mx - 70, y1 = my - 90 + dy; k.beginPath(); k.moveTo(x0, y0); k.lineTo(x1, y1); k.stroke(); const a = Math.atan2(y1 - y0, x1 - x0); k.beginPath(); k.moveTo(x1, y1); k.lineTo(x1 - 34 * Math.cos(a - 0.4), y1 - 34 * Math.sin(a - 0.4)); k.lineTo(x1 - 34 * Math.cos(a + 0.4), y1 - 34 * Math.sin(a + 0.4)); k.closePath(); k.fill(); }
  phase(P, mx, my, 105, 0.5);
}
function phases(P) {
  const b = ink(P, "b"), k = ink(P, "k"), y = ink(P, "y");
  withAlpha(b, 0.3, () => { winP(b)(); b.fill(); }); b.save(); winP(b)(); b.clip(); halftone(b, winP(b), 16, 0.4, () => 0.5); b.restore();
  const fr = [0.02, 0.2, 0.5, 0.78, 1.0, 0.78]; fr.forEach((f, i) => { const col = i % 2, row = Math.floor(i / 2), cx = 300 + col * 340, cy = 420 + row * 300; phase(P, cx, cy, 112, f); });
  for (let i = 0; i < 12; i++) { const q = rng(i + 90); star4(y, WX + 40 + q() * 760, WY + 30 + q() * 1040, 7 + q() * 8, 0.3); }
}
function days(P) {
  const b = ink(P, "b"), k = ink(P, "k"), y = ink(P, "y"), r = ink(P, "r");
  withAlpha(y, 0.35, () => { winP(y)(); y.fill(); });
  const cx0 = WX + 74, cy0 = WY + 90, cs = 120; for (let i = 0; i < 30; i++) { const col = i % 6, row = Math.floor(i / 6), x = cx0 + col * (cs + 8), yy = cy0 + row * (cs + 8); clear(P, (c) => { c.beginPath(); c.rect(x, yy, cs, cs); }); const cell = (c) => { c.beginPath(); c.rect(x, yy, cs, cs); }; k.lineWidth = 6; cell(k); k.stroke(); if (i === 29) { r.beginPath(); r.rect(x + 8, yy + 8, cs - 16, cs - 16); r.fill(); } else if (i % 6 === 0) { withAlpha(b, 0.45, () => { b.fillRect(x + 6, yy + 6, cs - 12, cs - 12); }); } else { phase(P, x + cs / 2, yy + cs / 2, 40, ((i % 8) + 1) / 9); } }
  const plate = (c) => { c.beginPath(); c.roundRect(WX + 110, 920, WW - 220, 230, 28); }; clear(P, plate); k.lineWidth = 9; plate(k); k.stroke(); fitText(k, "29.5", 512, 1034, 460, 190, 900);
}
export function paintAll() {
  const mk = (fn, num, title, seed) => { const P = plates(); fn(P); frame(P, num, title); return press(P, seed); };
  return { back: paintBack(), moon: mk(moon, "I", "THE MOON", 2201), sun: mk(sun, "II", "REFLECTED", 2202), phases: mk(phases, "III", "PHASES", 2203), days: mk(days, "IV", "DAYS", 2204) };
}
