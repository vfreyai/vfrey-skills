// Glass Fruit: transparent glass fruit on dark walnut, a steel knife, one cut per beat. Every frame is a pure function of t.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import SCHED from "./schedule.js";

const FW = vfrey.frame.width, FH = vfrey.frame.height, T = vfrey.timing.durationSec;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
const io = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), ux), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), ux), uy); }
const fbm = (x, y, s) => 0.55 * vnoise(x, y, s) + 0.28 * vnoise(x * 2.1, y * 2.1, s + 1) + 0.17 * vnoise(x * 4.3, y * 4.3, s + 2);

const SC = SCHED.build(vfrey.timing);
const CYC = SC.cyc, EV = SC.ev, NG = SCHED.N;

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
{const gl=renderer.getContext(); const e=gl.getExtension('WEBGL_debug_renderer_info'); console.error('GLINFO '+(e?gl.getParameter(e.UNMASKED_RENDERER_WEBGL):'?')+' | '+gl.getParameter(gl.VERSION)+' halfFloatRT='+!!renderer.extensions.has('EXT_color_buffer_half_float')+' floatRT='+renderer.extensions.has('EXT_color_buffer_float'));}
const scene = new THREE.Scene(); scene.background = new THREE.Color("#0b0705");
scene.fog = new THREE.Fog("#0b0705", 9, 19);

// environment: a dark studio with softboxes, so rims and wood speculars catch real shapes
function makeEnv() {
  const s = new THREE.Scene();
  const room = new THREE.Mesh(new THREE.BoxGeometry(34, 18, 34), new THREE.MeshBasicMaterial({ color: 0x0b0807, side: THREE.BackSide })); room.position.y = 7; s.add(room);
  const panel = (w, h, pos, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide, toneMapped: false })); m.position.set(pos[0], pos[1], pos[2]); m.lookAt(0, 1, 0); s.add(m); };
  panel(8, 5, [9, 10, 5], "#ffdcae", 16);      // key softbox, warm, upper right
  panel(1.3, 10, [-11, 5, 3], "#d4e4ff", 12);  // tall cool strip, left
  panel(1.1, 9, [9, 5, -11], "#ffffff", 12);   // back right strip (rim light)
  panel(12, 1.6, [0, 14, -3], "#ffffff", 7);   // top bar
  panel(1.0, 6, [-5, 4, -13], "#ffe8d0", 9);   // back left strip
  panel(6, 1.2, [3, 1.2, 12], "#ffd2a0", 4);   // low front kicker
  return s;
}
const pmrem = new THREE.PMREMGenerator(renderer);
const envTex = pmrem.fromScene(makeEnv(), 0.015).texture;
scene.environment = envTex; scene.environmentIntensity = 1.0;

// ---------------------------------------------------------------- lights
const key = new THREE.SpotLight("#ffd7a6", 520, 0, 0.5, 0.95, 1.6); key.position.set(5.6, 7.6, 4.6); key.target.position.set(0, 0, 0); scene.add(key, key.target);
const rim = new THREE.DirectionalLight("#ffe2c0", 0.1); rim.position.set(-6, 4, -6); scene.add(rim);

// ---------------------------------------------------------------- wood
function paintWood() {
  const w = 1536, h = 1024, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const ctx = cv.getContext("2d"), img = ctx.createImageData(w, h), px = img.data;
  const base = [52, 30, 17], dark = [20, 11, 6], lite = [98, 60, 34];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = i / w, v = j / h;
    const warp = 3.2 * fbm(u * 2.4, v * 9, 3) + 0.8 * fbm(u * 11, v * 40, 7);
    let ring = (v * 26 + warp) % 1; ring = ring < 0 ? ring + 1 : ring;
    const band = Math.pow(Math.abs(Math.sin(ring * Math.PI)), 1.6);
    const pore = vnoise(u * 360, v * 38, 11) > 0.8 ? 1 : 0;
    const m = 0.35 + 0.65 * band, blot = fbm(u * 3, v * 4, 19);
    let r = lerp(dark[0], lite[0], m * 0.7 * blot + 0.12), g = lerp(dark[1], lite[1], m * 0.7 * blot + 0.12), b = lerp(dark[2], lite[2], m * 0.7 * blot + 0.12);
    const k = 0.85 + 0.3 * (vnoise(u * 700, v * 90, 5) - 0.5) - 0.28 * pore;
    const o = (j * w + i) * 4; px[o] = clamp(r * k, 0, 255); px[o + 1] = clamp(g * k, 0, 255); px[o + 2] = clamp(b * k, 0, 255); px[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const woodTex = paintWood(); woodTex.repeat.set(14, 14);
const wood = new THREE.Mesh(new THREE.PlaneGeometry(44, 44), new THREE.MeshPhysicalMaterial({ map: woodTex, roughness: 0.5, metalness: 0, clearcoat: 0.0, bumpMap: woodTex, bumpScale: 1.2, envMapIntensity: 0.12 }));
wood.rotation.x = -Math.PI / 2; scene.add(wood);

// ---------------------------------------------------------------- fruit
const XS = []; for (let i = 0; i <= 150; i++) XS.push(-Math.cos(Math.PI * i / 150));   // cosine spaced, dense at the tips
const PROF = {
  lemon: (u) => Math.pow(Math.max(0, 1 - u * u), 0.5) * (1 + 0.1 * sm(0.7, 0.96, Math.abs(u))),
  straw: (u) => { const t = (u + 1) / 2; return 1.12 * Math.pow(t, 0.62) * Math.pow(Math.max(0, 1 - Math.pow(t, 7)), 0.5); },
  kiwi: (u) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.7)), 1 / 2.7),
  orange: (u) => Math.sqrt(Math.max(0, 1 - u * u)),
};
const Rf = (F, x) => F.r * PROF[F.kind](clamp(x / F.a, -1, 1));
const dRf = (F, x) => (Rf(F, Math.min(x + 0.003, F.a)) - Rf(F, Math.max(x - 0.003, -F.a))) / (Math.min(x + 0.003, F.a) - Math.max(x - 0.003, -F.a));

function xsFor(F, xa, xb) { const r = [xa]; for (const u of XS) { const x = u * F.a; if (x > xa + 1e-4 && x < xb - 1e-4) r.push(x); } r.push(xb); return r; }
function shellGeo(F, xa, xb, xc, M = 48) {
  const xs = xsFor(F, xa, xb), pos = [], nor = [], idx = [];
  xs.forEach((x, i) => { const R = Rf(F, x), dR = dRf(F, x); const nl = Math.hypot(dR, 1);
    for (let j = 0; j <= M; j++) { const p = (j / M) * Math.PI * 2, c = Math.cos(p), s = Math.sin(p); pos.push(x - xc, R * c, R * s); nor.push(-dR / nl, c / nl, s / nl); } });
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
function capGeo(F, x, xc, sign, M = 48) {
  const R = Rf(F, x), pos = [x - xc, 0, 0], nor = [sign, 0, 0], idx = [];
  for (let j = 0; j <= M; j++) { const p = (j / M) * Math.PI * 2; pos.push(x - xc, R * Math.cos(p), R * Math.sin(p)); nor.push(sign, 0, 0); }
  for (let j = 1; j <= M; j++) idx.push(0, sign > 0 ? j : j + 1, sign > 0 ? j + 1 : j);
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
function wallsGeo(F, xa, xb, xc) {
  // thin radial walls (segment membranes), swept along x, each a prism that follows the rind
  const geos = [], xs0 = xsFor(F, xa, xb).filter((_, i, a) => i % 3 === 0 || i === a.length - 1);
  for (let k = 0; k < F.segs; k++) {
    const ph = (k + 0.5) / F.segs * Math.PI * 2, d = [Math.cos(ph), Math.sin(ph)], t = [-Math.sin(ph), Math.cos(ph)], w = F.wall / 2;
    const rows = []; for (const x of xs0) { const r1 = (F.kind === "kiwi" || F.kind === "straw" ? 0.82 : 0.9) * Rf(F, x), r0 = Math.max(0.03, F.core * F.r * 0.9); if (r1 > r0 + 0.02) rows.push([x, r0, r1]); }
    if (rows.length < 2) continue;
    const pos = [], idx = [];
    rows.forEach(([x, r0, r1]) => { for (const [r, s] of [[r0, 1], [r1, 1], [r1, -1], [r0, -1]]) pos.push(x - xc, r * d[0] + s * w * t[0], r * d[1] + s * w * t[1]); });
    for (let i = 0; i < rows.length - 1; i++) for (let q = 0; q < 4; q++) { const a = i * 4 + q, b = i * 4 + (q + 1) % 4, c = a + 4, e = b + 4; idx.push(a, c, b, b, c, e); }
    idx.push(0, 1, 2, 0, 2, 3); const L = (rows.length - 1) * 4; idx.push(L, L + 2, L + 1, L, L + 3, L + 2);
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); geos.push(g);
  }
  return geos.length ? mergeGeometries(geos.map((g) => { g.computeVertexNormals(); return g; })) : null;
}
function coreGeo(F, xa, xb, xc, frac) {
  const xs = xsFor(F, xa, xb), pos = [], idx = [], M = 20;
  xs.forEach((x) => { const r = Math.min(Rf(F, x) * 0.6, frac * F.r * Math.sqrt(Rf(F, x) / F.r)); for (let j = 0; j <= M; j++) { const p = (j / M) * Math.PI * 2; pos.push(x - xc, r * Math.cos(p), r * Math.sin(p)); } });
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + 1, c = a + M + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function seedList(F) {
  const out = [], r = rng(F.kind.length * 97 + Math.round(F.a * 100)); // [x, y, z, sx, sy, sz, gold]
  if (F.kind === "lemon" || F.kind === "orange") {
    const n = F.kind === "lemon" ? 7 : 5;
    for (let i = 0; i < n; i++) { const x = (r() - 0.5) * F.a * 1.2, ph = r() * 6.28, rr = Rf(F, x) * (0.5 + 0.1 * r()); out.push([x, rr * Math.cos(ph), rr * Math.sin(ph), 0.06, 0.028, 0.034, 0, ph]); }
  } else if (F.kind === "kiwi") {
    for (const lv of [-0.5, -0.18, 0.16, 0.46]) { const x = lv * F.a, R = Rf(F, x); for (let k = 0; k < 26; k++) { const ph = (k + 0.5 + 0.3 * lv) / 26 * 6.28318, rr = R * 0.5; out.push([x, rr * Math.cos(ph), rr * Math.sin(ph), 0.02, 0.026, 0.01, 0, ph]); } }
  } else {   // strawberry: achenes on the skin
    for (let x = -0.78 * F.a; x < 0.9 * F.a; x += 0.1) { const R = Rf(F, x), n = Math.max(6, Math.round(6.28 * R / 0.17)); for (let k = 0; k < n; k++) { const ph = (k + 0.5 * ((Math.round((x + 1) * 10)) % 2)) / n * 6.28318; out.push([x, R * 0.975 * Math.cos(ph), R * 0.975 * Math.sin(ph), 0.034, 0.016, 0.02, 1, ph]); } }
  }
  return out;
}
const MAT_CREAM = new THREE.MeshStandardMaterial({ color: "#b9822f", emissive: "#7a4608", emissiveIntensity: 0.6, roughness: 0.45, metalness: 0.2 });
const MAT_PALE = new THREE.MeshStandardMaterial({ color: "#d99a8a", emissive: "#8a3a2a", emissiveIntensity: 0.45, roughness: 0.5 });
const FLESH = { lemon: ["#f2dc5a", "#a8860f", "#fff0a0", "#b89a20"], strawberry: ["#e63a46", "#8c1320", "#ffc9c0", "#a04040"], kiwi: ["#7fd63a", "#2f7a10", "#eaf5b8", "#7a9a30"], orange: ["#ff9526", "#a84a00", "#ffd890", "#a87a30"], grapefruit: ["#ff6a84", "#a52a48", "#ffd0d6", "#a06070"] };
const fleshMats = {}; for (const k in FLESH) { const f = FLESH[k]; fleshMats[k] = { wall: new THREE.MeshStandardMaterial({ color: f[0], emissive: f[1], emissiveIntensity: 0.42, roughness: 0.45 }), core: new THREE.MeshStandardMaterial({ color: f[2], emissive: f[3], emissiveIntensity: 0.3, roughness: 0.5 }) }; }
const MAT_LEAF = new THREE.MeshStandardMaterial({ color: "#46b83c", emissive: "#1f7a22", emissiveIntensity: 0.4, roughness: 0.5 });
const MAT_SEED = new THREE.MeshStandardMaterial({ color: "#1b0f09", roughness: 0.35, metalness: 0.2 });
const MAT_ACHENE = new THREE.MeshStandardMaterial({ color: "#f3c35a", emissive: "#d89a30", emissiveIntensity: 0.55, roughness: 0.4 });
function glassMat(F) {
  return new THREE.MeshPhysicalMaterial({ color: "#eef1f0", transmission: 1, ior: 1.52, thickness: 2.4, roughness: 0.05, metalness: 0, attenuationColor: new THREE.Color(0.55 * F.att[0] + 0.28, 0.55 * F.att[1] + 0.28, 0.55 * F.att[2] + 0.28), attenuationDistance: 1.05, dispersion: 0.45, clearcoat: 0.3, clearcoatRoughness: 0.1, envMapIntensity: 1.5, side: THREE.FrontSide, specularIntensity: 1 });
}
const seedGeo = new THREE.SphereGeometry(1, 10, 8), sphG0 = new THREE.SphereGeometry(1, 12, 8);
function buildFruit(ci) {
  const c = CYC[ci], F = c.F, planes = c.planes, xcuts = [-F.a, ...planes.map((p) => p.x), F.a], mat = glassMat(F), pieces = [];
  for (let i = 0; i < xcuts.length - 1; i++) {
    const xa = xcuts[i], xb = xcuts[i + 1], xc = (xa + xb) / 2, g = new THREE.Group();
    const shell = new THREE.Mesh(shellGeo(F, xa, xb, xc), mat); g.add(shell);
    let capA = null, capB = null;
    if (i > 0) { capA = new THREE.Mesh(capGeo(F, xa, xc, -1), mat); capA.visible = false; g.add(capA); }
    if (i < xcuts.length - 2) { capB = new THREE.Mesh(capGeo(F, xb, xc, 1), mat); capB.visible = false; g.add(capB); }
    const FM = fleshMats[c.fruit]; const wg = wallsGeo(c.plan === "dome" ? { ...F, wall: F.wall * 2.6 } : F, xa, xb, xc); if (wg) g.add(new THREE.Mesh(wg, FM.wall));
    g.add(new THREE.Mesh(coreGeo(F, xa, xb, xc, F.core), FM.core));
    if (F.kind === "straw" && i === xcuts.length - 2) { // green crown on the round end
      for (let k = 0; k < 8; k++) { const pv = new THREE.Group(); pv.position.set(F.a - xc - 0.03, 0, 0); pv.rotation.x = k / 8 * Math.PI * 2; const lf = new THREE.Mesh(sphG0, MAT_LEAF); lf.scale.set(0.02, 0.5, 0.23); lf.position.set(-0.12, 0.5, 0); lf.rotation.z = 0.9; pv.add(lf); g.add(pv); }
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.42, 10), MAT_LEAF); st.rotation.z = Math.PI / 2; st.position.set(F.a - xc + 0.1, 0, 0); g.add(st);
    }
    const sl = seedList(F).filter((s) => s[0] > xa + 0.02 && s[0] < xb - 0.02);
    for (const gold of [0, 1]) { const part = sl.filter((s) => s[6] === gold); if (!part.length) continue; const im = new THREE.InstancedMesh(seedGeo, gold ? MAT_ACHENE : MAT_SEED, part.length), d = new THREE.Object3D();
      part.forEach((s, k) => { d.position.set(s[0] - xc, s[1], s[2]); d.rotation.set(0, 0, 0); d.lookAt(d.position.x + 1, d.position.y + 0, d.position.z); d.rotation.x = s[7]; d.scale.set(s[3], s[4], s[5]); d.updateMatrix(); im.setMatrixAt(k, d.matrix); }); im.instanceMatrix.needsUpdate = true; g.add(im); }
    // silhouette for resting height
    const sil = []; for (const x of xsFor(F, xa, xb)) { sil.push([x - xc, Rf(F, x)], [x - xc, -Rf(F, x)]); }
    g.visible = false; scene.add(g); pieces.push({ g, xa, xb, xc, capA, capB, sil, shell });
  }
  return pieces;
}
// planes (sorted ascending) with their blade-bottom times
CYC.forEach((c) => { c.planes = c.strokes.map((s) => ({ x: s.x, tb: s.tb })).sort((a, b) => a.x - b.x); });
const FRUIT = CYC.map((_, i) => buildFruit(i));
const FRUIT_Y = CYC.map((c) => c.F.r);

function restY(p, rz) { let mn = 1e9; const s = Math.sin(rz), co = Math.cos(rz); for (const [x, y] of p.sil) mn = Math.min(mn, x * s + y * co); return -mn; }
// pose of piece pi of cycle ci at time t
function poseOf(ci, pi, t) {
  const c = CYC[ci], F = c.F, p = FRUIT[ci][pi], n = FRUIT[ci].length, o = { x: p.xc, y: F.r, z: 0, ry: 0, rz: 0, sep: 0 };
  const sep = (tb, a, b) => out3(sm(tb + a, tb + b, t));
  if (c.plan === "halve") {
    const dir = pi === 0 ? -1 : 1, tb = c.planes[0].tb, s = sep(tb, 0.14, 1.9);
    o.x += dir * 0.4 * s; o.z = 0.14 * s; o.ry = dir * 0.85 * s; o.sep = s;
  } else if (c.plan === "triple") {
    // planes asc: [-0.27 (second stroke), +0.27 (first stroke)]; end pieces slide off sideways, the slab stays
    if (pi === 2) { const s = sep(c.planes[1].tb, 0.1, 1.8); o.x += 0.28 * s; o.z = -1.3 * s; o.ry = 0.55 * s; o.sep = s; }
    if (pi === 0) { const s = sep(c.planes[0].tb, 0.1, 1.8); o.x -= 0.28 * s; o.z = 1.3 * s; o.ry = -0.55 * s; o.sep = s; }
  } else if (c.plan === "dome") {
    const dir = pi === 0 ? -1 : 1, tb = c.planes[0].tb, s = sep(tb, 0.14, 1.0), f = io(sm(tb + 0.55, tb + 1.5, t)), th = (c.fruit === "grapefruit" ? -1 : 1) * dir * (Math.PI / 2) * f;
    const tau = Math.max(0, t - (tb + 1.5)), wob = 0.045 * Math.exp(-6 * tau) * Math.sin(24 * tau) * (t > tb + 1.5 ? 1 : 0);
    o.rz = th + dir * wob; o.x += dir * 0.82 * s; o.sep = s;
    const ry0 = restY(p, 0), ry1 = restY(p, o.rz); o.y = lerp(F.r, ry1, io(sm(tb + 0.1, tb + 1.4, t))) + 0.2 * Math.sin(Math.PI * clamp((t - tb - 0.55) / 0.95)) * (t > tb + 0.55 ? 1 : 0);
    return o;
  } else if (c.plan === "slices") {
    // strokes fall right to left: planes asc [-0.45, 0, 0.45] have tb [3rd, 2nd, 1st]; the left piece never moves, the rest fan to the right
    let sx = 0, yaw = 0, tbl = 1e9;
    for (let j = 0; j < c.planes.length; j++) if (pi > j) { const s = sep(c.planes[j].tb, 0.1, 1.2); sx += 0.3 * s; }
    const tEnd = c.planes[0].tb + 1.4; yaw = (pi - 1.5) * 0.16 * out3(sm(tEnd - 0.4, tEnd + 1.5, t));
    const drift = (t > tEnd ? (t - tEnd) * 0.035 : 0) * (pi - 1.5); o.x += sx + drift; o.ry = yaw; o.sep = clamp(sx);
  }
  const ry1 = restY(p, 0); o.y = lerp(F.r, ry1, o.sep) ; return o;
}

// ---------------------------------------------------------------- knife
function paintBlade() {
  const w = 1024, h = 256, cv = document.createElement("canvas"); cv.width = w; cv.height = h; const ctx = cv.getContext("2d");
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#1c2127"); g.addColorStop(0.09, "#2a3038"); g.addColorStop(0.115, "#8d97a2"); g.addColorStop(0.2, "#7d8792"); g.addColorStop(0.5, "#aab3bd"); g.addColorStop(0.82, "#cdd3da"); g.addColorStop(0.9, "#9aa4af"); g.addColorStop(0.935, "#f4f7fa"); g.addColorStop(1, "#ffffff");
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (let i = 0; i < 90; i++) { ctx.globalAlpha = 0.06 + 0.07 * hash2(i, 3, 2); ctx.fillStyle = hash2(i, 9, 4) > 0.5 ? "#ffffff" : "#3a424b"; ctx.fillRect(0, 30 + hash2(i, 1, 1) * (h - 40), w, 1 + hash2(i, 5, 2) * 1.5); }
  ctx.globalAlpha = 1; ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(0, 0.118 * h, w, 2);
  for (const cx of [300, 800]) { ctx.save(); ctx.translate(cx, h * 0.6); ctx.rotate(-0.5); const sg = ctx.createLinearGradient(-60, 0, 60, 0); sg.addColorStop(0, "rgba(255,255,255,0)"); sg.addColorStop(0.5, "rgba(255,255,255,0.95)"); sg.addColorStop(1, "rgba(255,255,255,0)"); ctx.fillStyle = sg; ctx.fillRect(-60, -260, 120, 520); ctx.restore(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
const bladeTex = paintBlade();
const knife = new THREE.Group();
{
  const sh = new THREE.Shape(); sh.moveTo(-0.9, 0); sh.lineTo(0.7, 0); sh.quadraticCurveTo(1.15, 0.02, 1.2, 0.36); sh.lineTo(-0.9, 0.98); sh.lineTo(-0.9, 0);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.034, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 14 }); geo.translate(0, 0, -0.017);
  geo.rotateY(-Math.PI / 2);   // shape x -> world z, shape y -> world y, thickness -> world x
  const mat = new THREE.MeshStandardMaterial({ color: "#ffffff", map: bladeTex, emissive: "#ffffff", emissiveMap: bladeTex, emissiveIntensity: 0.2, metalness: 0.95, roughness: 0.3, envMapIntensity: 1.8 });
  const uv = geo.attributes.uv; // spread the streak texture across the blade (ExtrudeGeometry uv are shape coords)
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 0.9) / 2.2, uv.getY(i) / 1.0);
  knife.add(new THREE.Mesh(geo, mat));
  const hg = new THREE.CapsuleGeometry(0.1, 1.0, 6, 14); hg.rotateX(Math.PI / 2);
  const handle = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ color: "#16110f", roughness: 0.38, metalness: 0.1, envMapIntensity: 1.2 })); handle.position.set(0, 0.74, -1.62); handle.rotation.x = 0.0; knife.add(handle);
  const rv = new THREE.MeshStandardMaterial({ color: "#d6dbe2", metalness: 1, roughness: 0.2 });
  for (const z of [-1.27, -1.62, -1.97]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.245, 14), rv); r.rotation.z = Math.PI / 2; r.position.set(0, 0.74, z); knife.add(r); }
  const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 18), rv); bol.rotation.x = Math.PI / 2; bol.position.set(0, 0.74, -0.97); knife.add(bol);
}
knife.visible = false; scene.add(knife);
const STROKES = []; CYC.forEach((c, ci) => c.strokes.forEach((s, k) => STROKES.push(Object.assign({ ci, k }, s))));
function knifePose(t) {
  for (let i = 0; i < STROKES.length; i++) {
    const s = STROKES[i], nxt = STROKES[i + 1], t0 = s.tb - s.D, tl = s.tb + 0.07, same = nxt && nxt.ci === s.ci;
    const lift = same ? Math.min(0.5, nxt.tb - nxt.D - tl - 0.02) : 0.55, tEnd = tl + lift;
    if (t < t0 || t > tEnd) continue;
    if (t <= s.tb) { const p = (t - t0) / s.D; return { x: s.x, y: lerp(s.y0, 0.0, p), z: -0.1 + 0.18 * p }; }
    if (t <= tl) return { x: s.x, y: 0, z: 0.08 };
    const f = sm(tl, tEnd, (t)); const nx = same ? nxt.x : s.x;
    return { x: lerp(s.x, nx, f), y: lerp(0, same ? nxt.y0 : s.y0 + 1.5, f), z: lerp(0.08, -0.1, f) };
  }
  return null;
}

// ---------------------------------------------------------------- caustics
const causticMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  uniforms: { uTime: { value: 0 }, uTint: { value: new THREE.Color("#ffc21a") }, uPc: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, uPs: { value: [0, 0, 0, 0] }, uOff: { value: [0, 0, 0, 0] }, uLight: { value: new THREE.Vector2(-0.8, -0.6) }, uGain: { value: 1 } },
  vertexShader: "varying vec2 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }",
  fragmentShader: `precision highp float; varying vec2 vW; uniform float uTime; uniform vec3 uTint; uniform vec4 uPc[4]; uniform float uPs[4]; uniform float uOff[4]; uniform vec2 uLight; uniform float uGain;
  vec2 h22(vec2 p){ p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))); return fract(sin(p)*43758.5453); }
  float web(vec2 p,float t){ vec2 i=floor(p),f=fract(p); float d1=9.,d2=9.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 o=h22(i+g); o=.5+.5*sin(t+6.2831*o); vec2 r=g+o-f; float d=dot(r,r); if(d<d1){d2=d1;d1=d;} else if(d<d2) d2=d; } return sqrt(d2)-sqrt(d1); }
  float caust(vec2 p,float t){ float a=web(p,t), b=web(p*1.73+vec2(3.1,1.3),t*1.3+1.0); return pow(1.-smoothstep(0.,.34,a),2.2)*.85+pow(1.-smoothstep(0.,.3,b),2.2)*.5; }
  void main(){ vec3 col=vec3(0.);
    for(int k=0;k<4;k++){ if(uPs[k]<=0.0) continue; vec2 c=uPc[k].xy+uLight*uOff[k]; vec2 q=(vW-c)/uPc[k].zw; float r=length(q); float mask=smoothstep(1.0,0.2,r); float core=exp(-r*r*2.6);
      vec2 p=vW*4.6; vec2 wob=0.06*vec2(sin(vW.y*5.+uTime),cos(vW.x*5.+uTime*.8)); p+=wob;
      vec3 w=vec3(caust(p,uTime*.7),caust(p*1.03+.07,uTime*.7),caust(p*1.06+.14,uTime*.7));
      vec3 tint=mix(uTint,vec3(1.,.93,.8),.1*core);
      col+=uPs[k]*(mask*w*tint*1.35+core*tint*(.42+.4*w.g)); }
    gl_FragColor=vec4(col*uGain,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment> }`,
});
const caustic = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), causticMat); caustic.rotation.x = -Math.PI / 2; caustic.position.y = 0.004; scene.add(caustic);
const shadowMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPc: causticMat.uniforms.uPc, uPs: causticMat.uniforms.uPs, uLight: causticMat.uniforms.uLight }, vertexShader: causticMat.vertexShader,
  fragmentShader: `precision highp float; varying vec2 vW; uniform vec4 uPc[4]; uniform float uPs[4]; uniform vec2 uLight; void main(){ float a=0.; for(int k=0;k<4;k++){ if(uPs[k]<=0.0) continue; vec2 q=(vW-uPc[k].xy-uLight*0.1)/(uPc[k].zw*vec2(0.95,0.8)); a=max(a,uPs[k]*smoothstep(1.0,0.35,length(q))); } gl_FragColor=vec4(0.,0.,0.,a*0.42); }` });
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), shadowMat); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; scene.add(shadow);

// ---------------------------------------------------------------- shards, beads, sparkles
const NSH = 20, SHARDS = [];
STROKES.forEach((s, si) => { const F = CYC[s.ci].F, r = rng(1000 + si * 31);
  for (let i = 0; i < NSH; i++) { const a = (r() - 0.5) * 2.4, R = Rf(F, Math.min(Math.max(s.x, -F.a * 0.9), F.a * 0.9)) * (0.6 + 0.45 * r()), dirx = r() < 0.5 ? -1 : 1;
    SHARDS.push({ si, ci: s.ci, tb: s.tb, x: s.x, y0: F.r + R * Math.cos(a) * 0.9, z0: R * Math.sin(a), vx: dirx * (0.25 + 0.7 * r()), vy: 1.4 + 2.4 * r(), vz: Math.sin(a) * (0.8 + 1.0 * r()) + (r() - 0.5) * 0.6, size: 0.035 + 0.05 * r() * r(), spin: [r() * 9, r() * 9, r() * 9], ph: r() * 6.28, bead: r() < 0.3, tint: F.tint }); } });
const shardGeo = new THREE.IcosahedronGeometry(1, 0);
const shardMat = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.06, metalness: 0.0, envMapIntensity: 3.2, emissive: "#ffffff", emissiveIntensity: 0.0 });
const shardMesh = new THREE.InstancedMesh(shardGeo, shardMat, SHARDS.length); shardMesh.frustumCulled = false; scene.add(shardMesh);
SHARDS.forEach((sh, i) => { const c = new THREE.Color(sh.tint).lerp(new THREE.Color("#ffffff"), 0.12); shardMesh.setColorAt(i, c); });
const dm = new THREE.Object3D(), eul = new THREE.Euler();
function updateShards(t, curI) {
  SHARDS.forEach((sh, i) => {
    const tau = t - sh.tb - 0.02; let vis = sh.ci === curI && tau > 0;
    if (!vis) { dm.scale.set(0, 0, 0); dm.position.set(0, -5, 0); dm.updateMatrix(); shardMesh.setMatrixAt(i, dm.matrix); return; }
    const g = 8.5, y0 = sh.y0, t1 = (sh.vy + Math.sqrt(sh.vy * sh.vy + 2 * g * (y0 - 0.03))) / g;
    let x, y, z;
    if (tau < t1) { x = sh.x + sh.vx * tau; z = sh.z0 + sh.vz * tau; y = y0 + sh.vy * tau - 0.5 * g * tau * tau; }
    else { const vb = 0.32 * (g * t1 - sh.vy), t2 = 2 * vb / g, u = tau - t1, k = Math.min(u, t2);
      const bx = sh.x + sh.vx * t1, bz = sh.z0 + sh.vz * t1, sl = 1 - Math.exp(-3 * u);
      x = bx + sh.vx * 0.32 * 0.5 * (sl / 3 * 3) * 0.6; z = bz + sh.vz * 0.32 * 0.5 * sl * 0.6; y = u < t2 ? 0.03 + vb * u - 0.5 * g * u * u : 0.03; }
    const rot = tau < t1 + 0.4 ? tau : t1 + 0.4;
    dm.position.set(x, Math.max(y, 0.02) + sh.size * 0.3, z); dm.rotation.set(sh.spin[0] * rot, sh.spin[1] * rot, sh.spin[2] * rot);
    const sz = sh.size * (sh.bead ? 0.75 : 1); if (sh.bead) dm.scale.set(sz, sz, sz); else dm.scale.set(sz * 1.3, sz * 0.4, sz * 0.9);
    dm.updateMatrix(); shardMesh.setMatrixAt(i, dm.matrix);
  });
  shardMesh.instanceMatrix.needsUpdate = true; if (shardMesh.instanceColor) shardMesh.instanceColor.needsUpdate = true;
}
function starTex() { const n = 128, cv = document.createElement("canvas"); cv.width = cv.height = n; const c = cv.getContext("2d"), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.12, "rgba(255,245,220,0.8)"); g.addColorStop(0.5, "rgba(255,220,160,0.08)"); g.addColorStop(1, "rgba(255,220,160,0)"); c.fillStyle = g; c.fillRect(0, 0, n, n);
  c.globalCompositeOperation = "lighter"; for (const [w, h] of [[2.2, 62], [62, 2.2]]) { const lg = c.createLinearGradient(64 - w * 1, 64 - h, 64 + w, 64 + h); }
  c.fillStyle = "rgba(255,255,255,0.95)"; c.beginPath(); c.moveTo(64, 2); c.lineTo(68, 60); c.lineTo(126, 64); c.lineTo(68, 68); c.lineTo(64, 126); c.lineTo(60, 68); c.lineTo(2, 64); c.lineTo(60, 60); c.closePath(); c.fill();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
const STAR = starTex(), SPARKS = [];
for (let i = 0; i < 9; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: STAR, color: "#fff2d8", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); scene.add(sp); SPARKS.push(sp); }
function updateSparks(t, curI) {
  const c = CYC[curI], F = c.F, P = FRUIT[curI]; const r = rng(77 + curI);
  SPARKS.forEach((sp, i) => {
    const pi = i % P.length, p = P[pi], o = p.pose; const ph = i * 1.7 + curI, rate = 3.2 + (i % 3) * 1.3;
    const fl = Math.pow(Math.max(0, Math.sin(t * rate + ph)), 6), since = c.planes.length ? Math.max(...c.planes.map((q) => t - q.tb)) : 0, on = c.planes.some((q) => t > q.tb) ? 1 : 0;
    // hot spots ride on the rim of each piece, in the piece's own frame
    const a = (i * 2.399) % 6.283, xl = lerp(p.xa, p.xb, 0.25 + 0.5 * ((i * 0.37) % 1)) - p.xc, R = Rf(F, p.xc + xl) * 1.01;
    const v = new THREE.Vector3(xl, R * Math.cos(a), R * Math.sin(a)); p.g.localToWorld(v);
    sp.position.copy(v); const s = (0.12 + 0.2 * fl) * (F.r / 0.62); sp.scale.set(s, s, 1); sp.material.opacity = on * fl * 0.95;
  });
}
// ---------------------------------------------------------------- sand dish (line 2)
const sandTex = (() => { const n = 256, cv = document.createElement("canvas"); cv.width = cv.height = n; const c = cv.getContext("2d"), im = c.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 0.78 + 0.22 * (hash2(i, j, 4) - 0.5) * 2 + (hash2(i >> 1, j >> 1, 9) > 0.93 ? 0.25 : 0), o = (j * n + i) * 4; im.data[o] = clamp(222 * v, 0, 255); im.data[o + 1] = clamp(196 * v, 0, 255); im.data[o + 2] = clamp(142 * v, 0, 255); im.data[o + 3] = 255; }
  c.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();
const DISH = new THREE.Group(); DISH.position.set(-1.25, 0, 1.35);
{ const prof = [[0.0, 0.0], [0.42, 0.0], [0.62, 0.05], [0.7, 0.2], [0.68, 0.22], [0.58, 0.1], [0.0, 0.1]].map((p) => new THREE.Vector2(p[0], p[1]));
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), new THREE.MeshStandardMaterial({ color: "#2b2420", roughness: 0.28, metalness: 0.1, side: THREE.DoubleSide })); DISH.add(bowl);
  const hp = []; for (let i = 0; i <= 14; i++) { const u = i / 14; hp.push(new THREE.Vector2(0.58 * (1 - u) ** 0.9 * 0.97 + 0.002, 0.1 + 0.62 * Math.pow(1 - u, 1.4) * (u < 1 ? 1 : 0) * 0.0 + 0.5 * (1 - Math.pow(u, 1.6)) * 1.0 * 0)); }
  const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push(new THREE.Vector2(0.56 * u + 0.001, 0.58 * (1 - Math.pow(u, 2.2)))); }
  const heapMat = new THREE.MeshStandardMaterial({ color: "#ffffff", map: sandTex, roughness: 0.85, emissive: "#ff6a10", emissiveIntensity: 0 });
  var HEAP = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), heapMat); HEAP.position.y = 0.1; DISH.add(HEAP); var heapMatRef = heapMat; }
DISH.visible = false; scene.add(DISH);
const GR = []; { const r = rng(5); for (let i = 0; i < 170; i++) GR.push({ ph: r(), dx: (r() - 0.5) * 0.13, dz: (r() - 0.5) * 0.13, sz: 0.014 + 0.014 * r() }); }
const grainMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ color: "#ffe9bd", roughness: 0.5, emissive: "#d8a860", emissiveIntensity: 0.4 }), GR.length); grainMesh.frustumCulled = false; grainMesh.visible = false; DISH.add(grainMesh);
const heatLight = new THREE.PointLight("#ff7a22", 0, 6, 1.6); heatLight.position.set(-1.25, 0.9, 1.35); scene.add(heatLight);
function updateSand(t, curI) {
  const on = curI === 1; DISH.visible = on; heatLight.intensity = 0; if (!on) return;
  const t0 = SC.S(1) - 0.1, pour = sm(t0 + 0.2, t0 + 0.6, t) * (1 - sm(SC.S(1) + 5.4, SC.S(1) + 5.9, t));
  grainMesh.visible = pour > 0.01; HEAP.scale.set(1, 0.3 + 0.7 * sm(t0, SC.S(1) + 5, t), 1); HEAP.scale.x = HEAP.scale.z = 0.7 + 0.3 * sm(t0, SC.S(1) + 5, t);
  GR.forEach((g, i) => { const u = (t * 1.55 + g.ph) % 1, y = 2.6 - u * (2.6 - 0.55 * HEAP.scale.y); dm.position.set(g.dx * (1 - u * 0.5), y, g.dz); dm.rotation.set(t * 5 + i, i, 0); dm.scale.setScalar(g.sz * pour); dm.updateMatrix(); grainMesh.setMatrixAt(i, dm.matrix); });
  grainMesh.instanceMatrix.needsUpdate = true;
  const heat = sm(EV.chipSand - 0.2, EV.chipSand + 1.1, t) * (1 - 0.4 * sm(EV.chipSand + 2.0, EV.chipSand + 4.5, t));
  heapMatRef.emissiveIntensity = heat * 1.1; heatLight.intensity = heat * 5;
}
// ---------------------------------------------------------------- rays and pulses
const RAYMAT_HEAD = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 3.6, 2.6), toneMapped: false }), RAYMAT_TRAIL = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.0, 1.75, 1.2), toneMapped: false });
const cylG = new THREE.CylinderGeometry(1, 1, 1, 8, 1), sphG = new THREE.SphereGeometry(1, 14, 10);
function makeRay(nseg, rad = 0.016) { const g = new THREE.Group(); const segs = []; for (let i = 0; i < nseg; i++) { const m = new THREE.Mesh(cylG, RAYMAT_TRAIL); m.visible = false; g.add(m); segs.push(m); } const head = new THREE.Mesh(sphG, RAYMAT_HEAD); head.scale.setScalar(rad * 3.2); head.visible = false; g.add(head); g.visible = false; scene.add(g); return { g, segs, head, rad }; }
const UP = new THREE.Vector3(0, 1, 0), v3 = new THREE.Vector3(), q3 = new THREE.Quaternion();
function drawRay(R, pts, spd, v0, ts, t, fade) {
  const tau = t - ts; R.g.visible = tau > 0; if (tau <= 0) return null;
  let acc = 0, head = null;
  for (let i = 0; i < R.segs.length; i++) { const m = R.segs[i];
    if (i >= pts.length - 1) { m.visible = false; continue; }
    const a = pts[i], b = pts[i + 1], len = a.distanceTo(b), dt = len / (v0 * spd[i]), f = clamp((tau - acc) / dt); acc += dt;
    m.visible = f > 0.002; if (m.visible) { v3.copy(b).sub(a); v3.normalize(); const l2 = len * f; m.position.copy(a).addScaledVector(v3, l2 / 2); q3.setFromUnitVectors(UP, v3); m.quaternion.copy(q3); m.scale.set(R.rad, l2, R.rad); head = a.clone().addScaledVector(v3, l2); }
  }
  if (head) { R.head.visible = true; R.head.position.copy(head); } else R.head.visible = false;
  if (fade && tau > acc + 0.3) R.g.visible = false;
  return acc;
}
function refractV(d, N, eta) { const cosi = -N.dot(d), k = 1 - eta * eta * (1 - cosi * cosi); if (k < 0) return d.clone().addScaledVector(N, 2 * cosi).normalize(); return d.clone().multiplyScalar(eta).addScaledVector(N, eta * cosi - Math.sqrt(k)).normalize(); }
// 2D (x,y) trace through a closed polygon, ior NG; returns polyline + speed factors
function trace2D(poly, p0, d0) {
  const pts = [new THREE.Vector3(p0[0], p0[1], 0)], spd = []; let p = new THREE.Vector2(p0[0], p0[1]), d = new THREE.Vector2(d0[0], d0[1]).normalize(), inside = false;
  for (let it = 0; it < 7; it++) {
    let best = 1e9, bn = null, bh = null;
    for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], e = b.clone().sub(a), den = d.x * e.y - d.y * e.x; if (Math.abs(den) < 1e-9) continue;
      const w = a.clone().sub(p), tt = (w.x * e.y - w.y * e.x) / den, uu = (w.x * d.y - w.y * d.x) / den; if (tt > 1e-4 && uu >= 0 && uu <= 1 && tt < best) { best = tt; bh = p.clone().addScaledVector(d, tt); bn = new THREE.Vector2(e.y, -e.x).normalize(); } }
    if (!bh) { const end = p.clone().addScaledVector(d, d.y < -0.05 ? Math.min(1.6, (p.y - 0.012) / -d.y) : 1.0); pts.push(new THREE.Vector3(end.x, end.y, 0)); spd.push(inside ? 1 / NG : 1); break; }
    pts.push(new THREE.Vector3(bh.x, bh.y, 0)); spd.push(inside ? 1 / NG : 1);
    if (bn.dot(d) > 0) bn.negate();
    const eta = inside ? NG : 1 / NG, N3 = new THREE.Vector3(bn.x, bn.y, 0), d3 = new THREE.Vector3(d.x, d.y, 0), nd = refractV(d3, N3, eta);
    const tir = (1 - eta * eta * (1 - N3.dot(d3) ** 2)) < 0; d.set(nd.x, nd.y); p = bh.clone().addScaledVector(d, 1e-3); if (!tir) inside = !inside;
    if (!inside && bh.y < 0.06) break;
  }
  return { pts, spd };
}
const RAYS = { r3: [makeRay(3), makeRay(3)], r4: [makeRay(3), makeRay(3), makeRay(3)], r5: [] };
for (let i = 0; i < 5; i++) RAYS.r5.push(makeRay(6, 0.011));
const NORMAL = []; for (let i = 0; i < 10; i++) { const m = new THREE.Mesh(cylG, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 1.2, 1.2), toneMapped: false })); m.visible = false; scene.add(m); NORMAL.push(m); }
const SPOTS = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.2, 0.8), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; m.visible = false; scene.add(m); SPOTS.push(m); }
const kiwiC = CYC[2], KY = kiwiC.F.r, TH = 38 * Math.PI / 180, SLAB_X = 0.27;
function slabPath(z0, ang) { // ray travelling along -x, entering the +x face at z0
  const tt = Math.asin(Math.sin(ang) / NG);
  const E = new THREE.Vector3(SLAB_X, KY, z0), A = E.clone().add(new THREE.Vector3(1.15 * Math.cos(ang), 0, 1.15 * Math.sin(ang))), X = new THREE.Vector3(-SLAB_X, KY, z0 - 2 * SLAB_X * Math.tan(tt)), B = X.clone().add(new THREE.Vector3(-1.15 * Math.cos(ang), 0, -1.15 * Math.sin(ang)));
  return { pts: [A, E, X, B], spd: [1, 1 / NG, 1], E, X };
}
const P3 = [slabPath(0.0, 0)], P4 = [slabPath(0.0, TH)];
let DOME = null;
function domeSetup() {
  const c = CYC[3], p = FRUIT[3][1], tb = c.planes[0].tb, o = poseOf(3, 1, tb + 4), F = c.F, ca = Math.cos(o.rz), sa = Math.sin(o.rz), top = [], bot = [];
  for (const x of xsFor(F, p.xa, p.xb)) { const R = Rf(F, x); top.push([x - p.xc, R]); bot.push([x - p.xc, -R]); }
  const all = top.concat(bot.reverse()).map(([x, y]) => new THREE.Vector2(o.x + x * ca - y * sa, o.y + x * sa + y * ca));
  DOME = { poly: all, o, F, tb, rays: [] };
  const dir = [-0.22, -0.975], ctr = new THREE.Vector2(o.x, o.y * 0.6), perp = [0.975, -0.22];
  for (let k = 0; k < 5; k++) { const e = (k - 2) * 0.17 * F.r / 0.62; DOME.rays.push(trace2D(all, [ctr.x + perp[0] * e - dir[0] * 1.25, ctr.y + perp[1] * e - dir[1] * 1.25], dir)); }
}
domeSetup();
function updateRays(t, curI) {
  [...RAYS.r3, ...RAYS.r4, ...RAYS.r5].forEach((r) => { r.g.visible = false; }); NORMAL.forEach((m) => { m.visible = false; }); SPOTS.forEach((m) => { m.visible = false; });
  if (curI === 2) {
    if (t < EV.pulse4[0] - 0.15) EV.pulse3.forEach((ts, i) => drawRay(RAYS.r3[i], P3[0].pts, P3[0].spd, 1.7, ts, t, true));
    EV.pulse4.forEach((ts, i) => drawRay(RAYS.r4[i], P4[0].pts, P4[0].spd, 1.7, ts, t, true));
    const nt = clamp((t - (EV.pulse4[0] - 0.3)) / 0.6); NORMAL.forEach((m, i) => { const E = P4[0].E; m.visible = nt > 0; if (nt > 0) { m.position.set(E.x + (i - 4.5) * 0.11, E.y + 0.01, E.z); m.quaternion.setFromUnitVectors(UP, new THREE.Vector3(1, 0, 0)); m.scale.set(0.009, 0.06 * nt, 0.009); } });
  }
  if (curI === 3 && DOME) DOME.rays.forEach((r, k) => { const ts = EV.rays5 + k * 0.1, tot = drawRay(RAYS.r5[k], r.pts, r.spd, 2.1, ts, t), end = r.pts[r.pts.length - 1], sp = SPOTS[k];
    if (tot != null && t - ts > tot - 0.05) { sp.visible = true; sp.position.set(end.x, 0.012, 0); sp.material.opacity = 0.9 * clamp((t - ts - tot) / 0.3 + 0.2); const sc = 1 + 0.25 * Math.sin(t * 9 + k); sp.scale.set(sc, sc, sc); } });
}

// ---------------------------------------------------------------- cameras
const CAMS = {
  wide:    { az: 26, el: 26, d: 10, fov: 28, tg: [0, 0.35, 0] },
  face:    { az: -4, el: 20, d: 9.4, fov: 28, tg: [0, 0.5, 0.1] },
  sideLow: { az: -38, el: 13, d: 10.5, fov: 28, tg: [0, 0.45, 0] },
  macro:   { az: 48, el: 21, d: 6.4, fov: 28, tg: [0, 0.55, 0] },
  dish:    { az: 12, el: 27, d: 9.6, fov: 28, tg: [-0.35, 0.35, 0.6] },
  macro2:  { az: 56, el: 13, d: 6.6, fov: 28, tg: [0, 0.5, 0] },
  top:     { az: 0, el: 82, d: 9.5, fov: 28, tg: [0, 0, 0.1], up: [1, 0, 0] },
  top2:    { az: 0, el: 86, d: 11, fov: 28, tg: [0, 0, 0], up: [1, 0, 0] },
  top3:    { az: 0, el: 84, d: 8.2, fov: 28, tg: [-0.15, 0, 0.1], up: [1, 0, 0] },
  section: { az: 0, el: 17, d: 8.4, fov: 28, tg: [0.9, 0.55, 0] },
  slabSide:{ az: 55, el: 30, d: 7.6, fov: 28, tg: [0, 0.45, 0] },
  domeTop: { az: 20, el: 52, d: 8.2, fov: 28, tg: [0.75, 0.1, 0] },
  low:     { az: 55, el: 30, d: 8.4, fov: 28, tg: [0, 0.4, 0] },
  domeTop2:{ az: -15, el: 54, d: 9.8, fov: 28, tg: [0, 0.1, 0] },
  wide2:   { az: -22, el: 44, d: 10.5, fov: 28, tg: [0, 0.2, 0] },
  macro3:  { az: 52, el: 16, d: 6.6, fov: 28, tg: [-0.1, 0.55, 0] },
  wide3:   { az: 14, el: 40, d: 12.5, fov: 28, tg: [0.4, 0.2, 0.1] },
};
const camera = new THREE.PerspectiveCamera(26, FW / FH, 0.1, 80);
function setCam(name, k) {
  const c = CAMS[name], az = c.az * Math.PI / 180, el = c.el * Math.PI / 180, d = c.d * 1.0 * (1 - 0.03 * k);
  camera.fov = c.fov; camera.updateProjectionMatrix();
  camera.position.set(c.tg[0] + d * Math.sin(az) * Math.cos(el), c.tg[1] + d * Math.sin(el), c.tg[2] + d * Math.cos(az) * Math.cos(el));
  // put the subject in the upper two thirds: aim a little below it so the caption band sits on wood
  if (c.up) camera.up.set(c.up[0], c.up[1], c.up[2]); else camera.up.set(0, 1, 0);
  camera.lookAt(c.tg[0], c.tg[1], c.tg[2]);
  camera.translateY(-0.11 * d * Math.tan(c.fov * Math.PI / 360) * 2 * 0.0);
  camera.setViewOffset(FW, FH, 0, FH * 0.09, FW, FH);
}

// ---------------------------------------------------------------- frame
const DEBUGL = [];
function render(t) {
  t = clamp(t, 0, T + 0.5);
  const cur = CYC.find((c) => t >= c.t0 && t < c.t1) || CYC[CYC.length - 1];
  CYC.forEach((c, ci) => FRUIT[ci].forEach((p) => { p.g.visible = c === cur; }));
  const pcs = [], tints = causticMat.uniforms.uTint.value;
  FRUIT[cur.i].forEach((p, pi) => {
    const o = poseOf(cur.i, pi, t); p.g.position.set(o.x, o.y, o.z); p.g.rotation.set(0, o.ry, o.rz, "YZX");
    if (p.capA) p.capA.visible = t > cur.planes[pi - 1].tb - 0.04;
    if (p.capB) p.capB.visible = t > cur.planes[pi].tb - 0.04;
    p.pose = o;
  });
  // caustic lens footprints
  const ps = causticMat.uniforms.uPs.value, pc = causticMat.uniforms.uPc.value, po = causticMat.uniforms.uOff.value;
  for (let k = 0; k < 4; k++) ps[k] = 0;
  FRUIT[cur.i].forEach((p, pi) => { if (pi > 3) return; const o = p.pose, F = cur.F, len = (p.xb - p.xa), dome = cur.plan === "dome" && o.rz !== 0;
    const rx = dome ? F.r * 0.95 : Math.max(0.28, len * 0.5 + 0.12) * Math.abs(Math.cos(o.ry)) + F.r * 0.7 * Math.abs(Math.sin(o.ry)), rz = dome ? F.r * 0.95 : F.r * 0.9 * Math.abs(Math.cos(o.ry)) + len * 0.45 * Math.abs(Math.sin(o.ry));
    pc[pi].set(o.x, o.z, rx * 1.25, rz * 1.25); ps[pi] = 1.0; po[pi] = dome ? 0.55 : 0.55 * (F.r + 0.2); });
  tints.set(cur.F.tint); causticMat.uniforms.uTime.value = t;
  updateShards(t, cur.i); updateSparks(t, cur.i); updateSand(t, cur.i); updateRays(t, cur.i);
  const fl = clamp((t - EV.flare) / 0.5) * (1 - clamp((t - EV.flare - 0.7) / 1.4)) * (cur.i === 4 ? 1 : 0); causticMat.uniforms.uGain.value = 0.72 + 0.9 * fl + (cur.i === 5 ? 0.1 : 0);
  const chip = document.getElementById("chip"); let ct = "", co = 0;
  if (EV.hasSand && t >= EV.chipSand + 0.1 && t < EV.chipSandEnd + 0.4) { ct = "silica melts at 1,700 \u00B0C"; co = sm(EV.chipSand + 0.1, EV.chipSand + 0.4, t) * (1 - sm(EV.chipSandEnd, EV.chipSandEnd + 0.4, t)); }
  else if (EV.hasSpeed && t >= EV.chipSpeed + 0.05 && t < EV.chipSpeedEnd + 0.4) { ct = "light: 2/3 speed in glass"; co = sm(EV.chipSpeed + 0.05, EV.chipSpeed + 0.35, t) * (1 - sm(EV.chipSpeedEnd, EV.chipSpeedEnd + 0.4, t)); }
  if (chip.textContent !== ct) chip.textContent = ct; chip.style.fontSize = "62px"; chip.style.opacity = co.toFixed(3); chip.style.transform = "translateX(-50%) translateY(" + ((1 - co) * 14).toFixed(1) + "px)";
  bladeTex.offset.x = (t * 0.22) % 1; const kp = knifePose(t); knife.visible = !!kp; if (kp) knife.position.set(kp.x, kp.y, kp.z);
  const sh = SC.shotAt(t), shIdx = SC.shots.indexOf(sh), tNext = SC.shots[shIdx + 1] ? SC.shots[shIdx + 1].t : T;
  setCam(sh.cam, clamp((t - sh.t) / Math.max(1, tNext - sh.t)));
  renderer.render(scene, camera);
}
const safe = (t) => { try { render(t); } catch (e) { document.body.insertAdjacentHTML("beforeend", "<pre style='position:absolute;left:0;top:0;color:#f66;font:14px monospace;background:#000;z-index:9'>" + (e && e.stack || e) + "</pre>"); throw e; } };
vfrey.onFrame(safe); safe(0);
