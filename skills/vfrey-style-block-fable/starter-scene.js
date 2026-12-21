// Block Fable: a sunny block-built town told as a fable. Keywords turn to gold blocks and drop into the street. Every frame is a pure function of t.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { buildTown, vehicleBus, vehicleTruck, PAL, frame } from "./world.js";
import { Kit, rng } from "./kit.js";
import { makePerson, walkPose, idlePose } from "./people.js";
import { makeEvents, makeCues, OVEN, statics } from "./events.js";
import { CFG } from "./cfg.js";
import { makeBlocks, blockMesh, starTex } from "./blocks.js";
import { poseAt } from "./physics-bake.js";

const FW = vfrey.frame.width, FH = vfrey.frame.height, T = vfrey.timing.durationSec, DRAFT = vfrey.draft === true;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
const LS = vfrey.timing.lines.map((l) => l.start), WORDS = vfrey.timing.words;
const wordT = (line, re) => { const w = WORDS.find((x) => x.line === line && re.test(x.text.toLowerCase().replace(/[^a-z0-9.,']/g, "").replace(/[.,']+$/, ""))); return w ? w.start : LS[line]; };

// ---------------------------------------------------------------- renderer, light
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#BBDDF3"); scene.fog = new THREE.Fog("#CFE4F2", 90, 520);
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
scene.add(new THREE.HemisphereLight("#BFD9F4", "#8A7560", 0.75));
const sun = new THREE.DirectionalLight("#FFE4B8", 3.4); sun.castShadow = true; sun.shadow.mapSize.set(DRAFT ? 2048 : 4096, DRAFT ? 2048 : 4096);
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.05; sun.shadow.radius = 3; scene.add(sun, sun.target);
const SUNDIR = new THREE.Vector3(-0.55, 0.62, 0.42).normalize();    // light comes from the left, behind the viewer, high; the sun itself stays off screen
const camera = new THREE.PerspectiveCamera(36, FW / FH, 0.3, 1500);

// ---------------------------------------------------------------- world
const TOWN = buildTown(scene, renderer);
const dyn = new THREE.Group(); scene.add(dyn);

// ---------------------------------------------------------------- people
const crowd = [];   // { p, f(t) -> sets pose }
function person(seed, o, place) { const p = makePerson(seed, o); dyn.add(p.g); const c = { p, place }; crowd.push(c); return c; }
const walkers = [];
function walker(seed, o, path) { // path: {x0,z0,x1,z1,speed,off} walks back and forth in a loop (ping-pong), facing travel direction
  const L = Math.hypot(path.x1 - path.x0, path.z1 - path.z0), c = person(seed, o, (t, p) => {
    const s = (t * path.speed + path.off) % (2 * L), d = s < L ? s : 2 * L - s, fw = s < L ? 1 : -1, u = d / L;
    p.g.position.set(lerp(path.x0, path.x1, u), path.y || 0.16, lerp(path.z0, path.z1, u)); p.g.rotation.y = Math.atan2((path.x1 - path.x0) * fw, (path.z1 - path.z0) * fw);
    walkPose(p, d * 3.4, 1); });
  return c;
}
const R = rng(99);
// street walkers
for (let i = 0; i < 16; i++) { const side = i % 2 ? 1 : -1, z0 = 45 - R() * 60, len = 18 + R() * 25; walker(i + 1, { stripe: R() < 0.2 ? PAL.cream : null, hat: R() < 0.12 ? "straw" : null }, { x0: side * (5.6 + R() * 2), z0, x1: side * (5.6 + R() * 2), z1: z0 - len, speed: 1.0 + R() * 0.5, off: R() * 60 }); }
// the pay booth: the mayor and the queue
const mayor = person(1001, { hat: "top", mustache: true, sash: "#1F6A6E", shirt: "#F6E7C6", pants: "#2E3E56", scale: 1.1, hairStyle: 0 }, (t, p) => { p.g.position.set(7.0, 0.16, 16.0); p.g.rotation.y = -Math.PI / 2; idlePose(p, t, 1); p.arms[1].rotation.x = -0.9 + Math.sin(t * 2.6) * 0.15; });
const QZ = (i) => 17.3 + i * 1.5; const queue = [];
for (let i = 0; i < 6; i++) queue.push(person(1100 + i, { stripe: i === 2 ? PAL.mustard : null }, (t, p) => {
  let x = 4.7, z = QZ(i), ry = Math.PI / 2, ph = null;
  if (i === 0) { if (t > 0.5) { const u = sm(0.5, 0.95, t); x = lerp(4.7, 3.2, u); ry = lerp(Math.PI / 2, 0, u); if (t > 0.9) { z = QZ(0) + (t - 0.9) * 1.7; ph = t * 5.6; } } }
  else { const u = sm(0.95, 1.6, t); z = QZ(i) - 1.5 * u; if (u > 0.02 && u < 0.98) ph = t * 5.6; }
  p.g.position.set(x, 0.0, z); p.g.rotation.y = ry; if (ph != null) walkPose(p, ph, 0.8); else { idlePose(p, t, i); if (i === 0 && t < 0.5) { p.arms[1].rotation.x = -0.7; } }
  if (i === 0 && t > 0.9) { p.arms[0].rotation.x = -0.5; }
}));
// coins thrown from the pay counter
const coinG = new THREE.CylinderGeometry(0.16, 0.16, 0.035, 16), coinM = new THREE.MeshStandardMaterial({ color: "#FFC83A", metalness: 0.75, roughness: 0.25, envMapIntensity: 1.8 });
const coins = [[-0.2, 0.45, 1.4], [1.45, 1.95, 1.15]].map(([t0, t1, h]) => { const m = new THREE.Mesh(coinG, coinM); m.castShadow = true; dyn.add(m); return { m, t0, t1, h }; });
// plaza folk
for (let i = 0; i < 14; i++) { const ang = R() * 6.28, rad = 14 + R() * 6; walker(200 + i, { hat: R() < 0.15 ? "cap" : null, hatColor: PAL.teal }, { x0: (R() - 0.5) * 36, z0: -33 - R() * 4, x1: (R() < 0.5 ? -1 : 1) * (14 + R() * 8), z1: -66 - R() * 4, y: 0.0, speed: 0.8 + R() * 0.5, off: R() * 80 }); }


// ---------------------------------------------------------------- the block events: one gold block per keyword, plus the pay-day rain
const OV = TOWN.A.oven || OVEN; if (Math.abs(OV.z - OVEN.z) > 0.01 || Math.abs(OV.x - OVEN.x) > 0.01) throw new Error('oven moved: update OVEN in events.js to ' + JSON.stringify(OV)); const EVT = makeEvents(vfrey.timing, OV);
const { EV, RAIN, CUBE: CB, CAMS, SH } = EVT, P = CFG.props;
const STAT = statics(); for (const f of TOWN.feet) STAT.push({ x: f.x, y: 6, z: f.z, hx: f.hx, hy: 6, hz: f.hz });
const BL = makeBlocks({ scene, camera, T, events: EV, rain: RAIN, statics: STAT });

// ---------------------------------------------------------------- the giant cube: 22.5 m a side (World Gold Council), scripted fall
const HALF = CB ? CB.size / 2 : 0, CUBE_TW = CB ? CB.tw : 1e9, CUBE_TL = CB ? CB.tl : 1e9, CUBE_X = CB ? CB.x : 0, CUBE_Z = CB ? CB.z : 0, CUBE_G = 34;
const cubeM = CB ? blockMesh({ size: [CB.size, CB.size, CB.size], text: [[CB.text, 1]], bevel: 0.9, topText: true }) : null; if (cubeM) { cubeM.g.visible = false; scene.add(cubeM.g); }
function cubeY(t) { if (t < CUBE_TL) { const a = CUBE_TL - t; return HALF + 0.5 * CUBE_G * a * a; } const a = t - CUBE_TL; return HALF + 0.5 * Math.exp(-7 * a) * Math.abs(Math.sin(11 * a)); }

// ---------------------------------------------------------------- props
const dynKit = (fn) => { const k = new Kit(3); const f = fn(k); const m = k.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 })); const g = new THREE.Group(); g.add(m); dyn.add(g); return g; };
const bus = dynKit((k) => vehicleBus(k));
const trucks = [0, 1, 2].map(() => dynKit((k) => vehicleTruck(k, true)));
// wire outline of the one-metre cube
const wire = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.9 }); const e = 0.045; for (const [sy, sz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(1, e, e), m); b.position.set(0, sy - 0.5, sz - 0.5); wire.add(b); const c = new THREE.Mesh(new THREE.BoxGeometry(e, e, 1), m); c.position.set(sy - 0.5, sz - 0.5, 0); wire.add(c); const d = new THREE.Mesh(new THREE.BoxGeometry(e, 1, e), m); d.position.set(sy - 0.5, 0, sz - 0.5); wire.add(d); } wire.userData.m = m; wire.position.set(EV[1].x, 0.5, EV[1].z); wire.rotation.y = EV[1].yaw; wire.visible = false; dyn.add(wire); }
const pLoud = (o, seed) => makePerson(seed, o);
// the citizen next to the one-metre cube (1.8 m tall for scale)
const scalePerson = person(3001, { shirt: PAL.teal, hair: "#2A1D18", stripe: PAL.cream }, (t, p) => { p.g.position.set(1.15, 0, 2.5); p.g.rotation.y = -2.3; idlePose(p, t, 3); const k = sm(6.6, 7.2, t); p.g.position.x += k * 0.5; p.arms[0].rotation.x = -1.2 * k; p.arms[1].rotation.x = -1.2 * k; });
// the baker, the peel and the ingot
const baker = person(3002, { hat: "chef", apron: true, shirt: "#FFFFFF", pants: "#4E617D", mustache: true }, (t, p) => { p.g.position.set(OV.x + 1.4, 0, OV.z); p.g.rotation.y = -Math.PI / 2; idlePose(p, t, 2); const f = sm(16.3, 17.0, t) * (1 - sm(18.0, 18.5, t)) + sm(18.5, 19.2, t) * (1 - sm(19.2, 19.6, t)); p.arms[0].rotation.x = -1.35 * Math.max(f, 0.0); p.arms[1].rotation.x = -1.35 * Math.max(f, 0.0); });
const peel = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 2.6), new THREE.MeshStandardMaterial({ color: "#A8714A", roughness: 0.7 })); peel.castShadow = true; dyn.add(peel);
const ingot = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.7), new THREE.MeshStandardMaterial({ color: "#FFC83A", metalness: 0.7, roughness: 0.28, envMapIntensity: 1.8 })); ingot.castShadow = true; dyn.add(ingot);
const flames = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.5, 0.3), new THREE.MeshBasicMaterial({ color: i % 2 ? "#FFD34A" : "#FF8A2A" })); dyn.add(m); flames.push(m); }
const glow = new THREE.PointLight("#FF9A3C", 14, 9, 1.6); glow.position.set(OV.x - 0.3, OV.y, OV.z); dyn.add(glow);
// rust: an iron barrel pair and a watering person
const iron = new THREE.MeshStandardMaterial({ color: "#6C6872", roughness: 0.55, metalness: 0.5 }); const ironB = new THREE.MeshStandardMaterial({ color: "#6C6872", roughness: 0.6, metalness: 0.5 });
const barrels = []; for (const [bx, bz, s] of [[-6.6, 28.4, 1], [-6.9, 27.0, 0.85]]) { const b = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.46 * s, 0.46 * s, 1.0 * s, 20), iron); c.position.y = 0.5 * s + 0.16; c.castShadow = true; b.add(c); for (const y of [0.18, 0.5, 0.84]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.47 * s, 0.03, 6, 20), iron); r.rotation.x = Math.PI / 2; r.position.y = y * s + 0.16; b.add(r); } b.position.set(bx, 0, bz); dyn.add(b); barrels.push(b); }
const gate = new THREE.Group(); { for (let i = 0; i < 7; i++) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.4, 0.07), iron); r.position.set(-0.6 + i * 0.2, 0.9, 0); r.castShadow = true; gate.add(r); } for (const y of [0.35, 1.45]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.08), iron); r.position.set(0, y, 0); gate.add(r); } gate.position.set(-7.75, 0.16, 30.0); gate.rotation.y = Math.PI / 2; dyn.add(gate); }
const waterer = person(3003, { shirt: PAL.coral, hat: "straw" }, (t, p) => { p.g.position.set(-5.4, 0.16, 29.0); p.g.rotation.y = -Math.PI / 2 - 0.5; idlePose(p, t, 5); const k = sm(13.0, 13.4, t) * (1 - sm(14.9, 15.4, t)); p.arms[0].rotation.x = -1.4 * k; p.arms[1].rotation.x = -1.4 * k; p.body.rotation.x = 0.15 * k; bucket.position.set(p.g.position.x - 0.45, 0.16 + lerp(0.9, 1.35, k), p.g.position.z - 0.1 - 0.2 * k); bucket.rotation.z = lerp(0, 1.5, sm(13.4, 13.9, t) * (1 - sm(14.6, 15.0, t))); });
const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.36, 14, 1, true), new THREE.MeshStandardMaterial({ color: "#D9A66B", roughness: 0.6, side: THREE.DoubleSide })); bucket.castShadow = true; dyn.add(bucket);
const drops = []; { const dm = new THREE.MeshStandardMaterial({ color: "#7CC4EE", roughness: 0.15, transparent: true, opacity: 0.9 }); const dg = new THREE.SphereGeometry(0.09, 8, 6); for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(dg, dm); dyn.add(m); drops.push(m); } }
// the mayor on the balcony of the town hall
const hallMayor = person(3004, { hat: "top", mustache: true, sash: "#1F6A6E", shirt: "#F6E7C6", pants: "#2E3E56", scale: 1.15, hairStyle: 0 }, (t, p) => { p.g.position.set(0.4, 10.9, -75.9); p.g.rotation.y = 0.1; idlePose(p, t, 9); const k = sm(22.3, 22.8, t); p.arms[1].rotation.x = -2.6 * k + 0; p.arms[1].rotation.z = -0.5 * k; });
// props that belong to one script: hidden when cfg.js turns them off
{ const off = (...o) => o.forEach((x) => { if (x) (x.g || x).visible = false; });
  if (!P.bus) off(bus); if (!P.trucks) trucks.forEach((x) => off(x)); if (!P.wire) off(wire); if (!P.scalePerson) off(scalePerson.p);
  if (!P.baker) { off(baker.p, peel, ingot, glow); flames.forEach((f) => off(f)); }
  if (!P.rust) { off(waterer.p, bucket, gate); barrels.forEach((b) => off(b)); drops.forEach((d) => off(d)); }
  if (!P.hallMayor) off(hallMayor.p); }
// plaza people react to landings (hop and step back)
const LANDINGS = () => CB ? BL.land().concat([{ t: CUBE_TL, p: [CUBE_X, 0, CUBE_Z], big: 1 }]) : BL.land();

// ---------------------------------------------------------------- effects: dust, crumbs, stars
const puffTex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d"); for (const [x, y, r] of [[64, 64, 54], [48, 70, 34], [82, 56, 36], [66, 84, 30]]) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,246,228,0.62)"); g.addColorStop(0.6, "rgba(246,232,206,0.32)"); g.addColorStop(1, "rgba(240,226,200,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const DUSTS = []; for (let i = 0; i < 150; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false, opacity: 0 })); sp.visible = false; dyn.add(sp); DUSTS.push(sp); }
const CRUMB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: "#FFC83A", metalness: 0.7, roughness: 0.3, envMapIntensity: 1.6 }), 260); CRUMB.castShadow = true; CRUMB.frustumCulled = false; dyn.add(CRUMB);
const STARS = []; for (let i = 0; i < 70; i++) { const m = new THREE.SpriteMaterial({ map: starTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0 }); const sp = new THREE.Sprite(m); sp.visible = false; dyn.add(sp); STARS.push(sp); }
const dustL = [], crumbL = [], starL = [];
const _o = new THREE.Object3D();
function planFx() {
  const lands = BL.land(), r = rng(5150), all = EV.concat(RAIN);
  lands.forEach((L, i) => {
    if (L.t == null) return; const e = all[i], big = Math.max(e.size[0], e.size[2]), [x, , z] = L.p, hy = e.size[1] / 2;
    const n = i < EV.length ? 10 : 4; for (let k = 0; k < n; k++) { const a = (k / n) * 6.28 + r(), v = (1.2 + r() * 1.6) * (0.5 + big * 0.3), life = 0.7 + r() * 0.3; dustL.push({ t: L.t, a, v, life, x, z, s: (0.14 + r() * 0.16) * (0.6 + big * 0.22), off: big * 0.35 }); }
    const nc = i < EV.length ? 9 : 4; for (let k = 0; k < nc; k++) { const a = r() * 6.28, hv = 2 + r() * 4, vy = 4 + r() * 6; crumbL.push({ t: L.t, x, z, vx: Math.cos(a) * hv, vz: Math.sin(a) * hv, vy, s: 0.1 + r() * 0.1, rot: r() * 3, bx: 0, i }); }
    if (i < EV.length) { for (let k = 0; k < 6; k++) starL.push({ t: L.t + 0.05 + r() * 0.35, life: 0.55 + r() * 0.3, size: (0.7 + r() * 0.8) * (0.7 + big * 0.18), blk: i, ox: (r() - 0.5) * e.size[0] * 0.9, oy: (r() - 0.2) * e.size[1], oz: e.size[2] / 2 + 0.1 });
      for (let k = 0; k < 5; k++) starL.push({ t: L.t + 1.0 + k * 1.15 + r() * 0.4, life: 0.5, size: (0.8 + r() * 0.5) * (0.7 + big * 0.18), blk: i, ox: (r() - 0.5) * e.size[0] * 0.8, oy: (r() - 0.3) * e.size[1] * 0.8, oz: e.size[2] / 2 + 0.1 });
      for (let k = 0; k < 5; k++) starL.push({ t: e.tw + k * 0.07, life: 0.5, size: (0.7 + r() * 0.6) * (0.7 + big * 0.18), blk: i, ox: (r() - 0.5) * e.size[0] * 1.2, oy: (r() - 0.5) * e.size[1] * 1.2, oz: e.size[2] / 2 + 0.2 }); }
  });
  // giant cube: a ring of dust and a spray of glints
  if (CB) for (let k = 0; k < 44; k++) { const a = (k / 44) * 6.28; dustL.push({ t: CUBE_TL, a, v: 16 + (k % 3) * 3, life: 1.6, x: CUBE_X + Math.cos(a) * 11.5, z: CUBE_Z + Math.sin(a) * 11.5, s: 2.2 + (k % 4) * 0.5, off: 0 }); }
  if (CB) for (let k = 0; k < 14; k++) starL.push({ t: CUBE_TW + k * 0.05, life: 0.8, size: 3 + (k % 4) * 0.8, blk: -1, ox: (k - 7) * 2.6, oy: (k % 5) * 3, oz: 11.7 });
  if (CB) for (let k = 0; k < 9; k++) starL.push({ t: CUBE_TL + 0.6 + k * 0.5, life: 0.8, size: 3.2 + (k % 3) * 0.6, blk: -1, ox: ((k * 37) % 21) - 10, oy: (k * 53) % 20 - 8, oz: HALF + 0.45 });
}
const _p = [0, 0, 0, 0, 0, 0, 0];
function fxUpdate(t) {
  let n = 0;
  for (const d of dustL) { const age = t - d.t; if (age < 0 || age > d.life || n >= DUSTS.length) continue; const u = age / d.life, rr = d.off + d.v * (1 - Math.pow(1 - u, 2)) * 0.45, sp = DUSTS[n++]; sp.visible = true; sp.position.set(d.x + Math.cos(d.a) * rr, 0.35 + d.s * 0.5 + u * 0.7, d.z + Math.sin(d.a) * rr); sp.scale.setScalar(Math.max(0.05, d.s * (1.6 + 2.6 * Math.min(1, u * 1.4)))); sp.material.opacity = Math.sin(Math.PI * Math.min(1, u * 1.05)) ** 0.7 * 0.8; }
  for (let k = n; k < DUSTS.length; k++) DUSTS[k].visible = false;
  let m = 0;
  for (const c of crumbL) { const age = t - c.t; if (age < 0) continue; const g = 30; let tt = age, y = 0.5 + c.vy * tt - 0.5 * g * tt * tt, x = c.x + c.vx * tt, z = c.z + c.vz * tt; if (y < c.s * 0.5 + 0.02) { const tl = (c.vy + Math.sqrt(c.vy * c.vy + 2 * g * 0.5)) / g; tt = Math.min(age, tl * 0.98); y = c.s * 0.5 + 0.02; x = c.x + c.vx * tt * 0.85; z = c.z + c.vz * tt * 0.85; }
    _o.position.set(x, y, z); _o.scale.setScalar(c.s); _o.rotation.set(c.rot + age * 3, c.rot * 2, c.rot); _o.updateMatrix(); CRUMB.setMatrixAt(m++, _o.matrix); if (m >= 260) break; }
  CRUMB.count = m; CRUMB.instanceMatrix.needsUpdate = true;
  let sI = 0; const all = BL.baked();
  for (const s of starL) { const age = t - s.t; if (age < 0 || age > s.life || sI >= STARS.length) continue; const sp = STARS[sI++]; let bx = 0, by = 0, bz = 0, q = null;
    if (s.blk >= 0 && all) { poseAt(all, s.blk, t, _p); sp.position.set(_p[0] + s.ox, _p[1] + s.oy, _p[2] + s.oz); } else sp.position.set(CUBE_X + s.ox, cubeY(t) + s.oy, CUBE_Z + s.oz);
    const u = age / s.life; sp.visible = true; sp.material.opacity = Math.sin(Math.PI * u) ** 0.8; sp.scale.setScalar(s.size * (0.6 + 0.6 * Math.sin(Math.PI * u))); sp.material.rotation = u * 1.2; }
  for (let k = sI; k < STARS.length; k++) STARS[k].visible = false;
}

// ---------------------------------------------------------------- camera
let SHOT_T = null;
function camAt(t) {
  let s = SH[0], i = 0; for (let k = 0; k < SH.length; k++) if (t >= SH[k].t) { s = SH[k]; i = k; }
  const t0 = s.t, t1 = SH[i + 1] ? SH[i + 1].t : T, c = CAMS[s.cam], u = sm(0, 1, clamp((t - t0) / Math.max(0.5, t1 - t0)));
  camera.fov = lerp(c.fov, c.fov2 || c.fov, u); camera.updateProjectionMatrix();
  let sx = 0, sy = 0; const a = t - CUBE_TL; if (a > 0 && a < 0.4) { const k = Math.exp(-9 * a) * Math.sin(70 * a); sx = 0.35 * k; sy = 0.5 * k; }
  camera.position.set(lerp(c.p[0], c.p2[0], u) + sx, lerp(c.p[1], c.p2[1], u) + sy, lerp(c.p[2], c.p2[2], u));
  camera.lookAt(lerp(c.a[0], c.a2[0], u), lerp(c.a[1], c.a2[1], u), lerp(c.a[2], c.a2[2], u));
  return { s, c, i };
}
function fitSun() {
  const fw = new THREE.Vector3(); camera.getWorldDirection(fw); const d = Math.min(70, Math.max(14, camera.position.y * 1.5)); const cx = camera.position.x + fw.x * d, cz = camera.position.z + fw.z * d;
  sun.target.position.set(cx, 0, cz); sun.position.set(cx + SUNDIR.x * 120, SUNDIR.y * 120, cz + SUNDIR.z * 120);
  const half = Math.max(24, Math.min(85, d * 1.5)), sc = sun.shadow.camera; sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 10; sc.far = 300; sc.updateProjectionMatrix();
}

// ---------------------------------------------------------------- the frame
const _wp = new THREE.Vector3();
function frameFn(t) {
  camAt(t); fitSun();
  TOWN.A.clouds.position.x = t * 0.9; TOWN.A.dome.position.copy(camera.position);
  for (const c of crowd) c.place(t, c.p);
  // reactions to landings: hop and put the arms up
  const LD = LANDINGS(); for (const c of crowd) { const g = c.p.g; for (const L of LD) { if (L.t == null) continue; const age = t - L.t; if (age < 0 || age > 0.55) continue; const dx = g.position.x - L.p[0], dz = g.position.z - L.p[2], dd = Math.hypot(dx, dz), R0 = L.big ? 40 : 7; if (dd > R0) continue; const u = age / 0.55; g.position.y += 0.4 * Math.sin(Math.PI * u) * (1 - dd / R0); c.p.arms[0].rotation.x = -2.4 * Math.sin(Math.PI * u); c.p.arms[1].rotation.x = -2.4 * Math.sin(Math.PI * u); } }
  for (const c of coins) { const u = (t - c.t0) / (c.t1 - c.t0); c.m.visible = u > 0 && u < 1; if (c.m.visible) { const k = c.h; const sx = 6.7, sy = 1.95, sz = 16.0, ex = 4.95, ey = 1.35, ez = c.t0 < 0 ? QZ(0) : QZ(0) - 0.0; c.m.position.set(lerp(sx, ex, u), lerp(sy, ey, u) + k * 4 * u * (1 - u), lerp(sz, ez, u)); c.m.rotation.set(t * 14, t * 9, 0); } }
  BL.update(t);
  // giant cube
  if (cubeM) { const a = CUBE_TL - t, vis = t > CUBE_TL - 2.6; cubeM.g.visible = vis; const y = cubeY(t); cubeM.g.position.set(CUBE_X, y, CUBE_Z); const sq = t > CUBE_TL ? 1 - 0.03 * Math.exp(-8 * (t - CUBE_TL)) : 1; cubeM.g.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); cubeM.g.rotation.y = 0;
    if (cubeM.cream) { const al = 1 - sm(CUBE_TW - 0.05, CUBE_TW + 0.4, t); cubeM.cream.visible = al > 0.01; for (const m of cubeM.cream.userData.mats) m.opacity = al; } }
  // bus: comes down the street, stops before the pile, backs away
  if (P.bus) { const t0 = 8.3, z = t < 10.7 ? -46 + (t - t0) * 12.5 : (t < 11.3 ? -46 + (10.7 - t0) * 12.5 + (t - 10.7) * 0 : -46 + (10.7 - t0) * 12.5 - (t - 11.3) * 4.5 * Math.min(1, (t - 11.3) / 0.8));
    const zz = clamp(z, -90, -17.3); bus.position.set(2.3, 0, Math.min(zz, -17.3 + (t < 10.7 ? 0 : 0))); bus.visible = t > 8.0 && t < 14.5; const brake = sm(10.2, 10.8, t) * (1 - sm(11.3, 11.5, t)); bus.rotation.x = -0.018 * brake; }
  // trucks on the cross avenue
  if (P.trucks) trucks.forEach((tr, j) => { const x = -60 + (t - 21.8) * 15 - j * 14; tr.position.set(x, 0, -26.1); tr.rotation.y = Math.PI / 2; tr.visible = t > 21.4 && t < 30; });
  // wire cube of one cubic metre
  if (P.wire) { const a = sm(4.4, 4.9, t) * (1 - sm(5.9, 6.4, t)); wire.visible = a > 0.02; wire.userData.m.opacity = a * 0.95; const b = BL.baked(); }
  // oven, peel, ingot, flames
  if (P.baker) { const ph = t * 9; flames.forEach((f, i) => { f.position.set(OV.x + 0.3, OV.y - 0.45 + 0.1 * Math.sin(ph + i * 1.7), OV.z - 0.7 + i * 0.28); f.scale.set(1, 0.8 + 0.5 * Math.abs(Math.sin(ph * 0.8 + i)), 1); }); glow.intensity = 12 + 3 * Math.sin(ph * 0.7);
    const reach = sm(16.4, 17.1, t) * (1 - sm(18.0, 18.6, t)) + sm(18.6, 19.2, t) * (1 - sm(19.3, 19.7, t)); const px = OV.x + 1.2 - reach * 1.7;
    peel.position.set(px + 1.1, 0.95, OV.z); peel.rotation.y = Math.PI / 2; peel.visible = t > 16.0 && t < 20;
    const inB = sm(17.0, 17.3, t) * (1 - sm(18.4, 18.5, t)); ingot.position.set(px + 0.2, 1.05, OV.z); ingot.rotation.y = Math.PI / 2; ingot.visible = t > 16.0 && t < 20.2; }
  // rust and water
  if (P.rust) { const k = sm(14.6, 16.2, t); iron.color.set("#6C6872").lerp(new THREE.Color("#B8562B"), k); iron.roughness = lerp(0.55, 0.9, k); iron.metalness = lerp(0.5, 0.1, k);
    const pour = sm(13.4, 13.9, t) * (1 - sm(14.6, 15.0, t)); drops.forEach((d, i) => { const ph2 = ((t * 1.8 + i * 0.37) % 1); const on = pour > 0.3; d.visible = on; const sx0 = bucket.position.x - 0.1, sz0 = bucket.position.z, tx = -6.6 + (i % 4) * 0.12, tz = 28.4 + (i % 3) * 0.5 - 0.7; d.position.set(lerp(sx0, tx, ph2), 1.3 * (1 - ph2 * ph2) + 0.9 * (1 - ph2) * 0.2 + 0.2, lerp(sz0, tz, ph2)); }); }
  fxUpdate(t);
  renderer.render(scene, camera);
}
function buildCues() { if (FW === 540) { const cues = makeCues(EV, RAIN, BL.land(), CB); console.error("BFDUMP " + JSON.stringify(cues).length); } }
const ready = Promise.all([BL.ready]).then(() => { planFx(); buildCues(); });
(window.__vf = window.__vf || {}).buildReady = Object.assign(window.__vf.buildReady || {}, { bf: ready });
function safe(t) { try { frameFn(t); } catch (e) { const d = document.getElementById("err") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "err" })); d.style.cssText = "position:absolute;left:10px;top:10px;background:#a00;color:#fff;font:20px monospace;z-index:9;white-space:pre-wrap;max-width:90%"; d.textContent = "scene error: " + (e && e.stack || e); throw e; } }
vfrey.onFrame(safe); ready.then(() => safe(0));
