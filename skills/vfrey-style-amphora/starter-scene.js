// Black-figure amphora museum film: a lathe-turned vase on a plinth under one spotlight, the story painted on a canvas texture that is redrawn from t alone.
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { makeBase, paintAll, TW, TH, Y0, Y1 } from "./paint.js";
import { CFG } from "./cfg.js";

const V3 = THREE.Vector3, v3 = (x, y, z) => new V3(x, y, z);
const W = vfrey.frame.width, H = vfrey.frame.height, T = vfrey.timing.durationSec, WORDS = vfrey.timing.words;
const DRAFT = vfrey.draft === true;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const sineIO = (s) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(s));
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- cues: the start of the first spoken word of every line, found by text, in order ----------
const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
const ST = []; { let idx = 0; for (const line of vfrey.script.lines) { const toks = line.trim().split(/\s+/), first = norm(toks[0]); let i = Math.min(idx, WORDS.length - 1); if (norm(WORDS[i].text) !== first) { let j = Math.max(0, idx - 2); while (j < WORDS.length && norm(WORDS[j].text) !== first) j++; if (j < WORDS.length) i = j; } ST.push(WORDS[i].start); idx = i + toks.length; } }
const NL = ST.length;
const lineEnd = (k) => (k + 1 < NL ? ST[k + 1] : T);
window.__ST = ST;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0x080604, 1);
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0x060403, 0.11);
const camera = new THREE.PerspectiveCamera(CFG.fov, W / H, 0.05, 60);

// ---------- environment for the glaze: a dark room with two soft boxes (so black glaze shows a moving streak) ----------
{
  const es = new THREE.Scene(), room = new THREE.Mesh(new THREE.BoxGeometry(20, 12, 20), new THREE.MeshBasicMaterial({ color: 0x050403, side: THREE.BackSide })); es.add(room);
  const panel = (w, h, col, k, p, look) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.copy(p); m.lookAt(look); es.add(m); };
  panel(1.4, 7, 0xffe2b0, 4.5, v3(5, 2, 4), v3(0, 0.4, 0)); panel(1.0, 6, 0xaab8d8, 2.2, v3(-5, 2, 3), v3(0, 0.4, 0)); panel(6, 6, 0xffd9a0, 2, v3(0, 7, 1), v3(0, 0.4, 0)); panel(8, 0.8, 0x6a5038, 1.2, v3(0, -1, 5), v3(0, 0.4, 0));
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.55; pm.dispose();
}

// ---------- the vase: one profile, lathed by hand so v is height ----------
const PROFILE = [[0.1, 0.0], [0.122, 0.006], [0.13, 0.026], [0.108, 0.046], [0.112, 0.085], [0.2, 0.14], [0.285, 0.2], [0.325, 0.28], [0.34, 0.38], [0.322, 0.5], [0.27, 0.6], [0.19, 0.69], [0.118, 0.74], [0.092, 0.78], [0.092, 0.86], [0.106, 0.935], [0.146, 0.975], [0.16, 1.0], [0.152, 1.012]];
function lathe() {
  const curve = new THREE.SplineCurve(PROFILE.map((p) => new THREE.Vector2(p[0], p[1]))), NP = DRAFT ? 120 : 260, SEG = DRAFT ? 96 : 220, pts = curve.getSpacedPoints(NP);
  const pos = [], nor = [], uv = [], idx = [];
  for (let i = 0; i <= NP; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(NP, i + 1)], dr = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dr, dy) || 1, nr = dy / d, ny = -dr / d, p = pts[i];
    for (let j = 0; j <= SEG; j++) { const ph = (j / SEG) * Math.PI * 2, s = Math.sin(ph), c = Math.cos(ph); pos.push(p.x * s, p.y, p.x * c); nor.push(nr * s, ny, nr * c); uv.push(j / SEG, clamp((p.y - Y0) / (Y1 - Y0))); }
  }
  const g = new THREE.BufferGeometry(), groups = [[], [], []];
  for (let i = 0; i < NP; i++) { const ym = (pts[i].y + pts[i + 1].y) / 2, gi = ym < Y0 ? 0 : ym <= Y1 ? 1 : 2; for (let j = 0; j < SEG; j++) { const a = i * (SEG + 1) + j, b = a + SEG + 1; groups[gi].push(a, a + 1, b, b, a + 1, b + 1); } }
  let start = 0; for (let gi = 0; gi < 3; gi++) { for (const q of groups[gi]) idx.push(q); g.addGroup(start, groups[gi].length, gi); start += groups[gi].length; }
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}
const paintCv = document.createElement("canvas"); paintCv.width = TW; paintCv.height = TH; const paintCtx = paintCv.getContext("2d");
const baseCv = makeBase();
const tex = new THREE.CanvasTexture(paintCv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.wrapS = THREE.RepeatWrapping; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
function glazeFix(m, lo, hi) {   // black glaze is glossy, bare clay is satin: roughness follows the painted brightness
  m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace("#include <roughnessmap_fragment>", `float luma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)); float roughnessFactor = mix(${lo.toFixed(2)}, ${hi.toFixed(2)}, smoothstep(0.03, 0.22, luma));`); };
}
const paintMat = new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.6, metalness: 0, clearcoat: 0.0, envMapIntensity: 1.0 }); glazeFix(paintMat, 0.46, 0.72);
const glaze = new THREE.MeshPhysicalMaterial({ color: 0x120c08, roughness: 0.2, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.15, envMapIntensity: 1.0 });
const vase = new THREE.Group(); scene.add(vase);
const vaseMesh = new THREE.Mesh(lathe(), [glaze, paintMat, glaze]); vaseMesh.castShadow = true; vaseMesh.receiveShadow = true; vase.add(vaseMesh);
{ // handles: strap tubes from the neck to the shoulder
  const mk = (sx) => { const c = new THREE.CatmullRomCurve3([v3(sx * 0.088, 0.9, 0), v3(sx * 0.15, 0.905, 0), v3(sx * 0.205, 0.84, 0), v3(sx * 0.222, 0.75, 0), v3(sx * 0.226, 0.665, 0)]); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 40, 0.021, 12, false), glaze); m.scale.z = 1.5; m.castShadow = true; vase.add(m); };
  mk(1); mk(-1);
  const inner = new THREE.Mesh(new THREE.CircleGeometry(0.15, 40), new THREE.MeshBasicMaterial({ color: 0x050302 })); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.975; vase.add(inner);
}
// ---------- plinth, floor, the gallery ----------
function stoneTex() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 512; const c = cv.getContext("2d"), r = rng(5);
  c.fillStyle = "#8d8472"; c.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1400; i++) { c.fillStyle = r() < 0.5 ? "rgba(255,245,225,0.06)" : "rgba(40,30,20,0.07)"; const s = 4 + r() * 26; c.fillRect(r() * 512, r() * 512, s, s * (0.3 + r())); }
  c.strokeStyle = "rgba(70,60,50,0.28)"; c.lineWidth = 1.2; for (let i = 0; i < 14; i++) { c.beginPath(); let x = r() * 512, y = 0; c.moveTo(x, y); for (let k = 0; k < 10; k++) { x += (r() - 0.5) * 60; y += 52; c.lineTo(x, y); } c.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
const stone = new THREE.MeshStandardMaterial({ map: stoneTex(), roughness: 0.78, metalness: 0, color: 0x8f8573 });
const FLOOR_Y = -1.3;
function slab(w, h, d, y, mat = stone) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.y = y; m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; }
slab(0.86, 0.06, 0.86, -0.03); slab(0.78, 0.07, 0.78, -0.095); slab(0.66, 1.0, 0.66, -0.63); slab(0.76, 0.08, 0.76, -1.16); slab(0.92, 0.07, 0.92, -1.265);
{ const pm = new THREE.MeshStandardMaterial({ color: 0x4a4236, roughness: 0.6 }); const pn = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.7, 0.03), pm); pn.position.set(0, -0.66, 0.335); pn.receiveShadow = true; scene.add(pn); const fr = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.76, 0.02), stone); fr.position.set(0, -0.66, 0.332); scene.add(fr); }
const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x2a221a, roughness: 0.38, metalness: 0.12, map: stone.map })); floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR_Y; floor.receiveShadow = true; scene.add(floor); floor.material.map.repeat.set(10, 10);
// back wall, columns and two lit vitrines (kept dim: the gallery is a place, the vase is the light)
const wallMat = new THREE.MeshStandardMaterial({ color: 0x15100a, roughness: 0.95 });
const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 10), wallMat); wall.position.set(0, 3, -6.5); scene.add(wall);
const colTex = (() => { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 8; const c = cv.getContext("2d"); for (let i = 0; i < 256; i++) { const v = 0.55 + 0.45 * Math.cos((i / 256) * Math.PI * 2 * 12); c.fillStyle = `rgb(${v * 150 | 0},${v * 138 | 0},${v * 118 | 0})`; c.fillRect(i, 0, 1, 8); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; })();
const colMat = new THREE.MeshStandardMaterial({ map: colTex, roughness: 0.8 });
for (const [x, z] of [[-2.1, -2.3], [2.3, -2.8], [-4.2, -4.4], [4.5, -4.9]]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 8, 24), colMat); col.position.set(x, 2.7, z); scene.add(col); const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.7), colMat); cap.position.set(x, 6.7, z); scene.add(cap); }
function vitrine(x, z, ry, kind) {
  const g = new THREE.Group(); g.position.set(x, FLOOR_Y, z); g.rotation.y = ry;
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.9, 0.7), new THREE.MeshStandardMaterial({ color: 0x1c1610, roughness: 0.7 })); base.position.y = 0.45; g.add(base);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.0, 0.7), new THREE.MeshBasicMaterial({ color: 0xffc98a, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })); glass.position.y = 1.4; g.add(glass);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.95), new THREE.MeshBasicMaterial({ color: 0x6b4a22, fog: true })); glow.position.set(0, 1.4, -0.34); g.add(glow);
  const pr = kind === 0 ? [[0.0, 0], [0.12, 0.01], [0.17, 0.12], [0.2, 0.3], [0.13, 0.5], [0.06, 0.62], [0.1, 0.72]] : [[0.0, 0], [0.1, 0.02], [0.16, 0.14], [0.1, 0.34], [0.06, 0.5], [0.1, 0.56]];
  const v = new THREE.Mesh(new THREE.LatheGeometry(pr.map((p) => new V3(p[0], p[1], 0)).map((p) => new THREE.Vector2(p.x, p.y)), 24), new THREE.MeshStandardMaterial({ color: 0x090605, roughness: 0.5 })); v.position.y = 0.92; g.add(v);
  scene.add(g);
}
vitrine(-3.3, -2.6, 0.5, 0); vitrine(3.4, -2.9, -0.5, 1);

{ // a pool of warm light on the wall behind the vase, so the black neck and handles have a silhouette
  const cv = document.createElement("canvas"); cv.width = cv.height = 256; const c = cv.getContext("2d"), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, "rgba(255,196,120,1)"); g.addColorStop(0.45, "rgba(200,120,60,0.55)"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const glowM = new THREE.Mesh(new THREE.PlaneGeometry(7, 7), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: CFG.wallGlow, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); glowM.position.set(-0.3, 0.9, -2.6); scene.add(glowM);
}
// ---------- lights ----------
const spot = new THREE.SpotLight(0xffe6c2, 105, 16, 0.34, 0.8, 2); spot.position.set(2.0, 2.7, 2.7); spot.target.position.set(0, 0.35, 0); spot.castShadow = true; spot.shadow.mapSize.set(DRAFT ? 1024 : 2048, DRAFT ? 1024 : 2048); spot.shadow.bias = -0.0004; spot.shadow.normalBias = 0.01; scene.add(spot, spot.target);
const fill = new THREE.PointLight(0x8a9cc4, 3.2, 12, 2); fill.position.set(-2.0, 0.7, 2.6); scene.add(fill);
const rim = new THREE.PointLight(0xffb070, 9, 10, 2); rim.position.set(-1.6, 1.5, -1.6); scene.add(rim);
scene.add(new THREE.HemisphereLight(0x2a2418, 0x0a0805, 0.35));

// ---------- the beam: an additive cone from the lamp, with moving haze ----------
const beamH = 6.6, beamAng = 0.34, L = spot.position.clone(), TG = spot.target.position.clone(), AX = TG.clone().sub(L).normalize();
const beamMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
  uniforms: { uT: { value: 0 }, uK: { value: CFG.beam }, uH: { value: beamH } },
  vertexShader: "varying vec3 vW; varying vec3 vN; varying float vA; uniform float uH; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); vA = clamp(-position.y / uH, 0.0, 1.0); gl_Position = projectionMatrix * viewMatrix * w; }",
  fragmentShader: "varying vec3 vW; varying vec3 vN; varying float vA; uniform float uT; uniform float uK; float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); } float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x), mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y), mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x), mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); } void main(){ vec3 v = normalize(cameraPosition - vW); float f = pow(abs(dot(normalize(vN), v)), 1.6); float a = smoothstep(0.0, 0.16, vA) * (1.0 - 0.55 * vA); float nearK = smoothstep(0.5, 1.7, distance(cameraPosition, vW)); float haze = 0.55 + 0.9 * n(vW * 1.1 + vec3(uT * 0.05, -uT * 0.03, 0.0)) * n(vW * 2.3 - vec3(0.0, uT * 0.04, uT * 0.02)); gl_FragColor = vec4(vec3(1.0, 0.86, 0.62) * uK * f * a * haze * nearK, 1.0); }",
});
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0, beamH * Math.tan(beamAng), beamH, 64, 6, true).translate(0, -beamH / 2, 0), beamMat);
beam.position.copy(L); beam.quaternion.setFromUnitVectors(new V3(0, -1, 0), AX); beam.frustumCulled = false; beam.renderOrder = 4; scene.add(beam);

// ---------- dust in the beam: seeded, drifting, brightest where the light is ----------
const ND = DRAFT ? 90 : 260, dr = rng(31), dBase = [], dPh = [];
for (let i = 0; i < ND; i++) { dBase.push([(dr() - 0.5) * 3.4, -0.9 + dr() * 3.2, (dr() - 0.5) * 3.2]); dPh.push([dr() * 6.28, dr() * 6.28, dr() * 6.28, 0.12 + dr() * 0.3, 0.5 + dr() * 2.8]); }
const dGeo = new THREE.BufferGeometry(), dPos = new Float32Array(ND * 3), dSz = new Float32Array(ND), dAl = new Float32Array(ND);
dGeo.setAttribute("position", new THREE.BufferAttribute(dPos, 3)); dGeo.setAttribute("aSize", new THREE.BufferAttribute(dSz, 1)); dGeo.setAttribute("aAlpha", new THREE.BufferAttribute(dAl, 1));
const dust = new THREE.Points(dGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uH: { value: H } },
  vertexShader: "attribute float aSize; attribute float aAlpha; varying float vA; uniform float uH; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); float d = max(0.3, -mv.z); float bok = smoothstep(2.0, 0.5, d); gl_PointSize = min(aSize * uH / d * (1.0 + 1.6 * bok), 22.0); vA = aAlpha * (1.0 - 0.8 * bok); gl_Position = projectionMatrix * mv; }",
  fragmentShader: "varying float vA; void main(){ vec2 p = gl_PointCoord - 0.5; float r = length(p) * 2.0; float a = smoothstep(1.0, 0.2, r); gl_FragColor = vec4(vec3(1.0, 0.9, 0.72) * vA * a, 1.0); }" }));
dust.frustumCulled = false; dust.renderOrder = 6; scene.add(dust);
function updateDust(t) {
  const ax = AX, tmp = new V3();
  for (let i = 0; i < ND; i++) {
    const b = dBase[i], p = dPh[i];
    const y = ((b[1] + 0.9 - t * p[3] * 0.18) % 3.2 + 3.2) % 3.2 - 0.9;
    tmp.set(b[0] + 0.16 * Math.sin(t * 0.31 + p[0]) + 0.05 * Math.sin(t * 1.3 + p[1]), y, b[2] + 0.16 * Math.cos(t * 0.27 + p[2]));
    dPos[i * 3] = tmp.x; dPos[i * 3 + 1] = tmp.y; dPos[i * 3 + 2] = tmp.z;
    const rel = tmp.clone().sub(L), along = rel.dot(ax), perp = rel.clone().addScaledVector(ax, -along).length(), rad = Math.max(0.01, along * Math.tan(beamAng)), inb = 1 - sm(0.7, 1.05, perp / rad);
    const tw = 0.6 + 0.4 * Math.sin(t * p[4] + p[0]);
    dAl[i] = (0.1 + 0.9 * inb) * tw * (along > 0 ? 1 : 0) * 0.55; dSz[i] = (0.0016 + 0.0012 * (i % 5) / 4) * 1.0;
  }
  dGeo.attributes.position.needsUpdate = dGeo.attributes.aAlpha.needsUpdate = dGeo.attributes.aSize.needsUpdate = true;
}

// ---------- post ----------
const composer = DRAFT ? null : new EffectComposer(renderer, new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }));
if (composer) { composer.setPixelRatio(1); composer.setSize(W, H); composer.addPass(new RenderPass(scene, camera)); composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.2, 0.45, 0.95)); composer.addPass(new OutputPass()); }

// ---------- vase turn and camera shots: pure functions of t ----------
const slotAng = (k) => -((k + 0.5) / 6) * Math.PI * 2;
const SLOT_OF = CFG.slots;   // which painted slot faces the camera on each line
function vaseRy(t) {
  let k = 0; while (k < NL - 1 && t >= ST[k + 1]) k++;
  const a = slotAng(SLOT_OF[k]), turnStart = k + 1 < NL ? ST[k + 1] - CFG.turn : 1e9;
  const drift = -CFG.drift * (t - ST[k]);
  if (t < turnStart) return a + drift;
  const a1 = slotAng(SLOT_OF[k + 1]), v0 = a - CFG.drift * (turnStart - ST[k]);
  return lerp(v0, a1, sineIO((t - turnStart) / CFG.turn));
}
function shotState(t) {
  let k = 0; while (k < NL - 1 && t >= ST[k + 1]) k++;
  const sh = CFG.shots[k], t0 = ST[k], t1 = k === NL - 1 ? T : ST[k + 1], u = sineIO(clamp((t - t0) / Math.max(0.5, (sh.endBefore ? T - sh.endBefore : sh.dur ? t0 + sh.dur : t1) - t0)));
  const hold = sh.endBefore ? clamp((t - (T - sh.endBefore)) / sh.endBefore) : 0; return { D: Math.exp(lerp(Math.log(sh.D[0]), Math.log(sh.D[1]), u)) * (1 + 0.06 * hold), az: lerp(sh.az[0], sh.az[1], u), el: lerp(sh.el[0], sh.el[1], u), y: lerp(sh.y[0], sh.y[1], u), x: lerp(sh.x ? sh.x[0] : 0, sh.x ? sh.x[1] : 0, u), shift: sh.shift ?? CFG.shift };
}
const tmpV = new V3();

// ---------- DOM: title plate, grain ----------
const plate = document.getElementById("title"), g1 = plate.querySelector(".t1"), g2 = plate.querySelector(".t2"), gcv = document.getElementById("grain"), gctx = gcv.getContext("2d"), gImg = gctx.createImageData(gcv.width, gcv.height);
function grain(t) { const f = Math.floor(t * 12), d = gImg.data; let s = (f * 2654435761) >>> 0; for (let i = 0; i < d.length; i += 4) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; const v = (s >>> 24); d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } gctx.putImageData(gImg, 0, 0); }
function titleFrame(t) {
  const a = sm(0.15, 0.55, t), out = sm(ST[1] - 0.5, ST[1] + 0.1, t), a2 = sm(T - 2.45, T - 2.05, t);
  const vis = Math.max(a * (1 - out), a2);
  plate.style.opacity = vis.toFixed(3); const bl = (1 - Math.max(sm(0.15, 0.75, t) , a2)) * 6; plate.style.filter = bl > 0.05 ? "blur(" + bl.toFixed(2) + "px)" : "none";
  g1.innerHTML = a2 > 0 ? CFG.end1 : CFG.title1; g2.textContent = a2 > 0 ? CFG.end2 : CFG.title2;
}

// ---------- the frame ----------
const lamp = spot.intensity;
function render(t) {
  t = clamp(t, 0, T);
  paintAll(paintCtx, baseCv, t, ST, T, CFG.slots); tex.needsUpdate = true;
  vase.rotation.y = vaseRy(t);
  const s = shotState(t), az = (s.az * Math.PI) / 180, el = (s.el * Math.PI) / 180;
  const F = v3(s.x, s.y, 0);
  camera.position.set(F.x + s.D * Math.sin(az) * Math.cos(el), F.y + s.D * Math.sin(el), F.z + s.D * Math.cos(az) * Math.cos(el)); camera.up.set(0, 1, 0); camera.lookAt(F);
  camera.setViewOffset(W, H, 0, Math.round(s.shift * H), W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  spot.intensity = lamp * (1 + 0.03 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1));
  beamMat.uniforms.uT.value = t; beamMat.uniforms.uK.value = CFG.beam * (1 - 0.7 * sm(2.8, 4.6, s.D)); updateDust(t); grain(t); titleFrame(t);
  renderer.clear(); if (composer) composer.render(); else renderer.render(scene, camera);
}
function showError(e) { let d = document.getElementById("errbox"); if (!d) { d = document.createElement("div"); d.id = "errbox"; d.style.cssText = "position:absolute;left:20px;right:20px;top:36%;font:28px monospace;color:#0f0;background:#000;z-index:99;padding:12px"; document.getElementById("root").appendChild(d); } d.textContent = "3D scene error: " + e.message + " " + ((e.stack || "").split("\n")[1] || ""); }
const proxy = { t: 0 };
tl.to(proxy, { t: T, duration: T, ease: "none", modifiers: { t: (v) => { try { render(parseFloat(v)); } catch (e) { showError(e); } return v; } } }, 0);
try { render(0); } catch (e) { showError(e); }
window.__vfAmph = { render, ST };
