// Sand Strata: a block of layered kinetic sand, a steel knife, one slice per spoken line. Every frame is a pure function of t.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import SCHED from "./schedule.js";
import CFG from "./cfg.json";

const FW = vfrey.frame.width, FH = vfrey.frame.height, T = vfrey.timing.durationSec, DRAFT = vfrey.draft === true;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(hash2(xi, yi, s), hash2(xi + 1, yi, s), ux), lerp(hash2(xi, yi + 1, s), hash2(xi + 1, yi + 1, s), ux), uy); }

const SC = SCHED.build(vfrey.timing, CFG);
const { H, t: TH, W } = SCHED.G;
const NS = SC.cuts.length;            // slices; slab NS is the remainder
const LREST = 2.3;

// ---------------------------------------------------------------- strata
const BANDS = [["#E8D5A8", 0.9], ["#D39A3E", 0.8], ["#B4522E", 1.1], ["#8E3B2E", 0.9], ["#DDB67E", 0.8], ["#2F8079", 1.0], ["#6A3F57", 0.9], ["#C8703A", 0.9], ["#43304A", 1.2]];
const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const COL = BANDS.map((b) => hex(b[0]));
const sumW = BANDS.reduce((a, b) => a + b[1], 0);
const BND = []; { let c = 0; for (let i = 0; i < BANDS.length - 1; i++) { c += BANDS[i][1]; BND.push(H * (1 - c / sumW)); } }
const wave = (i, x, z) => 0.04 * Math.sin(1.3 * x + 0.7 * z + i * 1.7) + 0.026 * Math.sin(3.1 * x - 1.1 * z + i * 2.3);
function strata(x, y, z, out) {
  // returns rgb of the layer at (x,y,z), 0.014 wide soft edge
  let i = 0;
  for (; i < BND.length; i++) if (y > BND[i] + wave(i, x, z)) break;
  const e = BND[i] != null ? BND[i] + wave(i, x, z) : -9, d = y - e;      // distance above the boundary below this layer
  const above = i > 0 ? BND[i - 1] + wave(i - 1, x, z) : 9, d2 = above - y;
  let c = COL[i], r = c[0], g = c[1], b = c[2], edge = 0;
  if (d < 0.014 && i < BND.length) { const o = COL[i + 1], k = d / 0.014; r = lerp(o[0], r, clamp(0.5 + k)); g = lerp(o[1], g, clamp(0.5 + k)); b = lerp(o[2], b, clamp(0.5 + k)); }
  if (d2 < 0.014 && i > 0) { const o = COL[i - 1], k = d2 / 0.014; r = lerp(o[0], r, clamp(0.5 + k)); g = lerp(o[1], g, clamp(0.5 + k)); b = lerp(o[2], b, clamp(0.5 + k)); }
  edge = Math.max(0, 1 - Math.abs(d) / 0.02) * (i < BND.length ? 1 : 0) + Math.max(0, 1 - Math.abs(d2) / 0.02) * (i > 0 ? 1 : 0);
  const sh = 1 - 0.09 * Math.min(1, edge);                                  // a hair darker right on the boundary: crisp stripes
  out[0] = r * sh; out[1] = g * sh; out[2] = b * sh;
}
// paint a face: map(u,v) -> world x,y,z. grain is crumb scale (2 to 3 px) so the encoder keeps it
function paintFace(w, h, map, seed, top) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const ctx = cv.getContext("2d"), img = ctx.createImageData(w, h), px = img.data, rgb = [0, 0, 0], p = [0, 0, 0];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    map((i + 0.5) / w, 1 - (j + 0.5) / h, p); strata(p[0], p[1], p[2], rgb);
    const n1 = hash2(i >> 1, j >> 1, seed) - 0.5, n2 = hash2(i, j, seed + 7) - 0.5, blot = vnoise(i / 5, j / 5, seed + 3) - 0.5;
    let k = 1 + 0.2 * n1 + 0.12 * n2 + 0.1 * blot;
    if (top) { k *= 0.9 + 0.2 * (vnoise(i / 40, j / 40, seed + 21) - 0.5); rgb[0] *= 0.62; rgb[1] *= 0.44; rgb[2] *= 0.32; }   // weathered, warm brown top surface so the cream band reads as the cut face only
    const sr = hash2(i, j, seed + 11), spark = sr > 0.972 ? 38 + 70 * hash2(i, j, seed + 12) : (sr < 0.02 ? -30 : 0);
    const o = (j * w + i) * 4; px[o] = clamp(rgb[0] * k + spark, 0, 255); px[o + 1] = clamp(rgb[1] * k + spark, 0, 255); px[o + 2] = clamp(rgb[2] * k + spark, 0, 255); px[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex;
}
// shared grain bump (tiled)
const grainBump = (() => { const n = 256, cv = document.createElement("canvas"); cv.width = cv.height = n; const ctx = cv.getContext("2d"), img = ctx.createImageData(n, n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 128 + 70 * (hash2(i, j, 5) - 0.5) + 60 * (vnoise(i / 3, j / 3, 9) - 0.5) + 40 * (vnoise(i / 9, j / 9, 4) - 0.5); const o = (j * n + i) * 4; img.data[o] = img.data[o + 1] = img.data[o + 2] = clamp(v, 0, 255); img.data[o + 3] = 255; }
  ctx.putImageData(img, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 2); return t; })();

// ---------------------------------------------------------------- renderer, light, env
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#262A36");
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3;
scene.add(new THREE.HemisphereLight("#C9D2E8", "#3A3330", 0.32));
const sun = new THREE.DirectionalLight("#FFE0B8", 3.9); sun.position.set(-7, 8.5, 4.5); sun.castShadow = true;
sun.shadow.mapSize.set(DRAFT ? 1024 : 2048, DRAFT ? 1024 : 2048); const sc = sun.shadow.camera; sc.left = -7; sc.right = 7; sc.top = 7; sc.bottom = -7; sc.near = 1; sc.far = 30; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 3.5;
sun.target.position.set(0, 0, 0); scene.add(sun, sun.target);

// table and board
const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: "#2B303D", roughness: 0.95 }));
table.rotation.x = -Math.PI / 2; table.position.y = -0.1; table.receiveShadow = true; scene.add(table);
const board = new THREE.Mesh(new RoundedBoxGeometry(5.6, 0.12, 9.6, 4, 0.05), new THREE.MeshStandardMaterial({ color: "#6C655E", roughness: 0.85, bumpMap: grainBump, bumpScale: 0.8 }));
board.position.set(0, -0.04, -0.3); board.receiveShadow = true; board.castShadow = true; scene.add(board);

// bowl of loose sand in the foreground, under the captions
{ const pts = []; for (let i = 0; i <= 12; i++) { const a = i / 12; pts.push(new THREE.Vector2(0.55 + 0.55 * Math.sin(a * Math.PI * 0.5), 0.5 * (1 - Math.cos(a * Math.PI * 0.5)) * 1.0)); }
  const bowl = new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0.01, 0.02), new THREE.Vector2(0.5, 0.02), new THREE.Vector2(0.75, 0.2), new THREE.Vector2(1.05, 0.62), new THREE.Vector2(1.1, 0.66), new THREE.Vector2(1.0, 0.66), new THREE.Vector2(0.72, 0.3), new THREE.Vector2(0.01, 0.2)], 48), new THREE.MeshStandardMaterial({ color: "#A8846A", roughness: 0.5, side: THREE.DoubleSide }));
  bowl.position.set(-1.7, 0, 3.7); bowl.castShadow = true; bowl.receiveShadow = true; scene.add(bowl);
  const heap = new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#B4522E", roughness: 1, bumpMap: grainBump, bumpScale: 1.5 })); heap.scale.set(0.8, 0.34, 0.8); heap.position.set(-1.7, 0.42, 3.7); heap.castShadow = true; scene.add(heap);
  const heap2 = new THREE.Mesh(new THREE.SphereGeometry(0.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2F8079", roughness: 1, bumpMap: grainBump, bumpScale: 1.5 })); heap2.scale.set(0.7, 0.4, 0.7); heap2.position.set(1.9, 0.0, 3.9); heap2.castShadow = true; scene.add(heap2); }

// ---------------------------------------------------------------- slabs
const slabs = [];
function makeSlab(z0, z1, idx) {      // z0 front (larger z) ... z1 back
  const len = z0 - z1, seg = Math.max(2, Math.round(len / 0.11));
  const geo = new THREE.BoxGeometry(W, H, len, 26, 17, seg);
  geo.translate(0, H / 2, -len / 2);   // front face at z=0, back at -len, y 0..H
  const zf = z0, faceZ = (zl) => (u, v, p) => { p[0] = (u - 0.5) * W; p[1] = v * H; p[2] = zl; };
  const side = (sx) => (u, v, p) => { p[0] = sx * W / 2; p[1] = v * H; p[2] = z0 - (sx > 0 ? 1 - u : u) * len; };
  const mats = [
    new THREE.MeshStandardMaterial({ map: paintFace(Math.max(16, Math.round(len * 240)), 480, side(1), idx * 13 + 1), roughness: 1, bumpMap: grainBump, bumpScale: 2.2 }),   // +x
    new THREE.MeshStandardMaterial({ map: paintFace(Math.max(16, Math.round(len * 240)), 480, side(-1), idx * 13 + 2), roughness: 1, bumpMap: grainBump, bumpScale: 2.2 }), // -x
    new THREE.MeshStandardMaterial({ map: paintFace(768, Math.max(16, Math.round(len * 220)), (u, v, p) => { p[0] = (u - 0.5) * W; p[1] = H; p[2] = z0 - (1 - v) * len; }, idx * 13 + 3, true), roughness: 1, bumpMap: grainBump, bumpScale: 2.2 }), // +y
    new THREE.MeshStandardMaterial({ color: "#8a6a4a", roughness: 1 }),                                                                                                 // -y
    new THREE.MeshStandardMaterial({ map: paintFace(1024, 640, faceZ(z0), idx * 13 + 4), roughness: 1, bumpMap: grainBump, bumpScale: 2.6 }),                             // +z front
    new THREE.MeshStandardMaterial({ map: paintFace(768, 480, faceZ(z1), idx * 13 + 5), roughness: 1, bumpMap: grainBump, bumpScale: 2.6 }),                             // -z back
  ];
  const mesh = new THREE.Mesh(geo, mats); mesh.castShadow = true; mesh.receiveShadow = true;
  const g = new THREE.Group(); g.add(mesh); g.position.set(0, 0, z0); scene.add(g);
  const base = Float32Array.from(geo.attributes.position.array);
  const slab = { idx, g, mesh, geo, base, len, z0, dirty: true, lastKey: "" };
  slabs.push(slab); return slab;
}
for (let k = 0; k < NS; k++) makeSlab(-k * TH, -(k + 1) * TH, k);
makeSlab(-NS * TH, -NS * TH - LREST, NS);

function disp(x, y, z, k, s, jolt, p) {
  // surface roughness (cut faces crumb a little), edge chipping, impact wobble and the slow slump, in slab-local coords; position-only so shared vertices move together
  const len = p.len;
  const edge = Math.min(Math.abs(Math.abs(x) - W / 2), Math.min(y, Math.abs(H - y)), Math.min(Math.abs(z), Math.abs(-len - z)));
  const chip = Math.max(0, 1 - edge / 0.1);
  const n = vnoise(x * 9 + 3, y * 9 + z * 7, 17) - 0.5, n2 = vnoise(x * 23, y * 23 + z * 19, 29) - 0.5;
  let dx = 0, dy = 0, dz = 0;
  dz += (n * 0.016 + n2 * 0.01) * (Math.abs(z) < 0.02 || Math.abs(z + len) < 0.02 ? 1 : 0.3);
  dx -= Math.sign(x) * chip * (0.02 + 0.03 * (n + 0.5));  dy -= (y > H * 0.5 ? 1 : 0) * chip * (0.02 + 0.03 * (n2 + 0.5));
  if (jolt > 0) { const f = Math.pow(y / H, 2); dy -= jolt * f * 0.1; dz += jolt * f * (n2) * 0.25; dx += jolt * f * (n) * 0.2; }
  if (s > 0) { const hump = (vnoise(x * 2.2, y * 2.2, 41) - 0.5); dx += x * 0.07 * s; dy += y * 0.14 * s; dz += -0.55 * s * z + hump * 0.09 * s * (y / H);
    dx += (vnoise(x * 5, y * 5, 7) - 0.5) * 0.05 * s; }
  return [x + dx, y + dy, z + dz];
}
function updateSlab(slab, jolt, s) {
  const key = jolt.toFixed(3) + "/" + s.toFixed(3); if (key === slab.lastKey) return; slab.lastKey = key;
  const pos = slab.geo.attributes.position.array, b = slab.base;
  for (let i = 0; i < pos.length; i += 3) { const r = disp(b[i], b[i + 1], b[i + 2], slab.idx, s, jolt, slab); pos[i] = r[0]; pos[i + 1] = r[1]; pos[i + 2] = r[2]; }
  slab.geo.attributes.position.needsUpdate = true; slab.geo.computeVertexNormals(); slab.geo.computeBoundingSphere();
}

// ---------------------------------------------------------------- stamps (pressed into the standing face)
const stampObjs = [];
function paintStamp(s) {
  const w = 1024, h = Math.round(w * H / W * 1.0), cv = document.createElement("canvas"); cv.width = w; cv.height = h; const ctx = cv.getContext("2d");
  const lay = (dx, dy, style, fn) => { const c2 = document.createElement("canvas"); c2.width = w; c2.height = h; const x = c2.getContext("2d"); return { c2, x }; };
  const items = s.lines.map((ln) => ({ text: ln[0], size: ln[1] }));
  const FS = 190, stretch = 1.15;
  // text mask
  const mask = document.createElement("canvas"); mask.width = w; mask.height = h; const m = mask.getContext("2d");
  m.fillStyle = "#000"; m.textAlign = "center"; m.textBaseline = "middle";
  const outl = document.createElement("canvas"); outl.width = w; outl.height = h; const ol = outl.getContext("2d");
  const cx = (s.x != null ? s.x : 0.5) * w, cy0 = (1 - s.y) * h, gap = 6;
  let totalH = 0; items.forEach((it) => (totalH += FS * it.size * stretch + gap)); totalH = Math.min(totalH, h * 0.9); let y = cy0 - totalH / 2;
  items.forEach((it) => { let fs = FS * it.size; m.font = '800 ' + fs + 'px "Baloo 2", sans-serif'; const mw = m.measureText(it.text).width; if (mw > w * 0.82) { fs *= w * 0.82 / mw; } const hh = fs * stretch; m.save(); m.translate(cx, y + hh / 2); m.scale(1, stretch); m.font = '800 ' + fs + 'px "Baloo 2", sans-serif'; m.fillText(it.text, 0, 0); m.restore(); ol.save(); ol.translate(cx, y + hh / 2); ol.scale(1, stretch); ol.font = '800 ' + fs + 'px "Baloo 2", sans-serif'; ol.textAlign = 'center'; ol.textBaseline = 'middle'; ol.lineWidth = 15; ol.lineJoin = 'round'; ol.strokeStyle = '#000'; ol.fillStyle = '#000'; ol.strokeText(it.text, 0, 0); ol.fillText(it.text, 0, 0); ol.restore(); y += hh + gap; });
  if (s.ruler) { for (const q of [m, ol]) { const e = q === ol ? 8 : 0; q.fillRect(w * 0.1 - e, h * 0.12 - e, 14 + 2 * e, h * 0.76 + 2 * e); q.fillRect(w * 0.1 - 22 - e, h * 0.12 - e, 58 + 2 * e, 14 + 2 * e); q.fillRect(w * 0.1 - 22 - e, h * 0.88 - 14 - e, 58 + 2 * e, 14 + 2 * e); } }
  const shade = (dx, dy, color, alpha) => { const c2 = document.createElement("canvas"); c2.width = w; c2.height = h; const x = c2.getContext("2d");
    x.drawImage(mask, 0, 0); x.globalCompositeOperation = "destination-out"; x.drawImage(mask, dx, dy);  // the crescent inside the edge that faces away from the light
    x.globalCompositeOperation = "source-in"; x.fillStyle = color; x.globalAlpha = alpha; x.fillRect(0, 0, w, h); return c2; };
  ctx.globalAlpha = 0.92; ctx.drawImage(tint(outl, "#1c0f0c"), 0, 0);       // dark pressed rim, readable on every band
  ctx.globalAlpha = 0.97; ctx.drawImage(tint(mask, "#FFF0D2"), 0, 0); ctx.globalAlpha = 1;   // pale powder letters
  ctx.drawImage(shade(7, 7, "#7a5236", 0.8), 0, 0);       // crescent upper-left (light comes from the upper left)
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; return tex;
}
function tint(mask, color) { const c = document.createElement("canvas"); c.width = mask.width; c.height = mask.height; const x = c.getContext("2d"); x.drawImage(mask, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c; }

// ---------------------------------------------------------------- knife
function bladeGeo() {
  const sh = new THREE.Shape(); sh.moveTo(-0.022, 2.2); sh.lineTo(0.022, 2.2); sh.lineTo(0.022, 0.32); sh.lineTo(0.004, 0.0); sh.lineTo(-0.004, 0.0); sh.lineTo(-0.022, 0.32); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 3.9, bevelEnabled: false }); g.translate(0, 0, -1.95); g.rotateY(Math.PI / 2); return g; }
// studio environment for polished steel: bright horizon band, dark ground, soft columns (PMREM)
const envBlade = (() => { const cv = document.createElement("canvas"); cv.width = 1024; cv.height = 512; const x = cv.getContext("2d"); const gr = x.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, "#8d9096"); gr.addColorStop(0.36, "#eceff3"); gr.addColorStop(0.47, "#ffffff"); gr.addColorStop(0.52, "#757a84"); gr.addColorStop(0.7, "#3e434d"); gr.addColorStop(1, "#2a2e38"); x.fillStyle = gr; x.fillRect(0, 0, 1024, 512);
  for (let q = 0; q < 7; q++) { const cx = 70 + q * 150, dk = q % 2,  g2 = x.createLinearGradient(cx - 26, 0, cx + 26, 0); g2.addColorStop(0, "rgba(128,128,128,0)"); g2.addColorStop(0.5, dk ? "rgba(10,10,14,0.9)" : "rgba(255,255,255,0.95)"); g2.addColorStop(1, "rgba(128,128,128,0)"); x.fillStyle = g2; x.fillRect(cx - 26, 40, 52, 250); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 24), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide }))); return pmrem.fromScene(es, 0.01).texture; })();
const streakTex = (() => { const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128; const x = cv.getContext("2d"); x.clearRect(0, 0, 512, 128);
  const band = (c, w, a, sk) => { const g = x.createLinearGradient(c - w, 0, c + w, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.5, "rgba(255,255,255," + a + ")"); g.addColorStop(1, "rgba(255,255,255,0)"); x.save(); x.setTransform(1, 0, -sk, 1, sk * 64, 0); x.fillStyle = g; x.fillRect(c - w, 0, 2 * w, 128); x.restore(); };
  band(150, 7, 1.0, 0.55); band(184, 3, 0.9, 0.55); band(330, 46, 0.42, 0.55); band(430, 5, 0.85, 0.55);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
const knife = new THREE.Group();
const blade = new THREE.Mesh(bladeGeo(), new THREE.MeshStandardMaterial({ color: "#f4f7fb", metalness: 1, roughness: 0.08, envMap: envBlade, envMapIntensity: 2.4 }));
blade.castShadow = true; knife.add(blade);
const streak = new THREE.Mesh(new THREE.PlaneGeometry(3.9, 1.95), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); streak.position.set(0, 1.07, 0.0235); knife.add(streak);
const handle = new THREE.Mesh(new RoundedBoxGeometry(2.5, 0.34, 0.36, 5, 0.12), new THREE.MeshStandardMaterial({ color: "#1F5C63", roughness: 0.4, metalness: 0 })); handle.position.set(0, 2.36, 0); handle.castShadow = true; knife.add(handle);
const spine = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.07, 0.07), new THREE.MeshStandardMaterial({ color: "#e4e9f0", metalness: 1, roughness: 0.12, envMap: envBlade, envMapIntensity: 2.4 })); spine.position.set(0, 2.2, 0); knife.add(spine);
scene.add(knife);
const ZC = (k) => -(k + 1) * TH;      // cut plane of slice k

// ---------------------------------------------------------------- grains and crumbs (seeded, closed-form paths)
const GR = [], CR = []; const rg = rng(11), GRAV = 14;
const pal = () => COL[Math.floor(rg() * COL.length)];
function burst(t0, n, o, list, big) {
  for (let i = 0; i < n; i++) {
    const c = o.col ? o.col(rg) : pal(), a = rg() * Math.PI * 2, sp = o.sp * (0.35 + rg() * 0.8);
    list.push({ t0: t0 + rg() * (o.spread || 0.05), p: [o.x + (rg() - 0.5) * (o.wx || 0.1), o.y + (rg() - 0.5) * (o.wy || 0.05), o.z + (rg() - 0.5) * (o.wz || 0.05)],
      v: [Math.cos(a) * sp * (o.dx != null ? o.dx : 1) + (o.vx || 0), (o.vy || 0) + rg() * sp * (o.up != null ? o.up : 0.7), Math.sin(a) * sp * (o.dz != null ? o.dz : 1) + (o.vz || 0)],
      r: (big ? 0.035 + rg() * 0.05 : 0.012 + rg() * 0.012) * (o.size || 1), c, rot: [rg() * 6, rg() * 6, rg() * 6], spin: (rg() - 0.5) * 12, gy: o.gy || 0 });
  }
}
SC.cuts.forEach((c, k) => {
  const zc = ZC(k);
  // the knife enters: grains puff out of the slit along the top edge
  burst(c.tEnter, 36, { x: 0, y: H, z: zc, wx: W, sp: 0.9, up: 1.1, dz: 0.5, col: () => COL[0] }, GR);
  burst(c.tEnter + 0.1, 20, { x: 0, y: H, z: zc, wx: W, sp: 0.6, up: 0.9, dz: 0.5, col: () => COL[0] }, GR);
  // the slice leans away: a trickle runs down the new front face of the block
  for (let q = 0; q < 6; q++) burst(c.tRel + 0.05 + q * 0.16, 7, { x: 0, y: H * (0.9 - q * 0.04), z: zc + 0.02, wx: W * 0.95, sp: 0.18, up: 0.1, dz: 0.3, dx: 0.4, vz: 0.15, col: (r) => COL[Math.floor(r() * COL.length)] }, GR);
  // the impact: grains and crumbs thrown from the end that hits the pile
  const ez2 = -k * TH + H * Math.sin(c.tab.rest), ey2 = H * Math.cos(c.tab.rest) + 0.05;
  burst(c.tLand, 70, { x: 0, y: ey2 + 0.1, z: ez2, wx: W, sp: 2.1, up: 1.0, dz: 1.0, vz: 0.8 }, GR);
  burst(c.tLand, 12, { x: 0, y: ey2 + 0.1, z: ez2, wx: W * 0.9, sp: 1.4, up: 0.9, dz: 0.8, vz: 0.6 }, CR, true);
  burst(c.tLand + 0.8, 24, { x: 0, y: ey2 + 0.2, z: ez2 - 0.3, wx: W, sp: 0.7, up: 0.4, dz: 0.7 }, GR);
  // the slump a moment later: crumbs roll off the edges
  burst(c.tLand + 1.9, 10, { x: 0, y: 0.18, z: -k * TH + H * 0.5, wx: W * 1.0, wz: 1.2, sp: 0.5, up: 0.25, dz: 0.6 }, CR, true);
  burst(c.tLand + 1.9, 40, { x: 0, y: 0.18, z: -k * TH + H * 0.5, wx: W * 1.0, wz: 1.2, sp: 0.5, up: 0.25, dz: 0.6 }, GR);
  // grains clinging to the blade fall as it lifts
  burst(c.tLift + 0.1, 24, { x: 0, y: 1.5, z: zc, wx: W * 1.2, wy: 0.6, sp: 0.15, up: 0, dz: 0.2 }, GR);
});
// ambient trickle: grains keep slipping off the fresh face and the loose pile between cuts, so the sand is never still
SC.cuts.forEach((c, k) => {
  const end = (SC.cuts[k + 1] ? SC.cuts[k + 1].t0 + 0.9 : T), zf = ZC(k);
  let n = 0; for (let t = c.tRel + 0.5; t < end; t += 0.13, n++) {
    burst(t, 2 + (n % 3), { x: (rg() - 0.5) * W * 0.8, y: H * (0.55 + rg() * 0.4), z: zf + 0.03, wx: 0.2, wy: 0.05, wz: 0.01, sp: 0.1, up: 0.05, dz: 0.4, dx: 0.3, vz: 0.12, spread: 0.1, col: (r) => COL[Math.floor(r() * COL.length)] }, GR);
    if (n % 2 === 0) burst(t + 0.05, 2, { x: (rg() - 0.5) * W, y: 0.2, z: -k * TH + 0.9 + rg() * 0.8, wx: 0.3, wy: 0.02, wz: 0.3, sp: 0.18, up: 0.2, dz: 0.8, spread: 0.1 }, GR);
  }
});
function pathAt(g, t, ground) {
  const dt = t - g.t0; if (dt < 0) return null; const G0 = GRAV, y0 = g.p[1], vy = g.v[1], r = g.r;
  const disc = vy * vy + 2 * G0 * (y0 - ground - r); const t1 = (vy + Math.sqrt(Math.max(0, disc))) / G0;
  if (dt < t1) return [g.p[0] + g.v[0] * dt, y0 + vy * dt - 0.5 * G0 * dt * dt, g.p[2] + g.v[2] * dt];
  const vi = vy - G0 * t1, e = 0.28, vb = -vi * e, t2 = 2 * vb / G0, hx = 0.45;      // one bounce
  const x1 = g.p[0] + g.v[0] * t1, z1 = g.p[2] + g.v[2] * t1;
  if (dt < t1 + t2) { const d = dt - t1; return [x1 + g.v[0] * hx * d, ground + r + vb * d - 0.5 * G0 * d * d, z1 + g.v[2] * hx * d]; }
  const d = clamp((dt - t1 - t2) / 0.5); const roll = (1 - Math.pow(1 - d, 2)) * 0.16;
  return [x1 + g.v[0] * hx * t2 + g.v[0] * roll * 0.3, ground + r, z1 + g.v[2] * hx * t2 + g.v[2] * roll * 0.3];
}
const iG = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.1 }), GR.length);
const iC = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.7, 0.85), new THREE.MeshStandardMaterial({ roughness: 0.7, bumpMap: grainBump, bumpScale: 1 }), CR.length);
[iG, iC].forEach((m) => { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); });
const col3 = new THREE.Color();
GR.forEach((g, i) => { col3.setRGB(g.c[0] / 255, g.c[1] / 255, g.c[2] / 255, THREE.SRGBColorSpace); iG.setColorAt(i, col3); });
CR.forEach((g, i) => { col3.setRGB(g.c[0] / 255, g.c[1] / 255, g.c[2] / 255, THREE.SRGBColorSpace); iC.setColorAt(i, col3); });
const dummy = new THREE.Object3D();
function groundAt(x, z, t) { return (z > -0.5 && z < 3.2) ? 0.03 * Math.min(5, SC.cuts.filter((c) => c.tLand < t).length) : 0; }
function drawParticles(t) {
  GR.forEach((g, i) => { const gnd = groundAt(g.p[0], g.p[2], t), p = pathAt(g, t, gnd); if (!p) { dummy.scale.setScalar(0); } else { dummy.position.set(p[0], p[1], p[2]); dummy.scale.setScalar(g.r); dummy.rotation.set(g.rot[0], g.rot[1], g.rot[2]); } dummy.updateMatrix(); iG.setMatrixAt(i, dummy.matrix); });
  CR.forEach((g, i) => { const gnd = groundAt(g.p[0], g.p[2], t), p = pathAt(g, t, gnd); if (!p) { dummy.scale.setScalar(0); } else { dummy.position.set(p[0], p[1], p[2]); dummy.scale.set(g.r * 1.2, g.r * 0.9, g.r); const sp = clamp((t - g.t0) / 1.0); dummy.rotation.set(g.rot[0] + g.spin * (1 - sp) * (1 - sp), g.rot[1] + g.spin * 0.5 * (1 - sp) * (1 - sp), g.rot[2]); } dummy.updateMatrix(); iC.setMatrixAt(i, dummy.matrix); });
  iG.instanceMatrix.needsUpdate = true; iC.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------- cameras (cuts, never travels)
const CAMS = {
  WIDE: { az: 12, el: 36, dist: 16.2, fov: 28, tgt: (k) => [0, 0.3, 1.0 - k * TH] },
  MACRO: { az: 55, el: 34, dist: 9.4, fov: 27, tgt: (k) => [0.1, H * 0.78, ZC(k) + 0.25] },
  SIDE: { az: 80, el: 27, dist: 11.5, fov: 28, tgt: (k) => [0, 0.2, -k * TH + 0.9] },
  FACE: { az: 5, el: 20, dist: 12.6, fov: 28, tgt: (k) => [0, 0.95, ZC(k)] },
  FACE2: { az: -22, el: 24, dist: 12.6, fov: 28, tgt: (k) => [0, 0.95, ZC(k)] },
  TOP: { az: 0, el: 75, dist: 15.5, fov: 28, tgt: (k) => [0, 0, -k * TH + 1.3] },
};
// five calm held setups, cut on the beat: macro of the edge entering, side view of the fall, close-up of the cut face with its label, top-down of the fanned slices, wide
const SHOTS = []; { const lastStamp = (k) => Math.max(-1, ...SC.stamps.filter((q) => q.line === k).map((q) => q.t));
  // each cycle: macro of the edge entering, side view of the fall, (top-down of the fan on some cycles), close-up of the face with its label held until the label has been read
  const macroAt = (k) => { const c = SC.cuts[k]; return k === 0 ? -10 : Math.min(Math.max(c.t0, k > 0 ? lastStamp(k - 1) + 1.0 : 0), c.tBottom - 0.7); };
  const TOPK = [2, 3, 5, 6];
  SC.cuts.forEach((c, k) => {
    if (k === 0) SHOTS.push({ t0: -10, cam: "WIDE", k }); else { SHOTS.push({ t0: macroAt(k), cam: "MACRO", k }); SHOTS.push({ t0: c.tBottom - 0.05, cam: "SIDE", k }); }
    let fs = c.tLand + 0.4; if (TOPK.includes(k)) { SHOTS.push({ t0: c.tLand + 0.05, cam: "TOP", k }); fs = c.tLand + 0.9; }
    SHOTS.push({ t0: fs, cam: "FACE", k });
    const gap = (SC.cuts[k + 1] ? macroAt(k + 1) : T) - fs; if (gap > 1.7) SHOTS.push({ t0: fs + Math.max(0.9, gap / 2), cam: "FACE2", k }); });
  SHOTS.sort((a, b) => a.t0 - b.t0); }
const shotAt = (t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };
const camera = new THREE.PerspectiveCamera(31, FW / FH, 0.1, 100);
function placeCamera(t) {
  const s = shotAt(t), c = CAMS[s.cam], tg = c.tgt(s.k), u = clamp((t - s.t0) / 4.5), creep = 1 - 0.012 * u, last = s === SHOTS[SHOTS.length - 1] ? sm(0, 1, (t - s.t0) / Math.max(1, T - s.t0)) * 0.03 : 0;
  const az = c.az * Math.PI / 180, el = c.el * Math.PI / 180, d = c.dist * creep * (1 + last);
  camera.position.set(tg[0] + d * Math.sin(az) * Math.cos(el), tg[1] + d * Math.sin(el), tg[2] + d * Math.cos(az) * Math.cos(el));
  camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(tg[0], tg[1], tg[2]);
}

// ---------------------------------------------------------------- the frame
const LAND = SC.cuts.map((c) => c.tLand);
function frame(t) {
  // slices
  for (let k = 0; k < NS; k++) {
    const c = SC.cuts[k], sl = slabs[k]; let th;
    const tau = t - c.tRel;
    if (t < c.tBottom) th = 0;
    else if (t < c.tRel) th = SC.G.fallRel * sm(0, 1, (t - c.tBottom) / c.push);           // pushed by the knife
    else th = SCHED.thetaAt(c.tab, tau);
    sl.g.rotation.x = th; sl.g.position.set(0, 0, -k * TH);
    const since = t - c.tLand;
    const jolt = since > 0 ? Math.exp(-since * 7) * Math.sin(since * 30) * 0.9 : 0;
    const slump = sm(c.tLand + 1.0, c.tLand + 3.8, t);
    updateSlab(sl, jolt, slump);
  }
  updateSlab(slabs[NS], 0, 0);
  // knife: descends linearly at a steady 2.6 units a second, pushes the slice over, rises, leans back above the block, swings up for the next cut
  let cyc = 0; for (let k = 0; k < NS; k++) if (t >= SC.cuts[k].t0) cyc = k;
  const c = SC.cuts[cyc], START = SC.G.START, nx = SC.cuts[cyc + 1], IDLE = 0; let yb, tilt = 0, zk = ZC(cyc);
  if (t < c.tLift) { yb = lerp(START, 0, clamp((t - c.t0) / c.D)); tilt = SC.G.fallRel * sm(0, 1, (t - c.tBottom) / c.push); }
  else { const u = clamp((t - c.tLift) / (c.tLiftEnd - c.tLift)); yb = START * (u * u * (3 - 2 * u)); tilt = SC.G.fallRel * (1 - sm(0, 0.5, (t - c.tLift) / 0.5)); if (u >= 1 || t > c.tLiftEnd - 0.3) tilt = lerp(tilt, IDLE, sm(c.tLiftEnd - 0.3, c.tLiftEnd + 0.5, t)); }
  if (nx && t > c.tLiftEnd) { zk = lerp(ZC(cyc), ZC(cyc + 1), sm(c.tLiftEnd, nx.t0 - 0.4, t)); tilt = IDLE * (1 - sm(nx.t0 - 0.55, nx.t0, t)); }
  knife.position.set(0, yb, zk); knife.rotation.x = tilt; streakTex.offset.x = (yb * 0.21 + t * 0.045) % 1;
  // stamps
  const shotNow = shotAt(t), hideStamps = shotNow.cam === "MACRO" || shotNow.cam === "SIDE" || shotNow.cam === "TOP";
  stampObjs.forEach((so) => { const a = clamp((t - so.show) / 0.22), p = out3(a); so.mesh.visible = a > 0 && !hideStamps; so.mat.opacity = p; const sc = 1.05 - 0.05 * p; so.mesh.scale.set(sc, sc, 1); });
  drawParticles(t); placeCamera(t);
  renderer.render(scene, camera);
}

// ---------------------------------------------------------------- fonts, then stamps, then ready
const ready = (async () => {
  try { await document.fonts.load('800 80px "Baloo 2"'); await document.fonts.ready; } catch (e) {}
  SC.stamps.forEach((s) => {
    const tex = paintStamp(s), mat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: 1, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.998, H * 0.998), mat); mesh.position.set(0, H / 2, 0.006); mesh.receiveShadow = true; mesh.visible = false; slabs[s.slab].g.add(mesh);
    const fsh = SHOTS.find((x) => x.k === s.line && (x.cam === "FACE" || (x.cam === "WIDE" && s.line === 0)));
    stampObjs.push({ mesh, mat, t: s.t, line: s.line, show: s.line === 0 ? s.t : Math.max(s.t, fsh ? fsh.t0 : s.t) });
  });
})();
(window.__vf = window.__vf || {}).buildReady = Object.assign(window.__vf.buildReady || {}, { sand: ready });
function safe(t) { try { frame(t); } catch (e) { const d = document.getElementById("err") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "err" })); d.style.cssText = "position:absolute;left:10px;top:10px;background:#a00;color:#fff;font:20px monospace;padding:8px;z-index:9"; d.textContent = "3D scene error: " + e.message; console.error(e); } }
vfrey.onFrame(safe); ready.then(() => safe(0));
