// Canopy Scan: a LiDAR point cloud. Every frame is a pure function of t (vfrey.onFrame); the camera rests, the scan line and the points move.
import * as THREE from "three";
import SCHED from "./schedule.js";
import CFG from "./cfg.json";
import { generate, generateRegion, rng, clamp, lerp, smooth, hash2, terrain, surfaceY, houseGroups, ruinGroup, structures } from "./world.js";

const FW = vfrey.frame.width, FH = vfrey.frame.height, T = vfrey.timing.durationSec, DRAFT = vfrey.draft === true;
const DEG = Math.PI / 180;
const SC = SCHED.build(vfrey.timing, CFG);
structures();

// ---------------------------------------------------------------- renderer
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false); renderer.setClearColor(0x061513, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, FW / FH, 1, 60000);

// ---------------------------------------------------------------- uniforms shared by every point material
const U = {
  uMode: { value: 0 }, uDir: { value: new THREE.Vector2(1, 0) }, uScan: { value: -1e9 }, uSpeed: { value: 100 }, uBand: { value: 8 },
  uStrip: { value: new THREE.Vector4(0, 900, 6, 0) }, uL: { value: 9600 }, uC: { value: new THREE.Vector2(0, 0) }, uSw: { value: new THREE.Vector2(0, -1) },
  uPx: { value: FH / (2 * Math.tan(15 * DEG)) }, uSizeM: { value: 0.8 }, uMinPx: { value: 3.0 }, uHalo: { value: 3.2 }, uFog: { value: new THREE.Vector3(600, 2200, 0.55) },
  uSensor: { value: new THREE.Vector3(0, 400, 0) }, uPing: { value: new THREE.Vector2(-1, 60) }, uHot: { value: 0.0 }, uSeedKick: { value: 1 }
};
const GLSL_COORD = `
uniform float uMode; uniform vec2 uDir; uniform vec4 uStrip; uniform float uL; uniform vec2 uC; uniform vec2 uSw; uniform float uScan; uniform float uSpeed; uniform float uBand;
float coordOf(vec3 p) {
  if (uMode < 0.5) return dot(p.xz, uDir);
  if (uMode < 1.5) { float j = clamp(floor((p.x - uStrip.x) / uStrip.y), 0.0, uStrip.z - 1.0); float zf = clamp((p.z - uStrip.w) / uL, 0.0, 1.0); if (mod(j, 2.0) > 0.5) zf = 1.0 - zf; return (j + zf) * uL; }
  return length(p.xz - uC);
}
float scanD(vec3 p) {
  if (uMode > 0.5 && uMode < 1.5 && (p.x < uStrip.x || p.x > uStrip.x + uStrip.y * uStrip.z || p.z < uStrip.w || p.z > uStrip.w + uL)) return -1e5;
  if (uSw.y > 0.0) { float pc = dot(p.xz, vec2(-uDir.y, uDir.x)); if (abs(pc - uSw.x) > uSw.y) return -1e5; }
  return uScan - coordOf(p);
}`;
const vtxCommon = `
attribute float aRel; attribute float aShade; attribute float aKind; attribute float aEdge; attribute float aSeed;
uniform float uPx; uniform float uSizeM; uniform float uMinPx; uniform float uHalo; uniform vec3 uFog; uniform vec3 uSensor; uniform vec2 uPing; uniform float uHot;
varying vec4 vC;
vec3 ramp4(vec3 a, vec3 b, vec3 c, vec3 d, float t) { return t < 0.34 ? mix(a, b, t / 0.34) : (t < 0.67 ? mix(b, c, (t - 0.34) / 0.33) : mix(c, d, (t - 0.67) / 0.33)); }
`;
// ground and structures: hidden until the scan passes, then jade/cyan ground, yellow buildings, lime earthworks, ramp by height
const groundVS = GLSL_COORD + vtxCommon + `
uniform float uIsHalo;
void main() {
  float d = scanD(position);
  float flashK = smoothstep(uBand * 1.6, 0.0, abs(d));
  float since = d / uSpeed;
  float vis = step(0.0, d + uBand * 0.2);
  float h = pow(clamp(aRel / 46.0, 0.0, 1.0), 0.55);
  vec3 gC = ramp4(vec3(0.06, 0.47, 0.52), vec3(0.16, 0.74, 0.82), vec3(0.45, 0.93, 0.95), vec3(0.8, 1.0, 1.0), clamp(h * 1.6, 0.0, 1.0));
  vec3 bC = ramp4(vec3(0.86, 0.74, 0.20), vec3(1.0, 0.86, 0.26), vec3(1.0, 0.93, 0.42), vec3(1.0, 0.98, 0.78), h);
  vec3 eC = ramp4(vec3(0.46, 0.80, 0.30), vec3(0.67, 0.92, 0.33), vec3(0.86, 0.96, 0.45), vec3(1.0, 0.98, 0.7), h);
  vec3 col = aKind < 0.5 ? gC : (aKind < 1.5 ? bC : eC);
  col = mix(col, col * vec3(1.15, 1.1, 0.9) + vec3(0.05, 0.04, 0.0), uHot * step(0.5, aKind));
  float sh = pow(aShade, 1.35);
  col = mix(col * vec3(0.16, 0.52, 0.72), col * 1.12, sh) * (0.82 + 0.36 * aSeed);
  col *= 1.0 + 0.7 * aEdge;
  float ping = uPing.x > 0.0 ? smoothstep(uPing.y, 0.0, abs(length(position.xz) - uPing.x)) : 0.0;
  col += vec3(0.25, 0.9, 0.8) * flashK * 1.4 + vec3(0.3, 0.8, 0.7) * ping * 0.55 * (0.4 + 0.6 * step(0.5, aKind));
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  float fog = 1.0 - uFog.z * smoothstep(uFog.x, uFog.y, -mv.z);
  col *= fog;
  float appear = smoothstep(-uBand * 0.2, uBand * 0.9, d);
  float sz = max(uMinPx, uSizeM * uPx / -mv.z) * (0.75 + 0.45 * aSeed) * (1.0 + 1.1 * flashK) * mix(0.4, 1.0, appear);
  sz = min(sz, 8.0);
  gl_Position = projectionMatrix * mv;
  if (vis < 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = sz * uIsHalo;
  vC = vec4(col, 1.0);
}`;
const canopyVS = GLSL_COORD + vtxCommon + `
uniform float uIsHalo;
void main() {
  float d = scanD(position);
  float life = d / uSpeed - aSeed * 0.3;
  float e = life / 1.1; float ee = clamp(e, 0.0, 1.0);
  vec3 p = position;
  p.y += ee * ee * (16.0 + 90.0 * aSeed);
  p.xz += uDir * (ee * ee * 5.0) * (aSeed - 0.3);
  float t = clamp((aRel - 14.0) / 28.0, 0.0, 1.0);
  vec3 low = vec3(0.04, 0.24, 0.22), mid = vec3(0.08, 0.50, 0.48), hi = vec3(0.26, 0.76, 0.78), top = vec3(0.70, 0.95, 0.92);   // cyan scan ramp
  vec3 col = ramp4(low, mid, hi, top, t);
  col *= 0.35 + 0.95 * aShade;
  float flashK = smoothstep(uBand * 1.8, 0.0, abs(d)) * step(-uBand * 1.8, d);
  col = mix(col, vec3(0.70, 1.0, 0.95), clamp(flashK * 0.85 + ee * 0.5, 0.0, 1.0));
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  float fog = 1.0 - uFog.z * smoothstep(uFog.x, uFog.y, -mv.z);
  col *= fog;
  float sz = max(uMinPx * 1.1, uSizeM * uPx / -mv.z) * (0.8 + 0.4 * aSeed) * (1.0 + 0.9 * flashK) * (1.0 - ee * 0.85);
  sz = min(sz, 9.0);
  gl_Position = projectionMatrix * mv;
  if (e >= 1.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  gl_PointSize = sz * uIsHalo;
  vC = vec4(col, 1.0);
}`;
const raysVS = GLSL_COORD + `
attribute float aEnd; attribute float aSeed; uniform vec3 uSensor; uniform vec3 uFog; varying vec4 vC;
void main() {
  float d = scanD(position);
  float life = d / uSpeed - aSeed * 0.3; float e = life / 1.1; float ee = clamp(e, 0.0, 1.0);
  vec3 p = position; p.y += ee * ee * (16.0 + 90.0 * aSeed);
  vec3 to = normalize(uSensor - p);
  float len = (30.0 + 160.0 * aSeed) * sin(3.14159 * ee) * (aEnd);
  p += to * len;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  if (e <= 0.0 || e >= 1.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  float fog = 1.0 - uFog.z * smoothstep(uFog.x, uFog.y, -mv.z);
  vC = vec4(vec3(0.55, 1.0, 0.9) * 0.7 * (1.0 - ee) * fog, 1.0);
}`;
const fragDisc = `varying vec4 vC; void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q); if (r > 0.5) discard; gl_FragColor = vec4(vC.rgb, 1.0); }`;
const fragHalo = `varying vec4 vC; void main() { vec2 q = gl_PointCoord - 0.5; float r = length(q) * 2.0; float a = exp(-r * r * 4.0) * 0.16; gl_FragColor = vec4(vC.rgb * a, 1.0); }`;
const fragLine = `varying vec4 vC; void main() { gl_FragColor = vec4(vC.rgb * 0.9, 1.0); }`;

function mat(vs, halo, extra) {
  const own = { uIsHalo: { value: halo ? 3.3 : 1.0 }, uSizeM: { value: 0.8 } }, shared = Object.assign({}, U); delete shared.uSizeM;
  const m = new THREE.ShaderMaterial({ uniforms: Object.assign(shared, own, extra || {}), vertexShader: vs, fragmentShader: halo ? fragHalo : fragDisc, transparent: false, depthTest: true, depthWrite: !halo });
  if (halo) { m.blending = THREE.AdditiveBlending; m.transparent = true; m.depthWrite = false; }
  return m;
}
function pointsFrom(arr, vs, halo) {
  const buf = new THREE.InterleavedBuffer(arr, 8), g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.InterleavedBufferAttribute(buf, 3, 0));
  ["aRel", "aShade", "aKind", "aEdge", "aSeed"].forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(buf, 1, 3 + i)));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const p = new THREE.Points(g, mat(vs, halo)); p.frustumCulled = false; p.renderOrder = halo ? 3 : 1; return p;
}
function raysFrom(arr) {
  const n = arr.length / 8, pick = []; for (let i = 0; i < n; i += 13) pick.push(i);
  const pos = new Float32Array(pick.length * 6), seed = new Float32Array(pick.length * 2), end = new Float32Array(pick.length * 2);
  pick.forEach((i, k) => { for (let v = 0; v < 2; v++) { pos[k * 6 + v * 3] = arr[i * 8]; pos[k * 6 + v * 3 + 1] = arr[i * 8 + 1]; pos[k * 6 + v * 3 + 2] = arr[i * 8 + 2]; seed[k * 2 + v] = arr[i * 8 + 7]; end[k * 2 + v] = v; } });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1)); g.setAttribute("aEnd", new THREE.BufferAttribute(end, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
  const m = new THREE.ShaderMaterial({ uniforms: Object.assign({}, U), vertexShader: raysVS, fragmentShader: fragLine, transparent: true, blending: THREE.AdditiveBlending, depthTest: true, depthWrite: false });
  const l = new THREE.LineSegments(g, m); l.frustumCulled = false; l.renderOrder = 4; return l;
}

// ---------------------------------------------------------------- windows (each its own set of points; one is visible at a time)
const WIN = {};
for (const [id, w] of Object.entries(CFG.windows)) {
  const wc = Object.assign({}, w);
  if (w.slope) wc.spMul = (x, z) => 1 + Math.max(0, z - 100) * w.slope;
  if (w.ruin) wc.extraBoxes = ruinGroup(w.cx, w.cz + (w.ruinZ || 40));
  const data = w.region ? generateRegion(wc) : generate(wc);
  const g = new THREE.Group(); g.visible = false;
  const gA = pointsFrom(data.ground, groundVS, false), gB = pointsFrom(data.ground, groundVS, true);
  g.add(gA, gB); gA.userData.kind = gB.userData.kind = "ground";
  let cA = null, cB = null, rays = null;
  if (data.canopy && data.canopy.length) { cA = pointsFrom(data.canopy, canopyVS, false); cB = pointsFrom(data.canopy, canopyVS, true); rays = raysFrom(data.canopy); g.add(cA, cB, rays); }
  scene.add(g); WIN[id] = { g, w, gA, gB, cA, cB, rays, n: data.nGround + (data.nCanopy || 0) };
}
{ const rs = CFG.shots.find((x) => x.win === "region"); if (rs) { const w = CFG.windows.region, sh = rs.scan, pts = [], x0 = sh.sx0, x1 = sh.sx0 + sh.sw * sh.n, z0 = sh.sz0, z1 = sh.sz0 + sh.L;
  const rect = [[x0, z0], [x1, z0], [x1, z1], [x0, z1], [x0, z0]]; for (let i = 0; i < 4; i++) for (let k = 0; k < 40; k++) { const f = k / 40; pts.push(new THREE.Vector3(rect[i][0] + (rect[i + 1][0] - rect[i][0]) * f, 160, rect[i][1] + (rect[i + 1][1] - rect[i][1]) * f)); }
  const g = new THREE.BufferGeometry().setFromPoints(pts), ln = new THREE.LineLoop(g, new THREE.LineBasicMaterial({ color: 0x9cf08a, transparent: true, opacity: 0.75, depthTest: false })); ln.frustumCulled = false; ln.renderOrder = 9; WIN.region.g.add(ln); } }
const COUNTS = Object.fromEntries(Object.entries(WIN).map(([k, v]) => [k, v.n]));
(window.__vf = window.__vf || {}).counts = COUNTS;

// ---------------------------------------------------------------- the plane, drawn as dots
const planeObj = (() => {
  const R = rng(99), pts = [], add = (x, y, z, s) => pts.push(x, y, z, s == null ? 1 : s);
  for (let z = -5.5; z <= 5.2; z += 0.1) { const r = z > 3 ? 0.85 * (1 - (z - 3) / 2.4 * 0.75) : z < -3 ? 0.85 * (1 - (-3 - z) / 2.5 * 0.7) : 0.85; const n = Math.max(6, Math.round(r * 2 * Math.PI / 0.12)); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; add(Math.cos(a) * r, Math.sin(a) * r * 0.95, z, 1); } }
  for (let x = -8.2; x <= 8.2; x += 0.14) { const ch = 1.9 - Math.abs(x) * 0.07; for (let z = 0.2; z <= 0.2 + ch; z += 0.14) add(x, 0.55, z, 0.9); }
  for (let x = -2.9; x <= 2.9; x += 0.13) for (let z = -5.4; z <= -4.3; z += 0.13) add(x, 0.5, z, 0.9);
  for (let y = 0.5; y <= 2.7; y += 0.12) { const w = 1.3 - (y - 0.5) * 0.35; for (let z = -5.5; z <= -5.5 + w * 1.6; z += 0.13) add(0, y, z, 0.9); }
  [-3.7, 3.7].forEach((nx) => { for (let z = 0.2; z <= 2.6; z += 0.12) for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(nx + Math.cos(a) * 0.5, 0.2 + Math.sin(a) * 0.5, z, 1); } for (let i = 0; i < 70; i++) { const a = R() * Math.PI * 2, rr = Math.sqrt(R()) * 1.35; add(nx + Math.cos(a) * rr, 0.2 + Math.sin(a) * rr, 2.7, 0.5); } });
  const n = pts.length / 4, pos = new Float32Array(n * 3), sh = new Float32Array(n); for (let i = 0; i < n; i++) { pos[i * 3] = pts[i * 4]; pos[i * 3 + 1] = pts[i * 4 + 1]; pos[i * 3 + 2] = pts[i * 4 + 2]; sh[i] = pts[i * 4 + 3]; }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("aS", new THREE.BufferAttribute(sh, 1)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const m = new THREE.ShaderMaterial({ uniforms: { uPx: U.uPx, uS: { value: 1 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, vertexShader: `attribute float aS; uniform float uPx; uniform float uS; varying float vS; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*mv; gl_PointSize = max(3.4, 0.16*uS*uPx/-mv.z); vS = aS; }`, fragmentShader: `varying float vS; void main(){ vec2 q = gl_PointCoord-0.5; float r=length(q); if(r>0.5) discard; gl_FragColor = vec4(vec3(0.72,0.97,1.0)*vS*0.9, 1.0); }` });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; p.renderOrder = 5; scene.add(p); return p;
})();

// ---------------------------------------------------------------- scan helpers: the fan of laser rays and the bright curtain
const FAN_N = 56, fanGeo = new THREE.BufferGeometry(); fanGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(FAN_N * 6), 3)); fanGeo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
const fan = new THREE.LineSegments(fanGeo, new THREE.LineBasicMaterial({ color: 0x9ffff0, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false })); fan.frustumCulled = false; fan.renderOrder = 6; fan.visible = false; scene.add(fan);
const curtainMat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 1 } }, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`, fragmentShader: `varying vec2 vUv; uniform float uA; void main(){ float g = pow(1.0 - vUv.y, 2.2); float edge = smoothstep(0.015, 0.0, vUv.y) + smoothstep(0.985, 1.0, vUv.y) * 0.5; float s = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x); gl_FragColor = vec4(vec3(0.62, 1.0, 0.92) * (g * 0.16 + edge * 0.8) * s * uA, 1.0); }` });
const curtain = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), curtainMat); curtain.frustumCulled = false; curtain.renderOrder = 7; curtain.visible = false; scene.add(curtain);
const bandMat = new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }`, fragmentShader: `varying vec2 vUv; void main(){ float c = 1.0 - abs(vUv.y - 0.5) * 2.0; float s = smoothstep(0.0, 0.05, vUv.x) * smoothstep(1.0, 0.95, vUv.x); gl_FragColor = vec4(vec3(0.85, 1.0, 0.96) * pow(c, 1.6) * 0.75 * s, 1.0); }`, uniforms: {} });
const band = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bandMat); band.rotation.x = -Math.PI / 2; band.frustumCulled = false; band.renderOrder = 8; band.visible = false;
const bandHolder = new THREE.Group(); bandHolder.add(band); scene.add(bandHolder);

// ---------------------------------------------------------------- DOM: labels, hud
const root = document.getElementById("root");
const labelLayer = document.getElementById("labels"), hudEl = document.getElementById("hud");
const labelEls = [];
function mkLabel(lb) {
  const el = document.createElement("div"); el.className = "lb";
  el.innerHTML = '<div class="pill"></div><div class="stem"></div><div class="ring"></div>'; el.querySelector(".pill").textContent = lb.text; labelLayer.appendChild(el); return el;
}
SC.shots.forEach((s) => s.labels.forEach((lb) => { lb.el = mkLabel(lb); lb.el.style.display = "none"; labelEls.push(lb.el); }));
SC.shots.forEach((s) => { if (s.hud) { const h = document.createElement("div"); h.className = "hudbox"; h.innerHTML = '<div class="hn"></div><div class="hu"></div>'; h.querySelector(".hn").style.fontSize = (s.hud.size || 150) + "px"; h.style.display = "none"; hudEl.appendChild(h); s.hud.el = h; } });
const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

// ---------------------------------------------------------------- camera
function camFor(shot, t) {
  let c = shot.cams[0]; for (const x of shot.cams) if (t - shot.t0 >= x.t) c = x;
  const idx = shot.cams.indexOf(c), next = shot.cams[idx + 1], tEnd = next ? shot.t0 + next.t : shot.t1, tStart = shot.t0 + c.t;
  const u = clamp((t - tStart) / Math.max(0.5, tEnd - tStart));
  const dist = c.dist * (1 - 0.018 * u), az = (c.az + 1.2 * u * (c.az >= 0 ? 1 : -1)) * DEG, el = c.el * DEG;
  camera.fov = c.fov; camera.updateProjectionMatrix();
  camera.position.set(c.tx + dist * Math.sin(az) * Math.cos(el), c.ty + dist * Math.sin(el), c.tz + dist * Math.cos(az) * Math.cos(el));
  camera.up.set(0, 1, 0); camera.lookAt(c.tx, c.ty, c.tz);
  if (c.shift) camera.setViewOffset(FW, FH, 0, c.shift * FH, FW, FH); else camera.clearViewOffset();
  U.uPx.value = FH / (2 * Math.tan(c.fov * 0.5 * DEG));
  camera.updateMatrixWorld(true);
  return c;
}
const v3 = new THREE.Vector3();
function project(x, y, z) { v3.set(x, y, z).project(camera); return [(v3.x * 0.5 + 0.5) * FW, (1 - (v3.y * 0.5 + 0.5)) * FH, v3.z]; }

// ---------------------------------------------------------------- frame
const houseCache = {};
function snapHouse(sx, sz) { const k = sx + "," + sz; if (houseCache[k]) return houseCache[k]; const gs = houseGroups(sx - 60, sz - 60, sx + 60, sz + 60); let best = null, bd = 1e9; gs.forEach((g) => { const d = Math.hypot(g.cx - sx, g.cz - sz); if (d < bd) { bd = d; best = g; } }); const r = best ? [best.cx + 8, best.cz, terrain(best.cx, best.cz) + 1.4] : [sx, sz, 2]; return (houseCache[k] = r); }
let lastWin = null;
function frame(t) {
  const shot = SC.shotAt(t), win = WIN[shot.win], sc = shot.sc, w = win.w;
  if (lastWin && lastWin !== win) lastWin.g.visible = false; win.g.visible = true; lastWin = win;
  const cam = camFor(shot, t);
  // scan uniforms
  const a = (sc.ang || 0) * DEG; U.uMode.value = sc.mode; U.uDir.value.set(Math.cos(a), Math.sin(a));
  const spos = shot.scanPos(t); U.uScan.value = spos; U.uSpeed.value = sc.speed; U.uBand.value = sc.band || 8;
  if (sc.mode === 1) { U.uStrip.value.set(sc.sx0, sc.sw, sc.n, sc.sz0); U.uL.value = sc.L; }
  if (sc.mode === 2) U.uC.value.set(sc.cx, sc.cz);
  if (sc.swath) { const sw = sc.swath; U.uSw.value.set(-sw.x * Math.sin(a), sw.w); } else U.uSw.value.set(0, -1);
  U.uSizeM.value = w.groundM || 0.8; U.uMinPx.value = DRAFT ? 2.2 : 2.6;
  U.uFog.value.set(cam.dist * 0.55, cam.dist * 2.3, shot.fogK != null ? shot.fogK : 0.5);
  U.uHot.value = shot.win === "houses" ? 1 : 0.2;
  U.uPing.value.set(shot.ping && t > shot.tScanEnd ? ((t - shot.tScanEnd) * 260) % 420 + 40 : -1, 70);
  // size per layer (canopy vs ground use their own metre sizes through a per-material uniform)
  [win.gA, win.gB].forEach((p) => { p.material.uniforms.uSizeM.value = w.groundM || 0.8; });
  [win.cA, win.cB].forEach((p) => { if (p) p.material.uniforms.uSizeM.value = w.canopyM || 1.1; });
  if (win.cA) { win.cA.visible = win.cB.visible = win.rays.visible = !(t > shot.tScanEnd + 1.6); }
  // sensor, fan, curtain, band
  const c0 = [w.cx, w.cz], ctr = new THREE.Vector3();
  let showFan = false, showCurt = false;
  if (sc.mode === 0) {
    const dx = Math.cos(a), dz = Math.sin(a), px = -dz, pz = dx, s0 = c0[0] * dx + c0[1] * dz, off = spos - s0;
    let cx = c0[0] + dx * off, cz = c0[1] + dz * off; let half = Math.hypot(w.w, w.d) * 0.5;
    if (sc.swath) { cx = sc.swath.x; cz = spos / Math.sin(a); half = sc.swath.w; }
    ctr.set(cx, 0, cz);
    U.uSensor.value.set(cx, shot.sensorAlt, cz);
    const inside = spos > sc.cmin + 2 && spos < sc.cmax - 2 && t < shot.tScanEnd + 0.05;
    showFan = inside; showCurt = inside && shot.curtain > 0;
    if (inside) {
      const arr = fanGeo.attributes.position.array, fw = sc.swath ? sc.swath.w : half * 0.9;
      for (let i = 0; i < FAN_N; i++) { const f = (i / (FAN_N - 1) - 0.5) * 2 * fw; arr[i * 6] = cx; arr[i * 6 + 1] = shot.sensorAlt; arr[i * 6 + 2] = cz; arr[i * 6 + 3] = cx + px * f; arr[i * 6 + 4] = 0; arr[i * 6 + 5] = cz + pz * f; }
      fanGeo.attributes.position.needsUpdate = true;
      curtain.scale.set(sc.swath ? sc.swath.w * 2 : half * 2, shot.curtain, 1); curtain.position.set(cx, shot.curtain / 2, cz); curtain.rotation.set(0, -Math.atan2(pz, px), 0);
      bandHolder.position.set(cx, (shot.win === "plane" ? 31 : 36), cz); bandHolder.rotation.set(0, -Math.atan2(pz, px), 0); band.scale.set(sc.swath ? sc.swath.w * 2 : half * 2, Math.max(2.5, sc.band * 0.6), 1); band.visible = true;
    } else band.visible = false;
  } else if (sc.mode === 1) {
    const total = sc.n * sc.L, pos = clamp(spos, 0, total - 1), j = Math.min(sc.n - 1, Math.floor(pos / sc.L)); let zf = (pos - j * sc.L) / sc.L; if (j % 2) zf = 1 - zf;
    const cx = sc.sx0 + (j + 0.5) * sc.sw, cz = sc.sz0 + zf * sc.L; U.uSensor.value.set(cx, shot.sensorAlt, cz);
    const inside = t < shot.tScanEnd + 0.05; showFan = inside; showCurt = inside;
    if (inside) {
      const arr = fanGeo.attributes.position.array, fw = sc.sw * 0.5;
      for (let i = 0; i < FAN_N; i++) { const f = (i / (FAN_N - 1) - 0.5) * 2 * fw; arr[i * 6] = cx; arr[i * 6 + 1] = shot.sensorAlt; arr[i * 6 + 2] = cz; arr[i * 6 + 3] = cx + f; arr[i * 6 + 4] = 0; arr[i * 6 + 5] = cz; }
      fanGeo.attributes.position.needsUpdate = true;
      curtain.scale.set(sc.sw, shot.curtain, 1); curtain.position.set(cx, shot.curtain / 2, cz); curtain.rotation.set(0, 0, 0);
      bandHolder.position.set(cx, 20, cz); bandHolder.rotation.set(0, 0, 0); band.scale.set(sc.sw, 160, 1); band.visible = true;
    } else band.visible = false;
  } else { U.uSensor.value.set(w.cx, shot.sensorAlt, w.cz); band.visible = false; }
  fan.visible = showFan; curtain.visible = showCurt; curtainMat.uniforms.uA.value = 1;
  // plane
  if (shot.plane && showFan) { planeObj.visible = true; planeObj.position.set(sc.swath.x, shot.sensorAlt, spos / Math.sin(a)); planeObj.rotation.set(0.04, Math.sin(a) < 0 ? Math.PI : 0, 0.07 * Math.sin(t * 0.9)); planeObj.scale.setScalar(shot.plane.scale); planeObj.material.uniforms.uS.value = shot.plane.scale; } else planeObj.visible = false;
  renderer.render(scene, camera);
  // labels and hud
  labelEls.forEach((el) => { el.style.display = "none"; });
  shot.labels.forEach((lb) => {
    const a2 = clamp((t - lb.show) / 0.3); if (a2 <= 0 || t >= shot.t1 - 0.02) return;
    const pos = lb.snapHouse ? snapHouse(lb.snapHouse[0], lb.snapHouse[1]) : lb.pos;   // [x, z, height]
    const p = project(pos[0], pos[2], pos[1]);
    if (p[2] > 1 || p[0] < -60 || p[0] > FW + 60 || p[1] < 60 || p[1] > 1400) return;   // far outside the frame: skip
    p[0] = Math.min(FW - 60, Math.max(60, p[0])); p[1] = Math.min(1240, Math.max(200, p[1]));   // slightly outside the safe band: slide the label into it (it used to be skipped)
    const el = lb.el; el.style.display = "block"; const e = 1 - Math.pow(1 - a2, 3);
    const pill = el.firstChild, pw = pill.offsetWidth, dx = Math.max(0, 44 - (p[0] - pw / 2)) - Math.max(0, (p[0] + pw / 2) - (FW - 44)); pill.style.marginLeft = dx + "px";
    el.style.opacity = e; el.style.left = p[0] + "px"; el.style.top = p[1] + "px"; el.style.setProperty("--lead", (lb.lead || 110) + "px"); el.style.transform = "translate(-50%,0) scale(" + (0.88 + 0.12 * e) + ")";
  });
  document.querySelectorAll(".hudbox").forEach((h) => { h.style.display = "none"; });
  if (shot.hud && t >= shot.hud.show && t < shot.t1 - 0.02) {
    const h = shot.hud, el = h.el, a2 = clamp((t - h.show) / 0.3); el.style.display = "block"; el.style.opacity = 1 - Math.pow(1 - a2, 3); el.style.transform = "translate(-50%," + (14 * (1 - a2)) + "px)";
    let txt = h.text; if (h.count) { const u = clamp((t - h.show) / (h.dur || 2.6)); txt = fmt(h.count * (1 - Math.pow(1 - u, 3))); }
    el.querySelector(".hn").textContent = txt; el.querySelector(".hu").textContent = h.unit || "";
  }
}
function safe(t) { try { frame(t); } catch (e) { const d = document.getElementById("err") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "err" })); d.style.cssText = "position:absolute;left:10px;top:10px;background:#a00;color:#fff;font:20px monospace;padding:8px;z-index:9"; d.textContent = "3D scene error: " + e.message; console.error(e); } }
const ready = (async () => { try { await document.fonts.load('600 56px "Google Sans Flex"'); await document.fonts.load('700 80px "Google Sans Flex"'); await document.fonts.ready; } catch (e) {} })();
(window.__vf = window.__vf || {}).buildReady = Object.assign(window.__vf.buildReady || {}, { cloud: ready });
vfrey.onFrame(safe); ready.then(() => safe(0));
