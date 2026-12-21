// The painted band of the vase: one 6144 x 1792 canvas wrapped round the belly and shoulder (u = angle, v = height).
// paintAll(ctx, t, ST) is a pure function of the time t and the cue times ST: it draws the static ware, then the six scenes.
import { drawFig, stand, walk, lerpPose, COL } from "./figs.js";

export const TW = 6144, TH = 1792, R_MAX = 0.34, Y0 = 0.14;
export const PX = TW / (2 * Math.PI * R_MAX), Y1 = Y0 + TH / PX;
const yPx = (y) => (Y1 - y) * PX;
const S = 790, GROUND = 0.255, SLOT = TW / 6;
export const slotX = (k) => (k + 0.5) * SLOT;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------------------------------------------------------- the static ware (drawn once)
export function makeBase() {
  const cv = document.createElement("canvas"); cv.width = TW; cv.height = TH; const c = cv.getContext("2d"), r = rng(77);
  c.fillStyle = "#d8702d"; c.fillRect(0, 0, TW, TH);
  // clay: soft blotches and fine grain, so the slip is never flat
  for (let i = 0; i < 520; i++) { const x = r() * TW, y = r() * TH, rad = 40 + r() * 220, g = c.createRadialGradient(x, y, 0, x, y, rad), warm = r() < 0.5; g.addColorStop(0, warm ? "rgba(244,150,70,0.10)" : "rgba(120,50,20,0.09)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
  for (let i = 0; i < 26000; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,200,130,0.10)" : "rgba(90,35,12,0.10)"; c.fillRect(r() * TW, r() * TH, 1 + r() * 2.5, 1 + r() * 2.5); }
  const band = (ya, yb, col) => { c.fillStyle = col; c.fillRect(0, yPx(yb), TW, yPx(ya) - yPx(yb)); };
  // foot band, rays, ground line
  band(0.14, 0.176, COL.black);
  c.fillStyle = COL.black; const rayW = 104;
  for (let x = 0; x < TW; x += rayW) { c.beginPath(); c.moveTo(x + 6, yPx(0.176)); c.lineTo(x + rayW / 2, yPx(0.245)); c.lineTo(x + rayW - 6, yPx(0.176)); c.closePath(); c.fill(); }
  band(0.236, 0.254, COL.black);
  for (let x = 20; x < TW; x += 52) { c.fillStyle = COL.cut; c.fillRect(x, yPx(0.2455), 20, 3); }
  // scene field: upper border bands and the meander
  band(0.546, 0.557, COL.black); band(0.607, 0.617, COL.black);
  c.strokeStyle = COL.black; c.lineWidth = 8; c.lineJoin = "miter";
  const cw = 78, y0 = yPx(0.601), y1 = yPx(0.563);
  for (let x = 0, i = 0; x < TW; x += cw, i++) {
    c.beginPath(); const fl = i % 2 === 0; const a = fl ? y1 : y0, b = fl ? y0 : y1, h = b - a;
    c.moveTo(x, a); c.lineTo(x, b); c.lineTo(x + cw * 0.74, b); c.lineTo(x + cw * 0.74, a + h * 0.3); c.lineTo(x + cw * 0.3, a + h * 0.3); c.lineTo(x + cw * 0.3, a + h * 0.62); c.lineTo(x + cw * 0.5, a + h * 0.62); c.stroke();
  }
  // tongues on the shoulder, black and red in turn, then solid glaze up to the neck
  band(0.617, Y1 + 0.01, COL.black);
  for (let x = 0, i = 0; x < TW; x += 80, i++) { c.fillStyle = "#d8702d"; c.beginPath(); c.moveTo(x + 7, yPx(0.617)); c.lineTo(x + 7, yPx(0.668)); c.quadraticCurveTo(x + 40, yPx(0.69), x + 73, yPx(0.668)); c.lineTo(x + 73, yPx(0.617)); c.closePath(); c.fill(); c.fillStyle = i % 2 ? COL.red : COL.black; c.beginPath(); c.moveTo(x + 14, yPx(0.617)); c.lineTo(x + 14, yPx(0.664)); c.quadraticCurveTo(x + 40, yPx(0.682), x + 66, yPx(0.664)); c.lineTo(x + 66, yPx(0.617)); c.closePath(); c.fill(); }
  return cv;
}

// ---------------------------------------------------------------- helpers for the scenes
const THREAD = COL.red;
function fig(c, x, pose, o) {   // x in figure heights from the slot centre; o.flip faces left; o.clipX keeps the figure left of a wall
  c.save(); c.translate(x * S, 0); if (o.flip) c.scale(-1, 1); const k = S; c.scale(k, -k); const info = drawFig(c, pose, o); c.restore(); return info;
}
function toPx(x, y, flip, fx) { return [(fx + (flip ? -x : x)) * S, -y * S]; }
function rosette(c, x, y, rr) { c.save(); c.translate(x * S, -y * S); c.fillStyle = COL.black; c.beginPath(); c.arc(0, 0, rr * S, 0, 7); c.fill(); c.strokeStyle = COL.cut; c.lineWidth = 3; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; c.beginPath(); c.moveTo(Math.cos(a) * rr * S * 0.35, Math.sin(a) * rr * S * 0.35); c.lineTo(Math.cos(a) * rr * S * 0.9, Math.sin(a) * rr * S * 0.9); c.stroke(); } c.fillStyle = COL.cut; c.beginPath(); c.arc(0, 0, rr * S * 0.2, 0, 7); c.fill(); c.restore(); }
function ball(c, x, y, rr) { c.save(); c.translate(x * S, -y * S); c.fillStyle = COL.red; c.beginPath(); c.arc(0, 0, rr * S, 0, 7); c.fill(); c.strokeStyle = COL.white; c.lineWidth = 3.5; for (let i = -1; i <= 1; i++) { c.beginPath(); c.ellipse(0, 0, rr * S * 0.95, rr * S * (0.25 + 0.3 * Math.abs(i)), i * 0.7, 0.3, 2.7); c.stroke(); } c.restore(); }
function thread(c, pts, w = 0.008) { c.save(); c.strokeStyle = THREAD; c.lineWidth = w * S; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(pts[0][0] * S, -pts[0][1] * S); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0] * S, -pts[i][1] * S); c.stroke(); c.strokeStyle = COL.white; c.lineWidth = w * S * 0.28; c.setLineDash([4, 18]); c.stroke(); c.restore(); }
function sag(a, b, drop, n = 22) { const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push([lerp(a[0], b[0], u), lerp(a[1], b[1], u) - drop * 4 * u * (1 - u)]); } return out; }
function meanderBand(c, x0, x1, ycen, h) { c.save(); c.strokeStyle = COL.black; c.lineWidth = 7; c.lineJoin = "miter"; const w = 56; for (let x = x0, i = 0; x + w <= x1; x += w, i++) { const a = -ycen * S - h * S / 2, b = -ycen * S + h * S / 2, fl = i % 2 === 0, aa = fl ? b : a, bb = fl ? a : b, hh = bb - aa; c.beginPath(); c.moveTo(x * S, aa); c.lineTo(x * S, bb); c.lineTo((x + w * 0.74) * 1, bb); c.stroke(); } c.restore(); }
const walkIn = (ph, o) => walk(ph, o);

// ---------------------------------------------------------------- the six scenes (each draws into slot space: origin on the ground, 1 = figure height)
function scene0(c, q) {   // a procession of youths and maidens walks toward Minos
  const kinds = ["man", "woman", "man", "woman"], n = 4;
  for (let i = n - 1; i >= 0; i--) {
    const x = 0.30 - i * 0.23 + 0.085 * q, ph = 0.27 * q + i * 0.23, p = walkIn(ph, { stride: 0.23, swing: 0.07 });
    if (kinds[i] === "woman" && i === 1) { p.hN = [0.1, 0.0 + 0.02 * Math.sin(q * 3)]; p.hF = [0.04, -0.27]; }   // a hand raised to the head
    fig(c, x, p, { kind: kinds[i], dress: kinds[i] === "woman" ? "long" : "short" });
  }
  rosette(c, 0.5, 0.9, 0.028); rosette(c, -0.1, 0.99, 0.024); rosette(c, 0.1, 1.0, 0.02);
}
function scene1(c, q) {   // Minos points; the Minotaur paces inside the labyrinth
  const arm = sm(0.3, 1.1, q);
  fig(c, -0.5, lerpPose(stand({ lean: 0.0, hN: [0.04, -0.29], hF: [0.06, -0.12] }), stand({ lean: 0.03, hN: [0.24, -0.02], hF: [0.08, -0.12] }), arm), { kind: "minos", dress: "long", farProp: (cc, a) => { cc.strokeStyle = COL.black; cc.lineWidth = 0.014; cc.beginPath(); cc.moveTo(a.hd[0] + 0.01, a.hd[1] - 0.3); cc.lineTo(a.hd[0] + 0.01, a.hd[1] + 0.34); cc.stroke(); cc.fillStyle = COL.red; cc.beginPath(); cc.arc(a.hd[0] + 0.01, a.hd[1] + 0.36, 0.034, 0, 7); cc.fill(); } });
  // the labyrinth: a walled square, meander within
  const X0 = -0.08, X1 = 0.7, H = 0.99;
  c.save(); c.fillStyle = COL.black; c.fillRect(X0 * S, -H * S, (X1 - X0) * S, H * S);
  c.fillStyle = "#d8702d"; c.fillRect((X0 + 0.055) * S, -(H - 0.07) * S, (X1 - X0 - 0.11) * S, (H - 0.07 - 0.0) * S);
  c.fillStyle = "rgba(60,22,8,0.18)"; c.fillRect((X0 + 0.055) * S, -(H - 0.07) * S, (X1 - X0 - 0.11) * S, (H - 0.07) * S);
  meanderBand(c, X0 + 0.07, X1 - 0.07, H - 0.12, 0.07);
  c.strokeStyle = COL.black; c.lineWidth = 5; c.beginPath(); c.moveTo((X0 + 0.055) * S, -(H - 0.2) * S); c.lineTo((X1 - 0.055) * S, -(H - 0.2) * S); c.stroke();
  c.restore();
  const m = 0.3 + 0.1 * Math.sin(q * 0.9), vx = Math.cos(q * 0.9), face = vx < 0;
  const ph = q * 0.5, mp = walk(ph, { stride: 0.18, swing: 0.1, lean: 0.12 });
  mp.hN = [0.18, -0.18 + 0.06 * Math.sin(q * 3)]; mp.hF = [0.12, -0.2];
  fig(c, m, mp, { kind: "minotaur", s: 0.9, flip: face, tail: 0.5 + 0.5 * Math.sin(q * 2) });
  rosette(c, -0.2, 0.9, 0.026); }
function scene2(c, q) {   // Theseus steps out of the group
  const step = sm(0.1, 2.4, q), up = sm(2.0, 3.0, q);
  fig(c, -0.56, stand({ hN: [0.1, 0.02 + 0.015 * Math.sin(q * 3)], hF: [0.03, -0.27] }), { kind: "woman", dress: "long" });
  fig(c, -0.3, stand({ hN: [0.03, -0.29], hF: [-0.02, -0.28], tilt: 0.05 }), { kind: "man" });
  const th = lerpPose(walk(0.22 * q + 0.2, { stride: 0.24, swing: 0.08 }), stand({ hN: [0.27, 0.03], hF: [0.06, -0.26], lean: 0.02 }), up);
  fig(c, lerp(-0.12, 0.34, step), q < 2.4 ? walk(0.3 * q + 0.2, { stride: 0.23, swing: 0.1 }) : th, { kind: "theseus", cloak: true });
  rosette(c, -0.55, 0.92, 0.026); rosette(c, 0.12, 1.0, 0.022);
}
function scene3(c, q) {   // Ariadne gives the ball of thread
  const pass = sm(1.0, 2.3, q);
  const ar = lerpPose(stand({ hN: [0.2, -0.1], hF: [0.14, -0.2], lean: 0.04 }), stand({ hN: [0.25, -0.05], hF: [0.14, -0.2], lean: 0.06 }), pass);
  const ai = fig(c, -0.38, ar, { kind: "ariadne", dress: "long" });
  const he = lerpPose(stand({ lean: 0.0, hN: [0.18, -0.2], hF: [0.0, -0.28] }), stand({ lean: 0.02, hN: [0.26, -0.08], hF: [0.0, -0.28] }), sm(0.4, 1.4, q));
  const ti = fig(c, 0.32, he, { kind: "theseus", cloak: true, flip: true });
  // hands in slot space
  const aH = [-0.38 + ai.hands[0][0], ai.hands[0][1]], tH = [0.32 - ti.hands[0][0], ti.hands[0][1]];
  const u = pass, bx = lerp(aH[0] + 0.03, tH[0] - 0.03, u), by = lerp(aH[1] + 0.02, tH[1] + 0.02, u) + 0.11 * Math.sin(u * Math.PI);
  thread(c, sag([aH[0], aH[1]], [bx, by], 0.05 + 0.06 * u));
  ball(c, bx, by, 0.034);
  // after the hand-over the thread loops down from Theseus's hand
  rosette(c, -0.1, 0.95, 0.03); rosette(c, 0.55, 0.86, 0.022); }
const DOOR = { x: 0.28, h: 0.78, wid: 0.22 };
function scene4(c, q, r) {   // Theseus ties the thread to the door and goes in; later he comes back out
  // wall (the labyrinth's front) with a door
  const wx = 0.27;
  // waiting youths
  const wave = sm(0.2, 1.0, r);
  fig(c, -0.72, stand({ hN: [0.1 + 0.1 * wave, 0.0 + 0.03 * Math.sin(q * 2.2 + r * 5) * (r > 0 ? 3 : 0)], hF: [0.03 + 0.1 * wave, -0.27 + 0.2 * wave] }), { kind: "woman", dress: "long" });
  // wall
  c.save(); c.fillStyle = COL.black; c.fillRect(wx * S, -1.0 * S, 0.36 * S, 1.0 * S);
  meanderBand(c, wx + 0.02, wx + 0.36, 0.9, 0.07); c.strokeStyle = COL.red; c.lineWidth = 8; c.beginPath(); c.moveTo((wx + 0.02) * S, -0.82 * S); c.lineTo((wx + 0.36) * S, -0.82 * S); c.stroke();
  // door: a clay opening with a lintel
  c.fillStyle = "#c4601f"; c.fillRect((wx + 0.02) * S, -DOOR.h * S, DOOR.wid * S, DOOR.h * S);
  c.fillStyle = "rgba(40,15,5,0.35)"; c.fillRect((wx + 0.02) * S, -DOOR.h * S, DOOR.wid * S, DOOR.h * S);
  c.strokeStyle = COL.cut; c.lineWidth = 4; c.strokeRect((wx + 0.02) * S, -DOOR.h * S, DOOR.wid * S, DOOR.h * S);
  c.restore();
  const post = [wx + 0.0, 0.34], doorIn = wx + 0.02 + DOOR.wid;
  // Theseus: arrives, ties, walks in
  const stage = q;
  let tx, pose, flip = false, ballHand = true;
  if (r > 0) {   // returning, facing left, coils the thread
    tx = doorIn - 0.1 - 0.125 * r; tx = Math.max(tx, -0.2); const wk = Math.min(r, 3.9);
    pose = walk(0.26 * r + 0.6, { stride: 0.23, swing: 0.08 }); flip = true;
    c.save(); c.beginPath(); c.rect(-3 * S, -2 * S, (doorIn + 0.02 + 3) * S, 3 * S); c.clip();
    const info = fig(c, tx, pose, { kind: "theseus", cloak: true, flip: true });
    const hand = [tx - info.hands[1][0], info.hands[1][1]];
    thread(c, sag([post[0], 0.03], [hand[0], hand[1]], 0.03)); ball(c, hand[0], hand[1], 0.03);
    c.restore();
  } else {
    let px;
    if (q < 1.4) { px = lerp(-0.32, 0.06, sm(0, 1.4, q)); pose = walk(0.24 * q, { stride: 0.23, swing: 0.1 }); }
    else if (q < 2.4) { px = 0.06; const k = sm(1.4, 1.9, q) * (1 - sm(2.0, 2.4, q)); pose = stand({ lean: 0.18 * k, hN: [0.22 + 0.06 * k, -0.04 - 0.2 * k], hF: [0.04, -0.26], fN: [0.09, 0.035], fF: [-0.06, 0.035], py: 0.465 }); }
    else { px = lerp(0.06, doorIn + 0.22, sm(2.4, 3.9, q)); pose = walk(0.3 * (q - 2.4) + 0.4, { stride: 0.23, swing: 0.1 }); }
    c.save(); c.beginPath(); c.rect(-3 * S, -2 * S, (doorIn + 0.02 + 3) * S, 3 * S); c.clip();
    const info = fig(c, px, pose, { kind: "theseus", cloak: true });
    const hand = [px + info.hands[1][0], info.hands[1][1]];
    // thread: tied to the post once he reaches the door, then runs from the post to the ball in his far hand
    const tied = sm(1.5, 1.9, q);
    const a0 = tied > 0.5 ? post : [px - 0.28, 0.5];
    if (q > 0.6) thread(c, sag([a0[0], tied > 0.5 ? a0[1] : 0.03], [hand[0], hand[1]], 0.04 * (1 - tied * 0.2)));
    ball(c, hand[0], hand[1] - 0.0, 0.03);
    if (tied > 0.5) { c.fillStyle = COL.red; c.beginPath(); c.arc(post[0] * S, -post[1] * S, 0.017 * S, 0, 7); c.fill(); }
    c.restore();
  }
  rosette(c, -0.1, 0.92, 0.026); }
function scene5(c, q) {   // the Minotaur fight in the last chamber: fists. q runs from about -1.5 (Theseus comes out of the wall) to the end.
  const adv = sm(-1.4, 0.7, q), jab1 = Math.sin(Math.PI * clamp((q - 0.9) / 0.45, 0, 1)), jab2 = Math.sin(Math.PI * clamp((q - 1.5) / 0.45, 0, 1)), jab3 = Math.sin(Math.PI * clamp((q - 2.1) / 0.45, 0, 1));
  const jab = Math.max(jab1, jab2, jab3), fall = sm(2.45, 3.5, q), win = sm(3.4, 4.0, q);
  const tx = lerp(-0.95, -0.34, adv) + 0.05 * sm(0.9, 2.2, q);
  const tpj = lerpPose(stand({ lean: 0.04, hN: [0.17, -0.02], hF: [0.12, -0.1], fN: [0.14, 0.035], fF: [-0.12, 0.035], py: 0.44 }), stand({ lean: 0.12, hN: [0.31, 0.0], hF: [0.06, -0.12], fN: [0.18, 0.035], fF: [-0.14, 0.035], py: 0.44 }), jab);
  const tpv = stand({ lean: 0.0, hN: [0.2, 0.17], hF: [0.1, 0.19], py: 0.455, fN: [0.07, 0.035], fF: [-0.07, 0.035] });
  const tpose = q < 0.7 ? walk(0.3 * (q + 1.4) + 0.1, { stride: 0.22, swing: 0.06 }) : lerpPose(tpj, tpv, win);
  c.save(); c.beginPath(); c.rect(-0.67 * S, -2 * S, 3 * S, 3 * S); c.clip();
  const ti = fig(c, tx, tpose, { kind: "theseus", cloak: true });
  const thand = [tx + ti.hands[1][0], ti.hands[1][1]];
  thread(c, sag([-0.74, 0.03], [thand[0], thand[1]], 0.05)); ball(c, thand[0], thand[1], 0.03);
  c.restore();
  const recoil = jab * 0.03 * (q > 0.9 ? 1 : 0);
  const mx = lerp(0.62, 0.2, sm(-0.6, 0.6, q)) + 0.1 * sm(1.0, 2.4, q) + recoil + 0.14 * fall;
  const m1 = lerpPose(stand({ lean: 0.2, tilt: -0.1, hN: [0.22, -0.1], hF: [0.14, -0.2], fN: [0.11, 0.035], fF: [-0.1, 0.035], py: 0.43 }), stand({ lean: 0.1, tilt: 0.25, hN: [0.12, -0.12], hF: [0.0, -0.24], fN: [0.05, 0.035], fF: [-0.12, 0.035], py: 0.45 }), sm(0.9, 2.3, q));
  const m2 = stand({ lean: -1.42, tilt: -0.1, hN: [-0.14, 0.12], hF: [-0.2, 0.02], fN: [0.15, 0.2], fF: [0.06, 0.035], py: 0.15 });
  fig(c, mx, lerpPose(m1, m2, fall), { kind: "minotaur", s: 1.0, flip: true, tail: 0.7 });
  if (jab > 0.5 && q < 2.6) { c.save(); c.strokeStyle = COL.cut; c.lineWidth = 5; c.lineCap = "round"; const hx = (mx - 0.1) * S, hy = -0.7 * S; for (let i = 0; i < 6; i++) { const a = -2.2 + i * 0.55; c.beginPath(); c.moveTo(hx + Math.cos(a) * 0.05 * S, hy + Math.sin(a) * 0.05 * S); c.lineTo(hx + Math.cos(a) * 0.11 * S, hy + Math.sin(a) * 0.11 * S); c.stroke(); } c.restore(); }
  rosette(c, -0.15, 0.9, 0.024); rosette(c, 0.5, 0.86, 0.024);
}

export function paintAll(ctx, base, t, ST0, END, SLOTS) {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0);
  // stop-motion: poses are held for 1/10 s. Each scene runs on "nominal" seconds stretched to its spoken line, so its beats land inside the line whatever the voice does.
  // SLOTS[line] = which painted scene (0..5) that line shows; a scene named twice gets its second line as r (the return walk of scene 4).
  const tq = Math.floor(t * 10 + 1e-6) / 10, NOM = [4, 4, 4, 4, 4, 5, 4.2], full = [...ST0, END];
  const qOf = (line, sc, nom = NOM[sc]) => clamp((tq - full[line]) * nom / Math.max(1.5, full[line + 1] - full[line]), sc === 5 ? -1.6 : 0, nom * 1.5);
  const scenes = [scene0, scene1, scene2, scene3, scene4, scene5];
  const first = {}, second = {};
  SLOTS.forEach((sc, line) => { if (first[sc] === undefined) first[sc] = line; else if (second[sc] === undefined) second[sc] = line; });
  Object.keys(first).forEach((key) => {
    const k = +key, fn = scenes[k], q = qOf(first[k], k), r = second[k] === undefined ? 0 : qOf(second[k], k, 4.2);
    for (const dx of k === 0 ? [0, TW] : k === 5 ? [0, -TW] : [0]) { ctx.save(); ctx.translate(slotX(k) + dx, yPx(GROUND)); fn(ctx, q, r); ctx.restore(); }
  });
}
