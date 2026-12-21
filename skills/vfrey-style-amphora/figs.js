// Black-figure puppets: a figure is a pose (pelvis, torso lean, two feet, two hands) solved with two-bone IK, drawn as a black
// silhouette with clay-coloured incised lines, added red and (for women) added white. Everything is a pure function of the pose.
// Figure space: x forward, y up, 1 = one figure height, origin on the ground under the figure. The caller scales by S and flips y.
export const COL = { black: "#17100b", clay: "#e0884a", red: "#8c2a1c", white: "#d2c6a8", cut: "#e8a164" };
const LEG = 0.222, ARM1 = 0.16, ARM2 = 0.15, TORSO = 0.31;

export function ik(ax, ay, tx, ty, l1, l2, s) {
  let dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy); const m = l1 + l2 - 1e-3;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; tx = ax + dx; ty = ay + dy; }
  if (d < 0.03) { d = 0.03; dx = dx || 0.0001; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return { k: [ax + (dx * a) / d - (s * dy * h) / d, ay + (dy * a) / d + (s * dx * h) / d], e: [tx, ty] };
}
const lerp = (a, b, t) => a + (b - a) * t;
export const lerpPose = (a, b, t) => { const o = {}; for (const k in a) { const x = a[k], y = b[k]; o[k] = Array.isArray(x) ? x.map((v, i) => lerp(v, y[i], t)) : typeof x === "number" ? lerp(x, y, t) : x; } return o; };

export const stand = (o = {}) => Object.assign({ px: 0, py: 0.455, lean: 0.02, tilt: 0, fN: [0.045, 0.035], fF: [-0.05, 0.035], hN: [0.03, -0.29], hF: [-0.03, -0.29] }, o);
export function walk(ph, o = {}) {
  const S = o.stride ?? 0.24, lift = o.lift ?? 0.085, sw = o.swing ?? 0.1;
  const foot = (p) => { const u = ((p % 1) + 1) % 1; if (u < 0.5) return [S / 2 - (S * u) / 0.5 + 0.02, 0.035]; const s = (u - 0.5) / 0.5, e = s * s * (3 - 2 * s); return [-S / 2 + S * e + 0.02, 0.035 + lift * Math.sin(Math.PI * s)]; };
  const a = Math.sin(ph * Math.PI * 2);
  return stand({ px: o.px ?? 0, py: 0.452 - 0.01 * Math.abs(Math.cos(ph * Math.PI * 2)), lean: o.lean ?? 0.05, fN: foot(ph), fF: foot(ph + 0.5), hN: [0.02 - sw * a, -0.275], hF: [0.02 + sw * a, -0.275] });
}

function poly(c, pts, fill) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); if (fill) c.fillStyle = fill; c.fill(); }
function limb(c, a, b, wa, wb, fill) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, nx = -dy / d, ny = dx / d;
  poly(c, [[a[0] + nx * wa / 2, a[1] + ny * wa / 2], [b[0] + nx * wb / 2, b[1] + ny * wb / 2], [b[0] - nx * wb / 2, b[1] - ny * wb / 2], [a[0] - nx * wa / 2, a[1] - ny * wa / 2]], fill);
  c.beginPath(); c.arc(b[0], b[1], wb / 2, 0, 7); c.fillStyle = fill; c.fill(); c.beginPath(); c.arc(a[0], a[1], wa / 2, 0, 7); c.fill();
}
function line(c, pts, w, col) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.strokeStyle = col || COL.cut; c.lineWidth = w || 0.0055; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(); }
function dot(c, x, y, r, col) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); }

// ---------------------------------------------------------------- heads (local space, head centre at 0,0, facing +x, size ~0.115)
const SKULL = [[-0.052, -0.004], [-0.056, 0.03], [-0.035, 0.058], [0.0, 0.07], [0.034, 0.06], [0.05, 0.036], [0.054, 0.012], [0.075, -0.004], [0.06, -0.015], [0.062, -0.03], [0.048, -0.042], [0.052, -0.058], [0.0, -0.066], [-0.04, -0.062], [-0.038, -0.02]];
const BULL = [[-0.05, 0.0], [-0.052, 0.04], [-0.02, 0.066], [0.03, 0.066], [0.062, 0.04], [0.1, 0.0], [0.138, -0.025], [0.142, -0.05], [0.115, -0.066], [0.06, -0.064], [0.0, -0.066], [-0.04, -0.062], [-0.038, -0.02]];
function head(c, kind, o) {
  const female = kind === "woman" || kind === "ariadne";
  if (kind === "minotaur") {
    poly(c, BULL, COL.black); line(c, [[0.1, -0.008], [0.135, -0.03]], 0.004);   // muzzle line
    c.beginPath(); c.moveTo(0.01, 0.06); c.quadraticCurveTo(0.05, 0.12, 0.1, 0.16); c.quadraticCurveTo(0.06, 0.11, 0.0, 0.052); c.closePath(); c.fillStyle = COL.black; c.fill();   // far horn
    c.beginPath(); c.moveTo(-0.01, 0.06); c.quadraticCurveTo(0.03, 0.15, 0.1, 0.19); c.quadraticCurveTo(0.03, 0.12, -0.03, 0.05); c.closePath(); c.fill();   // near horn
    poly(c, [[-0.045, 0.045], [-0.1, 0.08], [-0.095, 0.05], [-0.05, 0.02]], COL.black);   // ear
    line(c, [[-0.01, 0.075], [0.04, 0.135]], 0.004); line(c, [[-0.06, 0.05], [-0.085, 0.063]], 0.004);
    dot(c, 0.045, 0.012, 0.011, COL.cut); dot(c, 0.049, 0.012, 0.0055, COL.black);
    for (let i = 0; i < 4; i++) line(c, [[-0.03 + i * 0.012, 0.06], [-0.018 + i * 0.012, 0.012]], 0.0035);   // mane ticks
    return;
  }
  poly(c, SKULL, female ? COL.white : COL.black);
  if (female) { poly(c, [[-0.056, 0.03], [-0.035, 0.058], [0.0, 0.07], [0.034, 0.06], [0.036, 0.04], [0.0, 0.03], [-0.02, -0.01], [-0.05, -0.05], [-0.07, -0.09], [-0.09, -0.11], [-0.062, -0.04]], COL.black); }
  if (kind === "man" || kind === "theseus" || kind === "minos" || kind === "daedalus") {   // beard
    poly(c, [[0.05, -0.05], [0.07, -0.085], [0.04, -0.1], [0.0, -0.085], [-0.03, -0.062]], COL.black);
    for (let i = 0; i < 3; i++) line(c, [[0.04 - i * 0.02, -0.058], [0.044 - i * 0.02, -0.088]], 0.0035);
  }
  // eye
  c.beginPath(); c.ellipse(0.028, 0.014, 0.0165, 0.0095, 0, 0, 7); c.fillStyle = female ? COL.black : COL.cut; c.fill();
  if (!female) dot(c, 0.032, 0.014, 0.0048, COL.black); else { dot(c, 0.032, 0.014, 0.0045, COL.white); }
  if (female) line(c, [[0.062, -0.026], [0.05, -0.025]], 0.0025, COL.red);   // lips
  // hair ticks
  for (let i = 0; i < 6; i++) line(c, [[-0.05 + i * 0.014, 0.055 - Math.abs(i - 2.5) * 0.004], [-0.052 + i * 0.012, 0.02 + i * 0.002]], 0.0032, female ? COL.white : COL.cut);
  line(c, [[-0.012, 0.0], [-0.01, -0.02]], 0.004, female ? COL.black : COL.cut);   // ear
  if (kind === "theseus") {   // petasos: a flat brim and a low crown, red band
    c.beginPath(); c.ellipse(0.0, 0.074, 0.098, 0.014, -0.04, 0, 7); c.fillStyle = COL.black; c.fill();
    c.beginPath(); c.ellipse(-0.004, 0.092, 0.05, 0.026, 0, 0, 7); c.fill(); line(c, [[-0.05, 0.084], [0.044, 0.084]], 0.006, COL.red);
  }
  if (kind === "minos") {   // crown: three points
    poly(c, [[-0.05, 0.062], [-0.05, 0.12], [-0.026, 0.095], [-0.003, 0.13], [0.022, 0.095], [0.046, 0.115], [0.04, 0.066]], COL.red); line(c, [[-0.05, 0.075], [0.04, 0.078]], 0.004, COL.cut);
  }
}

// ---------------------------------------------------------------- the whole figure
// o: kind ("man" "woman" "ariadne" "theseus" "minos" "minotaur"), s scale (1), dress ("short" "long" "none"), cloak (bool)
export function drawFig(c, pose, o = {}) {
  const kind = o.kind || "man", s = o.s || 1, p = pose, bull = kind === "minotaur", female = kind === "woman" || kind === "ariadne";
  const fl = female ? COL.white : COL.black, dress = o.dress || (female ? "long" : kind === "minotaur" ? "none" : "short");
  c.save(); c.scale(s, s);
  const P = [p.px, p.py], u = [Math.sin(p.lean), Math.cos(p.lean)], f = [Math.cos(p.lean), -Math.sin(p.lean)];
  const at = (a, b) => [P[0] + u[0] * a + f[0] * b, P[1] + u[1] * a + f[1] * b];
  const wid = bull ? 1.18 : 1;
  const N = at(TORSO, 0), Sh = at(TORSO - 0.02, 0.0);
  // far leg and far arm first
  const legs = [[p.fF, 0], [p.fN, 1]];
  const hip = at(0.01, 0.0);
  for (const [ft, near] of legs) {
    const r = ik(hip[0], hip[1], ft[0], ft[1], LEG, LEG, 1), kn = r.k, an = r.e;
    const col = female && dress === "long" ? COL.black : COL.black;
    limb(c, hip, kn, 0.082 * wid, 0.054 * wid, col);
    const mid = [kn[0] * 0.65 + an[0] * 0.35, kn[1] * 0.65 + an[1] * 0.35];
    limb(c, kn, an, 0.052 * wid, 0.028, col);
    c.beginPath(); c.ellipse(mid[0] - 0.014, mid[1] + 0.01, 0.027 * wid, 0.05, Math.atan2(-(an[0] - kn[0]), an[1] - kn[1]), 0, 7); c.fillStyle = col; c.fill();   // calf
    poly(c, [[an[0] - 0.03, an[1] + 0.02], [an[0] + 0.025, an[1] + 0.03], [an[0] + 0.1, an[1] - 0.012], [an[0] + 0.11, an[1] - 0.035], [an[0] - 0.035, an[1] - 0.035]], bull ? COL.black : col);   // foot
    if (dress !== "long" || !female) { dot(c, kn[0] + 0.012, kn[1], 0.012, COL.black); if (near) { line(c, [[kn[0] + 0.01, kn[1] + 0.03], [kn[0] + 0.022, kn[1]], [kn[0] + 0.008, kn[1] - 0.03]], 0.0045); line(c, [[kn[0] + 0.015, kn[1] - 0.045], [(kn[0] + an[0]) / 2 + 0.018, (kn[1] + an[1]) / 2], [an[0] + 0.012, an[1] + 0.03]], 0.0042); line(c, [[hip[0] + 0.02, hip[1] - 0.02], [(hip[0] + kn[0]) / 2 + 0.03, (hip[1] + kn[1]) / 2], [kn[0] + 0.012, kn[1] + 0.05]], 0.0042); } }
  }
  // far arm (behind the torso)
  const arm = (hand, near) => {
    const sh = at(TORSO - 0.035, near ? 0.012 : -0.012), tgt = [sh[0] + hand[0], sh[1] + hand[1]], r = ik(sh[0], sh[1], tgt[0], tgt[1], ARM1, ARM2, -1);
    const col = female ? COL.white : COL.black;
    limb(c, sh, r.k, 0.048 * wid, 0.034, col); limb(c, r.k, r.e, 0.034, 0.022, col); dot(c, r.e[0], r.e[1], 0.024, col);
    if (!female && near) { line(c, [[sh[0] + 0.012, sh[1] - 0.03], [(sh[0] + r.k[0]) / 2 + 0.02, (sh[1] + r.k[1]) / 2], [r.k[0] + 0.01, r.k[1] + 0.02]], 0.004); line(c, [[r.k[0] + 0.01, r.k[1] - 0.02], [(r.k[0] + r.e[0]) / 2 + 0.01, (r.k[1] + r.e[1]) / 2 + 0.01], [r.e[0], r.e[1] + 0.03]], 0.0038); }
    return { sh, el: r.k, hd: r.e };
  };
  const aF = arm(p.hF, false);
  if (o.farProp) o.farProp(c, aF);
  // torso
  const tors = [at(-0.01, -0.05 * wid), at(-0.01, 0.052 * wid), at(0.11, 0.036 * wid), at(0.2, 0.066 * wid), at(0.285, 0.084 * wid), at(0.315, 0.04), at(0.3, -0.058 * wid), at(0.2, -0.07 * wid), at(0.1, -0.044 * wid)];
  poly(c, tors, female && dress === "long" ? COL.black : COL.black);
  // neck + head
  const hc = at(TORSO + 0.085, 0.012 + 0.012 * Math.sin(p.tilt));
  limb(c, at(TORSO - 0.03, 0.005), at(TORSO + 0.045, 0.012), 0.05, 0.04, female ? COL.white : COL.black);
  c.save(); c.translate(hc[0], hc[1]); c.rotate(-p.tilt - p.lean * 0.5); c.scale(1.22, 1.22); head(c, kind, o); c.restore();
  // garment
  if (dress === "short") {
    poly(c, [at(0.0, -0.065), at(0.0, 0.06), at(-0.12, 0.085), at(-0.14, -0.015), at(-0.1, -0.08)], COL.black);
    line(c, [at(-0.12, 0.08), at(-0.14, -0.012), at(-0.1, -0.075)], 0.012, COL.red);   // hem
    line(c, [at(0.05, -0.055), at(0.05, 0.056)], 0.012, COL.red);                      // belt
    for (let i = 0; i < 4; i++) line(c, [at(-0.012, -0.05 + i * 0.03), at(-0.1, -0.06 + i * 0.034)], 0.003);
  }
  if (dress === "long") {
    const b = [p.px, 0.0];
    poly(c, [at(0.0, -0.075), at(0.0, 0.07), [p.px + 0.12 + (p.fN[0] - 0.05) * 0.4, 0.03], [p.px - 0.1 + (p.fF[0] + 0.05) * 0.4, 0.03]], COL.black);
    line(c, [[p.px - 0.095 + (p.fF[0] + 0.05) * 0.4, 0.062], [p.px + 0.11 + (p.fN[0] - 0.05) * 0.4, 0.062]], 0.014, COL.red);
    for (let i = 0; i < 5; i++) line(c, [at(-0.02, -0.06 + i * 0.026), [p.px - 0.06 + i * 0.045 + (i < 2 ? p.fF[0] * 0.3 : p.fN[0] * 0.3), 0.075]], 0.0032);
    for (let i = 0; i < 4; i++) dot(c, p.px - 0.05 + i * 0.055, 0.14 + (i % 2) * 0.05, 0.007, COL.red);
    line(c, at(0.05, -0.07) ? [at(0.05, -0.065), at(0.05, 0.062)] : [], 0.011, COL.red);
  }
  if (o.cloak) {   // red himation over the near shoulder, hanging behind
    c.beginPath(); const q = [at(TORSO - 0.01, 0.0), at(TORSO - 0.015, -0.1), at(0.1, -0.16), at(-0.06, -0.14), at(-0.05, -0.04)];
    c.moveTo(q[0][0], q[0][1]); c.lineTo(q[1][0], q[1][1]); c.quadraticCurveTo(q[2][0] - 0.02, q[2][1], q[3][0], q[3][1]); c.lineTo(q[4][0], q[4][1]); c.lineTo(at(0.12, 0.06)[0], at(0.12, 0.06)[1]); c.closePath(); c.fillStyle = COL.red; c.fill();
    for (let i = 0; i < 5; i++) dot(c, at(0.22 - i * 0.07, -0.09)[0], at(0.22 - i * 0.07, -0.09)[1], 0.007, COL.cut);
    line(c, [at(0.01, -0.13), at(0.2, -0.12)], 0.0035, COL.cut);
  }
  // chest and belly incisions on a bare torso (men) and collarbone
  if (!female) {
    line(c, [at(0.27, -0.07), at(0.3, 0.0), at(0.275, 0.07)], 0.0045);
    line(c, [at(0.2, -0.015), at(0.215, 0.045)], 0.004); line(c, [at(0.14, -0.01), at(0.075, 0.0)], 0.0035); dot(c, at(0.115, 0.02)[0], at(0.115, 0.02)[1], 0.0045, COL.cut);
  }
  // near arm in front
  const aN = arm(p.hN, true);
  if (o.nearProp) o.nearProp(c, aN);
  if (bull) {   // tail: hangs and swishes
    const t0 = at(0.03, -0.05), sw = o.tail ?? 0, ex = t0[0] - 0.1 - 0.06 * sw, ey = t0[1] - 0.26 + 0.05 * sw;
    c.beginPath(); c.moveTo(t0[0], t0[1]); c.quadraticCurveTo(t0[0] - 0.11, t0[1] - 0.06, ex, ey); c.strokeStyle = COL.black; c.lineWidth = 0.016; c.lineCap = "round"; c.stroke();
    c.beginPath(); c.ellipse(ex, ey - 0.02, 0.018, 0.04, 0.15, 0, 7); c.fillStyle = COL.black; c.fill();
  }
  c.restore();
  return { N, hc, hands: [aN.hd, aF.hd], sh: [aN.sh, aF.sh], head: hc };
}
