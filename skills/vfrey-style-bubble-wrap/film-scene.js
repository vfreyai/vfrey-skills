// Molecular bubble wrap: a sheet of glossy pink and blue air pockets in three.js, molecules jostling inside, pops that crumple a pocket
// and send a pressure ring to its neighbours. Every frame is a pure function of t (cells, rings and rods are read from schedule.js).
import * as THREE from "three";
import SCHED from "./schedule.js";
import CFG from "./cfg.json";

const FW = vfrey.frame.width, FH = vfrey.frame.height, UNIT = FW / 1080;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
const io = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

const SC = SCHED.build(vfrey.timing), EV = SC.ev, NC = SC.NC, NR = SC.NR, NCELL = SC.NCELL, END = SC.END;
const R_DOME = 0.44, H_DOME = 0.36;

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false);
renderer.setClearColor(0x0a0d33, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, FW / FH, 0.1, 400);

// ---------------------------------------------------------------- shared GLSL
const GLSL_COMMON = `
precision highp float; precision highp sampler2D;
uniform sampler2D uCell; uniform float uT; uniform vec3 uCam; uniform float uShot;
const float NCG = ${NC}.0;
vec4 cellData(float cell){ float r = floor(cell / NCG); float c = cell - r * NCG; return texelFetch(uCell, ivec2(int(c), int(r)), 0); }
float flat_(float tp, float t){ return smoothstep(0.04, 0.2, t - tp); }
float puff_(float tp, float t){ float a = t - tp; return smoothstep(0.0, 0.045, a) * (1.0 - smoothstep(0.045, 0.16, a)); }
float hash1(float n){ return fract(sin(n * 127.1 + 311.7) * 43758.5453); }
vec2 hash2(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
vec3 floorCol(vec2 p){
  vec2 q = fract(p) - 0.5; float d = length(q);
  vec3 base = mix(vec3(0.03, 0.04, 0.17), vec3(0.12, 0.15, 0.48), smoothstep(-16.0, 12.0, p.y + 0.35 * p.x));
  vec2 g = fract(p * 5.0) - 0.5; base += vec3(0.16, 0.2, 0.5) * smoothstep(0.2, 0.12, length(g)) * 0.7;
  base += vec3(0.4, 0.5, 1.0) * smoothstep(0.04, 0.0, abs(d - 0.485)) * 0.5;
  base += smoothstep(0.5, 0.64, d) * vec3(0.05, 0.06, 0.2);
  return base;
}
float softbox(vec3 r){
  vec3 kd = normalize(vec3(-0.55, 0.55, 0.62)); vec3 u = normalize(cross(vec3(0.0, 0.0, 1.0), kd)); vec3 v = cross(kd, u);
  float d = dot(r, kd); if (d < 0.3) return 0.0;
  vec2 q = vec2(dot(r, u), dot(r, v)) / d;
  float box = smoothstep(0.36, 0.3, abs(q.x)) * smoothstep(0.27, 0.21, abs(q.y));
  float bars = 1.0 - 0.8 * (smoothstep(0.018, 0.004, abs(q.x)) + smoothstep(0.018, 0.004, abs(q.y)));
  return box * bars;
}
float strip(vec3 r){ vec3 kd = normalize(vec3(0.85, 0.1, 0.5)); float d = dot(r, kd); return smoothstep(0.93, 0.975, d) * 0.9; }
`;

// ---------------------------------------------------------------- cell state texture (swapped per shot, a pure function of t)
const cellData = new Float32Array(NCELL * 4);
const cellTex = new THREE.DataTexture(cellData, NC, NR, THREE.RGBAFormat, THREE.FloatType);
cellTex.minFilter = cellTex.magFilter = THREE.NearestFilter; cellTex.needsUpdate = true;
let loadedShot = -1;
function loadShot(k) {
  if (k === loadedShot) return; loadedShot = k; const d = SC.D[k];
  for (let i = 0; i < NCELL; i++) { cellData[i * 4] = d.tp[i]; cellData[i * 4 + 1] = d.wt[i]; cellData[i * 4 + 2] = d.wa[i]; cellData[i * 4 + 3] = d.flag[i]; }
  cellTex.needsUpdate = true;
  // rings and sparks
  const n = Math.min(d.rings.length, RING_MAX); ringMesh.count = n;
  for (let q = 0; q < n; q++) { const r = d.rings[q]; ringAttr.setXYZW(q, r.x, r.y, r.t, r.p); }
  ringAttr.needsUpdate = true;
}
const U = { uCell: { value: cellTex }, uT: { value: 0 }, uCam: { value: new THREE.Vector3() }, uShot: { value: 0 } };

// ---------------------------------------------------------------- floor
const floorMat = new THREE.ShaderMaterial({ uniforms: U, vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: GLSL_COMMON + `varying vec2 vP; void main(){
    vec3 c = floorCol(vP);
    float pool = 0.5 + 0.75 * exp(-pow(length((vP - uCam.xy) * vec2(0.045, 0.03)), 2.0) * 1.0);
    vec3 V = normalize(uCam - vec3(vP, 0.0)); float g = pow(max(dot(reflect(-V, vec3(0,0,1)), normalize(vec3(-0.5, 0.6, 0.62))), 0.0), 40.0) * 0.12;
    gl_FragColor = vec4(c * pool + vec3(0.6, 0.6, 1.0) * g, 1.0); }` });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), floorMat); scene.add(floor);

// ---------------------------------------------------------------- instance bases
const cellPos = new Float32Array(NCELL * 3), cellId = new Float32Array(NCELL * 2), cellIdx = new Float32Array(NCELL);
for (let i = 0; i < NCELL; i++) { const c = i % NC, r = Math.floor(i / NC); cellPos.set([SC.X(c), SC.Y(r), 0], i * 3); cellId[i * 2] = hash(i * 1.37 + 0.5) < 0.5 ? 0 : 1; cellId[i * 2 + 1] = hash(i * 3.11 + 9); cellIdx[i] = i; }
const inst = (arr, n) => new THREE.InstancedBufferAttribute(arr, n);

// ---------------------------------------------------------------- shadows and caustics under every pocket
function quadGeo(s) { const g = new THREE.PlaneGeometry(s, s); return g; }
const shadowMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
  vertexShader: GLSL_COMMON + `attribute float iCell; attribute vec3 iPos; attribute vec2 iId; varying vec2 vQ; varying float vA; varying float vTint; uniform float uMode;
    void main(){ vec4 cd = cellData(iCell); float f = flat_(cd.x, uT); vQ = position.xy; vTint = iId.x; vA = 1.0 - f * 0.9;
      vec3 p = iPos + vec3(position.xy * (1.0 - 0.45 * f), 0.004) + vec3(0.2, -0.24, 0.0) * (1.0 - f);
      gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `precision highp float; varying vec2 vQ; varying float vA; void main(){ float r = length(vQ); float a = (1.0 - smoothstep(0.12, 0.62, r)) * 0.62 * vA; gl_FragColor = vec4(0.0, 0.0, 0.04, a); }` });
const shadowMesh = new THREE.InstancedMesh(quadGeo(1.4), shadowMat, NCELL); shadowMesh.frustumCulled = false; shadowMesh.renderOrder = 1;
shadowMesh.geometry.setAttribute("iCell", inst(cellIdx, 1)); shadowMesh.geometry.setAttribute("iPos", inst(cellPos, 3)); shadowMesh.geometry.setAttribute("iId", inst(cellId, 2)); scene.add(shadowMesh);
const causMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: GLSL_COMMON + `attribute float iCell; attribute vec3 iPos; attribute vec2 iId; varying vec2 vQ; varying float vA; varying float vTint;
    void main(){ vec4 cd = cellData(iCell); float f = flat_(cd.x, uT); vQ = position.xy; vTint = iId.x; vA = 1.0 - f;
      vec3 p = iPos + vec3(position.xy, 0.006) + vec3(0.17, -0.2, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
  fragmentShader: `precision highp float; varying vec2 vQ; varying float vA; varying float vTint; void main(){ float r = length(vQ); float a = pow(1.0 - smoothstep(0.0, 0.3, r), 2.0) * 0.55 * vA;
    vec3 c = vTint > 0.5 ? vec3(1.0, 0.35, 0.62) : vec3(0.3, 0.55, 1.0); gl_FragColor = vec4(c * a + vec3(1.0) * a * 0.25, a); }` });
const causMesh = new THREE.InstancedMesh(quadGeo(0.7), causMat, NCELL); causMesh.frustumCulled = false; causMesh.renderOrder = 2;
causMesh.geometry.setAttribute("iCell", inst(cellIdx, 1)); causMesh.geometry.setAttribute("iPos", inst(cellPos, 3)); causMesh.geometry.setAttribute("iId", inst(cellId, 2)); scene.add(causMesh);

// ---------------------------------------------------------------- molecules inside each pocket (Brownian: sums of sines of different speeds)
const ATOM_GLSL = `
vec3 mol(float seed, float k, float t){
  float m = floor(k * 0.5); float ph = seed * 37.1 + m * 11.7;
  vec2 c = vec2(sin(t * (9.0 + 3.0 * m) + ph) + 0.6 * sin(t * (17.0 + 2.0 * m) + ph * 1.7), cos(t * (7.0 + 4.0 * m) + ph * 0.6) + 0.6 * sin(t * (13.0 + m) + ph * 2.3)) * 0.12;
  float z = 0.11 + 0.07 * (1.0 + sin(t * (8.0 + m) + ph * 1.3));
  if (k < 4.0) { float a = t * (2.5 + m) + ph * 3.0; float s = mod(k, 2.0) * 2.0 - 1.0; c += s * 0.062 * vec2(cos(a), sin(a)); }
  return vec3(c, z);
}
vec3 atomOut(vec3 loc, float seed, float k, float a, float tp){ // ejected when the pocket pops
  vec3 dir = normalize(vec3(hash1(seed * 7.0 + k) - 0.5, hash1(seed * 5.0 + k * 3.0) - 0.5, 0.9));
  return loc + dir * a * 2.2 - vec3(0.0, 0.0, 4.5 * a * a);
}`;
const atomGeo = new THREE.IcosahedronGeometry(1, 1);
const NATOM = 5, atomN = NCELL * NATOM, aCell = new Float32Array(atomN), aK = new Float32Array(atomN);
for (let i = 0; i < NCELL; i++) for (let k = 0; k < NATOM; k++) { aCell[i * NATOM + k] = i; aK[i * NATOM + k] = k; }
const atomMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: GLSL_COMMON + ATOM_GLSL + `attribute float iCell; attribute float iK; varying vec3 vN; varying float vTint; varying float vHide; varying vec3 vWp;
  uniform float uMode;
  void main(){ vec4 cd = cellData(iCell); vec3 cp = vec3(mod(iCell, NCG) - 8.5 + 0.5 * 0.0, floor(iCell / NCG) - 16.5, 0.0); cp.x = mod(iCell, NCG) - 8.5; float seed = hash1(iCell * 1.7);
    vec3 loc = mol(seed, iK, uT); float a = max(uT - cd.x, 0.0); float gone = 1.0 - smoothstep(0.08, 0.42, a); if (uT < cd.x) { gone = 1.0; a = 0.0; }
    vec3 w = cp + (uT >= cd.x ? atomOut(loc, seed, iK, a, cd.x) : loc); float sc = (iK == 4.0 ? 0.038 : 0.048) * (uT >= cd.x ? gone : 1.0);
    vTint = hash1(iCell * 1.37 + 0.5) < 0.5 ? 0.0 : 1.0; if (cd.w == 3.0) vTint = 1.0; if (uMode > 0.5 && cd.w != 3.0) vTint = 0.0;
    vN = normalize(position); vWp = w + position * sc; gl_Position = projectionMatrix * viewMatrix * vec4(w + position * sc, 1.0); }`,
  fragmentShader: `precision highp float; varying vec3 vN; varying float vTint; varying vec3 vWp; uniform vec3 uCam;
    void main(){ vec3 n = normalize(vN); vec3 base = vTint > 0.5 ? vec3(1.0, 0.45, 0.78) : vec3(0.45, 0.72, 1.0); float l = 0.45 + 0.55 * max(dot(n, normalize(vec3(-0.5, 0.6, 0.62))), 0.0);
      vec3 col = base * l + pow(max(dot(n, normalize(vec3(-0.4, 0.5, 0.75))), 0.0), 14.0) * 0.9; gl_FragColor = vec4(col, 1.0); }` });
atomMat.uniforms.uMode = { value: 0 };
const atomMesh = new THREE.InstancedMesh(atomGeo, atomMat, atomN); atomMesh.frustumCulled = false; atomMesh.renderOrder = 8;
atomGeo.setAttribute("iCell", inst(aCell, 1)); atomGeo.setAttribute("iK", inst(aK, 1)); scene.add(atomMesh);
// bonds (two per pocket)
const bondGeo = new THREE.CylinderGeometry(1, 1, 1, 6, 1); const NB = NCELL * 2, bCell = new Float32Array(NB), bM = new Float32Array(NB);
for (let i = 0; i < NCELL; i++) for (let m = 0; m < 2; m++) { bCell[i * 2 + m] = i; bM[i * 2 + m] = m; }
const bondMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: GLSL_COMMON + ATOM_GLSL + `attribute float iCell; attribute float iM; varying vec3 vN; varying float vTint;
  uniform float uMode;
  void main(){ vec4 cd = cellData(iCell); vec3 cp = vec3(mod(iCell, NCG) - 8.5, floor(iCell / NCG) - 16.5, 0.0); float seed = hash1(iCell * 1.7);
    float a = max(uT - cd.x, 0.0); float gone = uT >= cd.x ? 1.0 - smoothstep(0.08, 0.42, a) : 1.0;
    vec3 p0 = mol(seed, iM * 2.0, uT), p1 = mol(seed, iM * 2.0 + 1.0, uT); if (uT >= cd.x) { p0 = atomOut(p0, seed, iM * 2.0, a, cd.x); p1 = atomOut(p1, seed, iM * 2.0 + 1.0, a, cd.x); }
    vec3 mid = cp + 0.5 * (p0 + p1); vec3 dir = p1 - p0; float len = max(length(dir), 1e-4); vec3 y = dir / len; vec3 up = abs(y.z) > 0.9 ? vec3(1, 0, 0) : vec3(0, 0, 1); vec3 x = normalize(cross(up, y)); vec3 z = cross(y, x);
    vec3 w = mid + (x * position.x * 0.016 + y * position.y * len + z * position.z * 0.016) * gone;
    vTint = hash1(iCell * 1.37 + 0.5) < 0.5 ? 0.0 : 1.0; if (cd.w == 3.0) vTint = 1.0; if (uMode > 0.5 && cd.w != 3.0) vTint = 0.0; vN = x * position.x + z * position.z;
    gl_Position = projectionMatrix * viewMatrix * vec4(w, 1.0); }`,
  fragmentShader: `precision highp float; varying vec3 vN; varying float vTint; void main(){ vec3 base = vTint > 0.5 ? vec3(1.0, 0.5, 0.8) : vec3(0.5, 0.75, 1.0); gl_FragColor = vec4(base * (0.6 + 0.3 * normalize(vN).y), 1.0); }` });
bondMat.uniforms.uMode = atomMat.uniforms.uMode;
const bondMesh = new THREE.InstancedMesh(bondGeo, bondMat, NB); bondMesh.frustumCulled = false; bondMesh.renderOrder = 8;
bondGeo.setAttribute("iCell", inst(bCell, 1)); bondGeo.setAttribute("iM", inst(bM, 1)); scene.add(bondMesh);

// ---------------------------------------------------------------- the pockets (domes that crumple when popped)
function domeGeometry() {
  const NS = 40, NRg = 16, pos = [], idxs = [], crump = [], tri = [];
  const vr = []; for (let k = 0; k < 8; k++) vr.push(0.62 + 0.34 * hash(k * 3.7 + 1));
  const polyR = (phi) => { const u = (phi / (Math.PI * 2) + 1) % 1 * 8, k = Math.floor(u) % 8, f = u - Math.floor(u); return lerp(vr[k], vr[(k + 1) % 8], f); };
  const rings = NRg + 1;
  for (let j = 0; j <= NRg + 1; j++) {
    const th = j <= NRg ? (j / NRg) * Math.PI / 2 : Math.PI / 2; const skirt = j > NRg;
    for (let i = 0; i <= NS; i++) {
      const phi = (i / NS) * Math.PI * 2, s = Math.sin(th), z = Math.cos(th);
      let px = s * Math.cos(phi), py = s * Math.sin(phi), pz = z; if (skirt) { px *= 1.13; py *= 1.13; pz = 0; }
      pos.push(px, py, pz);
      const rr = (skirt ? 1.13 : s) * polyR(phi) * R_DOME * 1.0; const ridge = Math.sin(phi * 5 + 1.3) * Math.cos(s * 6.5 + 0.8), rz = 0.012 + 0.055 * s * (0.5 + 0.5 * ridge) + 0.025 * hash(j * 13 + i * 7) * s;
      crump.push(rr * Math.cos(phi), rr * Math.sin(phi), skirt ? 0.004 : rz);
    }
  }
  for (let j = 0; j <= NRg; j++) for (let i = 0; i < NS; i++) { const a = j * (NS + 1) + i, b = a + 1, c = a + NS + 1, d = c + 1; idxs.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idxs);
  const gc = new THREE.BufferGeometry(); gc.setAttribute("position", new THREE.Float32BufferAttribute(crump, 3)); gc.setIndex(idxs); gc.computeVertexNormals();
  g.setAttribute("aCrump", new THREE.Float32BufferAttribute(crump, 3)); g.setAttribute("aCrumpN", gc.getAttribute("normal"));
  return g;
}
const domeGeo = domeGeometry();
domeGeo.setAttribute("iCell", inst(cellIdx, 1)); domeGeo.setAttribute("iPos", inst(cellPos, 3)); domeGeo.setAttribute("iId", inst(cellId, 2));
const domeMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.FrontSide,
  vertexShader: GLSL_COMMON + `attribute vec3 aCrump; attribute vec3 aCrumpN; attribute float iCell; attribute vec3 iPos; attribute vec2 iId; uniform float uMode;
    varying vec3 vW; varying vec3 vN; varying vec3 vL; varying float vF; varying float vHot; varying float vTint; varying float vFlag; varying float vSeed; varying float vOcc; varying float vAge;
    const float RD = ${R_DOME}; const float HD = ${H_DOME};
    void main(){ vec4 cd = cellData(iCell); float f = flat_(cd.x, uT), pf = puff_(cd.x, uT); float seed = iId.y; vSeed = seed;
      vec3 d = vec3(position.x * RD, position.y * RD, position.z * HD); vec3 dn = normalize(vec3(position.x / RD, position.y / RD, position.z / HD));
      float ca = seed * 6.2832, cs = cos(ca), sn = sin(ca); vec3 cr = vec3(aCrump.x * cs - aCrump.y * sn, aCrump.x * sn + aCrump.y * cs, aCrump.z); vec3 crn = vec3(aCrumpN.x * cs - aCrumpN.y * sn, aCrumpN.x * sn + aCrumpN.y * cs, aCrumpN.z);
      vec3 p = mix(d, cr, f); vec3 n = normalize(mix(dn, crn, f));
      p.xy *= 1.0 + 0.1 * pf; p.z *= 1.0 + 0.22 * pf;
      float wa = 0.0; if (uT > cd.y && cd.w != 2.0) { float w = uT - cd.y; wa = cd.z * exp(-w * 7.0) * sin(w * 62.0); }
      p.z *= 1.0 + 0.1 * wa; p.xy += vec2(sin(seed * 40.0), cos(seed * 40.0)) * 0.012 * wa;
      float rec = uT >= cd.x ? exp(-(uT - cd.x) * 2.4) : 0.0; vHot = rec; vAge = uT - cd.x;
      vW = p + iPos; vN = n; vL = d; vF = f; vFlag = cd.w; vOcc = (cd.w == 2.0 && uT >= cd.y) ? 1.0 : (cd.w == 3.0 ? 0.5 : 0.0);
      vTint = iId.x; if (cd.w == 3.0) vTint = 1.0; if (uMode > 0.5 && cd.w != 3.0) vTint = 0.0;
      gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.0); }`,
  fragmentShader: GLSL_COMMON + `varying vec3 vW; varying vec3 vN; varying vec3 vL; varying float vF; varying float vHot; varying float vTint; varying float vFlag; varying float vSeed; varying float vOcc; varying float vAge;
    const float RD = ${R_DOME}; const float HD = ${H_DOME};
    float crackLines(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = hash2(i + g + vSeed * 17.0); float dd = length(g + o - f); if (dd < d1) { d2 = d1; d1 = dd; } else if (dd < d2) d2 = dd; } return 1.0 - smoothstep(0.0, 0.1, d2 - d1); }
    void main(){
      vec3 N = normalize(vN); vec3 V = normalize(uCam - vW); vec3 Lk = normalize(vec3(-0.5, 0.6, 0.62));
      float ndv = max(dot(N, V), 0.0); float fres = pow(1.0 - ndv, 3.0);
      vec3 PINK = vec3(1.0, 0.18, 0.5), BLUE = vec3(0.08, 0.4, 1.0); vec3 tint = vTint > 0.5 ? PINK : BLUE;
      float h = clamp(vL.z / HD, 0.0, 1.0); float rim = length(vL.xy) / RD;
      // refraction: bend the view ray into the pocket and read the floor where it lands (magnified, flipped, tinted)
      vec3 R = refract(-V, N, 0.74); vec3 hit = vW + R * (vW.z / max(-R.z, 0.12)); vec3 refr = floorCol(hit.xy) * tint * 1.5 + tint * 0.12;
      vec3 dome;
      float dif = 0.55 + 0.45 * max(dot(N, Lk), 0.0);
      float sh = smoothstep(-0.5, 0.7, dot(normalize(N.xy + 1e-4), -Lk.xy)) * (1.0 - h) * 0.55;       // deep tint on the side away from the key
      vec3 body = mix(refr, tint * (0.6 + 0.9 * h), 0.62) * dif * (1.0 - sh * 0.5);
      vec3 Rf = reflect(-V, N); float sb = softbox(Rf) * 3.2 + strip(Rf) * 1.2;
      vec3 envc = mix(vec3(0.05, 0.06, 0.2), vec3(0.55) + tint * 0.5, smoothstep(-0.3, 0.9, Rf.y)) * 0.5;
      float spec = pow(max(dot(N, normalize(Lk + V)), 0.0), 220.0) * 4.0;
      dome = body * 1.25 + envc * (0.18 + 1.0 * fres);
      vec3 gloss = vec3(1.0, 0.98, 0.95) * (sb * (0.75 + 0.8 * fres)) + vec3(1.0) * spec + vec3(1.0) * smoothstep(0.9, 1.0, rim) * 0.35 * smoothstep(0.0, 0.3, 1.0 - h) + envc * fres * 0.6;
      float domeA = clamp(0.8 + 0.2 * fres, 0.0, 1.0);
      // crumpled film after the pop
      vec2 cp = vW.xy * 7.0;
      float cr = crackLines(cp * 0.9); float cr2 = crackLines(cp * 2.2 + 5.0);
      bool cream = (vFlag == 1.0 || vFlag == 3.0); vec3 pale = cream ? vec3(1.0, 0.86, 0.22) : mix(vec3(0.46, 0.5, 0.8), tint * 0.95, 0.5);
      vec3 shard = pale * (0.35 + 0.65 * max(dot(N, Lk), 0.0)) * (cream ? 1.0 : 0.7);
      shard += vec3(1.0) * (cr * 0.55 + cr2 * 0.25) * (cream ? 0.7 : 0.5);
      shard += pow(max(dot(N, normalize(Lk + V)), 0.0), 60.0) * 1.1;
      if (vFlag == 1.0) shard = shard * 1.35 + vec3(1.0, 0.85, 0.3) * 0.22 * (0.6 + 0.4 * sin(uT * 8.0 + vSeed * 6.0));
      shard *= 1.0 - 0.28 * smoothstep(0.0, 0.5, rim);
      vec3 hotc = vec3(1.0, 0.25, 0.6) * vHot * 1.8 + vec3(1.0, 0.85, 0.3) * vHot * vHot * 1.2;
      float k = smoothstep(0.15, 0.8, vF);
      vec3 col = mix(dome, shard + hotc * 0.7, k); float a = mix(domeA, 0.95, k);
      // an occupied pocket glows from inside
      if (vOcc > 0.0) { float oc = vOcc > 0.75 ? 1.0 : 0.0; col += oc * vec3(1.0, 0.8, 0.25) * 0.3 * (0.6 + 0.4 * sin(uT * 7.0)) * (1.0 - h * 0.4); col += vec3(1.0, 0.85, 0.3) * (0.3 + 0.5 * oc) * smoothstep(0.74, 0.96, rim) * (1.0 - k); a = max(a, 0.6 * (1.0 - k)); }
      col += vec3(1.0, 0.86, 0.3) * vHot * vHot * 0.5 * (1.0 - k);
      float edge = smoothstep(1.12, 0.96, rim);
      #ifdef GLOSS
      gl_FragColor = vec4(gloss * (1.0 - k) * edge, 1.0);
      #else
      gl_FragColor = vec4(col, a * edge);
      #endif
    }` });
domeMat.uniforms.uMode = atomMat.uniforms.uMode;
const glossMat = domeMat.clone(); glossMat.defines = { GLOSS: 1 }; glossMat.blending = THREE.AdditiveBlending; glossMat.transparent = true; glossMat.depthWrite = false; glossMat.uniforms = domeMat.uniforms;
const glossMesh = new THREE.InstancedMesh(domeGeo, glossMat, NCELL); glossMesh.frustumCulled = false; glossMesh.renderOrder = 9; scene.add(glossMesh);
const domeMesh = new THREE.InstancedMesh(domeGeo, domeMat, NCELL); domeMesh.frustumCulled = false; domeMesh.renderOrder = 6; scene.add(domeMesh);

// ---------------------------------------------------------------- pressure rings and pop flashes (additive, on the film)
const RING_MAX = 700; const ringGeo = new THREE.PlaneGeometry(2, 2); const ringArr = new Float32Array(RING_MAX * 4); const ringAttr = inst(ringArr, 4); ringGeo.setAttribute("iR", ringAttr);
const ringMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: GLSL_COMMON + `attribute vec4 iR; varying vec2 vQ; varying float vAge; varying float vP; varying float vRad;
    void main(){ float age = uT - iR.z; vAge = age; vP = iR.w; float rad = max(age, 0.0) * 5.2; vRad = rad; float size = age < 0.0 || age > 0.85 ? 0.0 : min(rad + 1.1, 5.2); vQ = position.xy * size;
      gl_Position = projectionMatrix * viewMatrix * vec4(iR.xy + vQ, 0.05, 1.0); }`,
  fragmentShader: `precision highp float; varying vec2 vQ; varying float vAge; varying float vP; varying float vRad;
    void main(){ if (vAge < 0.0 || vAge > 0.85) discard; float d = length(vQ); float w = 0.26 + 0.14 * vAge; float ring = exp(-pow((d - vRad) / w, 2.0));
      float al = 0.95 * vP * ring * (1.0 - vAge / 0.85) * smoothstep(0.0, 0.05, vAge);
      float ang = atan(vQ.y, vQ.x); float star = (0.35 + 0.65 * pow(abs(cos(ang * 4.0)), 6.0)); float fl = vAge < 0.18 ? (1.0 - vAge / 0.18) * exp(-d * 2.6) * star * vP : 0.0;
      vec3 c = vec3(1.0, 0.3, 0.62) * al + vec3(1.0, 0.92, 0.6) * fl * 1.5; gl_FragColor = vec4(c, max(al, fl)); }` });
const ringMesh = new THREE.InstancedMesh(ringGeo, ringMat, RING_MAX); ringMesh.frustumCulled = false; ringMesh.renderOrder = 7; ringMesh.count = 0; scene.add(ringMesh);

// ---------------------------------------------------------------- bacteria (yellow capsules) and food, moved on the CPU from closed-form poses
const ROD_MAX = 48, rodGeo = new THREE.CapsuleGeometry(0.075, 0.26, 6, 16); rodGeo.rotateZ(Math.PI / 2);
const rodMat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, vertexShader: `attribute float iTone; varying vec3 vN; varying vec3 vW; varying float vTone; void main(){ vec4 wp = modelMatrix * instanceMatrix * vec4(position, 1.0); vW = wp.xyz; vN = normalize(mat3(modelMatrix * instanceMatrix) * normal); vTone = iTone; gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: `precision highp float; uniform vec3 uCam; varying vec3 vN; varying vec3 vW; varying float vTone; void main(){ vec3 n = normalize(vN); vec3 V = normalize(uCam - vW); float ndv = max(dot(n, V), 0.0); vec3 Lk = normalize(vec3(-0.5, 0.6, 0.62));
    vec3 y = mix(vec3(1.0, 0.55, 0.02), vec3(1.0, 0.93, 0.3), pow(ndv, 0.6)); y = mix(vec3(0.5, 0.42, 0.3), y, vTone); y *= 0.55 + 0.6 * max(dot(n, Lk), 0.0);
    y += vec3(1.0, 0.95, 0.8) * pow(max(dot(n, normalize(Lk + V)), 0.0), 40.0) * 0.8 * vTone; y += vec3(1.0, 0.8, 0.2) * 0.22 * vTone; gl_FragColor = vec4(y, 1.0); }` });
const rodTone = new Float32Array(ROD_MAX).fill(1); const toneAttr = inst(rodTone, 1); rodGeo.setAttribute("iTone", toneAttr);
const rodMesh = new THREE.InstancedMesh(rodGeo, rodMat, ROD_MAX); rodMesh.frustumCulled = false; rodMesh.renderOrder = 8; rodMesh.count = 0; scene.add(rodMesh);
const septGeo = new THREE.TorusGeometry(0.078, 0.018, 8, 20); septGeo.rotateY(Math.PI / 2);
const septMesh = new THREE.InstancedMesh(septGeo, new THREE.MeshBasicMaterial({ color: 0x7a3b00, transparent: true }), ROD_MAX); septMesh.frustumCulled = false; septMesh.renderOrder = 8; septMesh.count = 0; scene.add(septMesh);
const FOOD_MAX = 24, foodMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.03, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }), FOOD_MAX); foodMesh.frustumCulled = false; foodMesh.renderOrder = 8; foodMesh.count = 0; scene.add(foodMesh);
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpP = new THREE.Vector3(), tmpS = new THREE.Vector3(), zAxis = new THREE.Vector3(0, 0, 1);
let rodN = 0, septN = 0;
function putRod(x, y, z, ang, len, wid, tone, sept) {
  if (rodN >= ROD_MAX) return; tmpQ.setFromAxisAngle(zAxis, ang); tmpP.set(x, y, z); tmpS.set(len, wid, wid); tmpM.compose(tmpP, tmpQ, tmpS); rodMesh.setMatrixAt(rodN, tmpM); rodTone[rodN] = tone; rodN++;
  if (sept > 0.02 && septN < ROD_MAX) { tmpS.set(1, wid * (1 - 0.35 * sept), wid * (1 - 0.35 * sept)); tmpM.compose(tmpP, tmpQ, tmpS); septMesh.setMatrixAt(septN, tmpM); septN++; }
}
const cellXY = (c, r) => [SC.X(c), SC.Y(r)];
const FOODS = []; { const r = rng(5); for (let i = 0; i < 14; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.3; FOODS.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, z: 0.06 + r() * 0.1 }); } }
const PACK = []; { // packed rods for the "food runs out" pocket, generated by seeded rejection
  const r = rng(11); const rods = [];
  for (let tries = 0; tries < 4000 && rods.length < 13; tries++) { const a = r() * 6.28, d = Math.sqrt(r()) * 0.27, ang = r() * 3.1416, L = 0.15; const x = Math.cos(a) * d, y = Math.sin(a) * d;
    let ok = Math.hypot(x, y) + L * 0.9 < 0.37; for (const q of rods) if (Math.hypot(q.x - x, q.y - y) < 0.145) ok = false; if (ok) rods.push({ x, y, ang }); }
  rods.forEach((q, k) => { q.born = [0, 0.7, 0.7, 1.4, 1.4, 1.4, 1.4, 2.1, 2.1, 2.1, 2.1, 2.1, 2.1][k]; PACK.push(q); });
}
function updateRods(t, k) {
  rodN = 0; septN = 0; foodMesh.count = 0;
  if (k === 1) { // macro: one rod grows and splits in two
    const m = EV.macro, [cx, cy] = cellXY(m.cell % NC, Math.floor(m.cell / NC)), ts = EV.split1, drift = Math.sin(t * 0.9) * 0.05;
    const ang0 = 0.5 + 0.12 * Math.sin(t * 1.3);
    if (t < ts) { const g = io((t - (ts - 2.4)) / 2.4), len = 1 + 0.95 * g, wob = 0.03 * Math.sin(t * 5); const sc = 0.9 + 0.1 * out3((t - m.appear) / 0.4);
      putRod(cx + wob, cy + drift * 0.4, 0.15, ang0, len * sc, sc, 1, sm(0.35, 1, g) * 0.9); }
    else { const a = t - ts, e = out3(a / 0.9), sep = 0.115 * e + 0.04 * Math.sin(a * 2.2) * (1 - e); for (const s of [-1, 1]) { const ang = ang0 + s * 0.35 * e * (1 - 0.4 * sm(1, 3, a)) + 0.12 * Math.sin(a * 1.7 + s); const len = lerp(1.9, 1.0, e) * (1.0) + 0.03 * Math.sin(a * 6 + s);
      putRod(cx + Math.cos(ang0) * sep * s * 1.8 + 0.04 * s * e, cy + Math.sin(ang0) * sep * s * 1.8 + drift * 0.4, 0.15, ang, len, 1, 1, 0); } }
  } else if (k === 2) { // the tree of doublings
    const T = EV.tree; T.nodes.forEach((n) => { const own = cellXY(n.c, n.r), par = n.parent >= 0 ? T.nodes[n.parent] : null; let x = own[0], y = own[1], z = 0.14, tt = t;
      if (par) { if (t < n.start) return; const pp = cellXY(par.c, par.r), u = io((t - n.start) / T.T); const side = n.j % 2 ? 1 : -1; x = lerp(pp[0], own[0], u); y = lerp(pp[1], own[1], u); z = 0.14 + 0.9 * Math.sin(Math.PI * u) * (1 - 0.0); x += side * 0.12 * (1 - u); }
      else if (t < n.born) return;
      const ang = par ? lerp(0.5 + n.id, 0.0, 0) + 0.3 * Math.sin(t * 2 + n.id) : 0.5 + 0.12 * Math.sin(t * 1.3);
      if (n.div != null) { if (t >= n.div) return; const g = io((t - (n.div - 0.7)) / 0.7); putRod(x, y, z, ang, (1 + 0.9 * g) * 1.7, 1.6, 1, sm(0.4, 1, g) * 0.9); }
      else putRod(x + 0.03 * Math.sin(t * 6 + n.id * 2), y + 0.03 * Math.cos(t * 5 + n.id), z, ang, 1.7, 1.6, 1, 0);
    });
  } else if (k === 5) { // packed pocket; food runs out
    const e = EV.s5, [cx, cy] = cellXY(EV.macro.cell % NC, Math.floor(EV.macro.cell / NC)), tt = t - e.t0; const starved = sm(e.runs, e.out + 0.6, t);
    PACK.forEach((q, i) => { if (tt < q.born) return; const sc = out3((tt - q.born) / 0.35); const jit = 0.012 * Math.sin(t * 4 + i * 2.1) * (1 - starved); const tone = 1 - 0.75 * starved;
      putRod(cx + q.x * 1.0 + jit, cy + q.y + jit * 0.7, 0.12 + 0.02 * (i % 3), q.ang + 0.08 * Math.sin(t * 1.5 + i) * (1 - starved), 0.55 * sc, 0.62 * sc, tone, 0); });
    // food crumbs: eaten one by one after the word "food"
    let n = 0; FOODS.forEach((f, i) => { const t0 = e.food + i * 0.17; if (t < t0 + 0.55 && tt > 0.2) { const u = clamp((t - t0) / 0.55); const q = PACK[i % PACK.length]; const x = lerp(f.x + 0.012 * Math.sin(t * 6 + i), q.x, io(u)), y = lerp(f.y + 0.012 * Math.cos(t * 5 + i), q.y, io(u)); const s = 1 - sm(0.6, 1, u);
      tmpP.set(cx + x, cy + y, f.z); tmpS.set(s, s, s); tmpQ.identity(); tmpM.compose(tmpP, tmpQ, tmpS); foodMesh.setMatrixAt(n++, tmpM); } });
    foodMesh.count = n; foodMesh.instanceMatrix.needsUpdate = true;
  }
  rodMesh.count = rodN; septMesh.count = septN; rodMesh.instanceMatrix.needsUpdate = true; septMesh.instanceMatrix.needsUpdate = true; toneAttr.needsUpdate = true;
}

// ---------------------------------------------------------------- cameras: five held set-ups, hard cuts, no moves inside a shot
const CAMS = CFG.cams;
function setCam(k) {
  const c = CAMS[k], az = c.az * Math.PI / 180, el = c.el * Math.PI / 180;
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), -Math.cos(az) * Math.cos(el), Math.sin(el));
  camera.fov = c.fov; camera.setViewOffset(FW, FH, 0, (c.shift == null ? 0.17 : c.shift) * FH, FW, FH); camera.position.set(c.x + dir.x * c.d, c.y + dir.y * c.d, (c.z || 0) + dir.z * c.d);
  camera.up.set(c.upx || 0, c.upy == null ? (c.el > 80 ? 1 : 0) : c.upy, c.upz == null ? (c.el > 80 ? 0 : 1) : c.upz); camera.lookAt(c.x, c.y, c.z || 0); camera.updateMatrixWorld();
  U.uCam.value.copy(camera.position);
}
const proj = (x, y, z) => { const v = new THREE.Vector3(x, y, z || 0).project(camera); return [(v.x * 0.5 + 0.5) * FW, (-v.y * 0.5 + 0.5) * FH]; };

// ---------------------------------------------------------------- overlay (DOM): combo board, chips, clock, big number card
const root = document.getElementById("root");
const mk = (cls, parent) => { const d = document.createElement("div"); d.className = cls; (parent || root).appendChild(d); return d; };
const combo = mk("combo"), chipEls = [mk("chip"), mk("chip"), mk("chip"), mk("chip"), mk("chip")], popEl = mk("pop"), card = mk("card"), clock = mk("clock"), bar = mk("bar");
const place = (el, x, y, o, sc) => { el.style.opacity = o.toFixed(3); el.style.transform = "translate(-50%,-50%) translateY(" + ((1 - o) * 16 * UNIT).toFixed(1) + "px) scale(" + (sc || 1).toFixed(3) + ")"; el.style.left = x.toFixed(1) + "px"; el.style.top = y.toFixed(1) + "px"; };
const setT = (el, html) => { if (el.__h !== html) { el.innerHTML = html; el.__h = html; } };
function clockSvg(frac, label) { const R = 78, C = 2 * Math.PI * R; return `<svg viewBox="0 0 200 200" width="${230 * UNIT}" height="${230 * UNIT}"><circle cx="100" cy="100" r="92" fill="#1D2160" stroke="#FFD23F" stroke-width="8"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="#3A4096" stroke-width="16"/><circle cx="100" cy="100" r="${R}" fill="none" stroke="#FF4F9E" stroke-width="16" stroke-linecap="round" stroke-dasharray="${(C * frac).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 100 100)"/><text x="100" y="${label.length > 3 ? 112 : 114}" text-anchor="middle" font-family="Titan One" font-size="${label.length > 3 ? 34 : 54}" fill="#FFFFFF">${label}</text></svg>`; }

const CAP_TOP = 0.76; // the caption band starts here (share of frame height); nothing important below it except scene content
function overlay(t, k) {
  const u = UNIT;
  // combo board
  let cv = SC.comboAt(k, t), showCombo = [0, 2, 3, 4, 6].includes(k) && cv > 0;
  combo.style.right = k === 2 ? "auto" : ""; combo.style.left = k === 2 ? "5.5%" : ""; combo.style.transformOrigin = k === 2 ? "0% 50%" : "100% 50%";
  if (showCombo) { setT(combo, `COMBO <b>x${cv}</b>`); combo.style.opacity = "1"; combo.style.transform = "scale(" + (1 + 0.14 * Math.exp(-((t * 7) % 1 === 0 ? 0 : 0))).toFixed(3) + ")"; } else combo.style.opacity = "0";
  // bump the board on each new value
  if (showCombo) { let last = -9; const arr = k === 0 || k === 2 ? SC.D[k].combo.map((c) => c.t) : SC.D[k].pops.map((p) => p.t); for (const q of arr) if (t >= q && q > last) last = q; const b = Math.exp(-(t - last) * 9); combo.style.transform = "scale(" + (1 + 0.16 * b).toFixed(3) + ")"; }
  chipEls.forEach((c) => { c.style.opacity = "0"; }); popEl.style.opacity = "0"; card.style.opacity = "0"; clock.style.opacity = "0"; bar.style.opacity = "0";
  const fade = (a, b2) => sm(a, a + 0.22, t) * (1 - sm(b2 - 0.2, b2, t));
  const sh = SC.shots[k];
  if (k === 0) { const o = fade(0.02, 1.0); if (o > 0) { const p = proj(0.5, 0.5, 0.4); setT(popEl, "POP!"); place(popEl, p[0], p[1] - 150 * u, o, 0.7 + 0.5 * out3((t - 0.05) / 0.2)); } }
  if (k === 1) {
    const o1 = fade(EV.ecoli - 0.3, sh.t1); setT(chipEls[0], "E. coli"); place(chipEls[0], FW * 0.27, FH * 0.14, o1);
    const o2 = fade(EV.broth - 0.2, sh.t1); setT(chipEls[1], "rich broth, body heat"); place(chipEls[1], FW * 0.5, FH * 0.585, o2);
    const frac = clamp((t - (EV.twenty1 - 0.2)) / Math.max(0.5, EV.split1 + 0.6 - (EV.twenty1 - 0.2))), o3 = fade(EV.twenty1 - 0.3, sh.t1); setT(clock, clockSvg(frac, "20 min")); place(clock, FW * 0.8, FH * 0.17, o3);
  }
  if (k === 2) { const T = EV.tree; const rows = [24.5, 21.5, 18.5]; const lab = [["20 min", "2"], ["40 min", "4"], ["60 min", "8"]];
    for (let g = 0; g < 3; g++) { const tg = T.div[g] + T.T * 0.6; const o = sm(tg, tg + 0.25, t); const p = proj(0.5, SC.Y(rows[g]), 0); setT(chipEls[g], `${lab[g][0]} <b>= ${lab[g][1]} cells</b>`); place(chipEls[g], FW * 0.5, p[1], o, 0.9 + 0.1 * out3((t - tg) / 0.3)); } }
  if (k === 3) { const o2 = sm(EV.hours3 - 0.3, EV.hours3, t), o3 = sm(EV.three3 - 0.2, EV.three3 + 0.1, t);
    setT(chipEls[0], o3 > 0.5 ? "24 hours x 3 doublings" : "24 hours"); place(chipEls[0], FW * 0.5, FH * 0.605, o2, 1);
  }
  if (k === 4) { const o = sm(EV.four47 - 0.3, EV.four47 + 0.1, t); setT(card, `<small>one cell becomes about</small><b>4.7 sextillion</b>`); place(card, FW * 0.5, FH * 0.27, o, 0.92 + 0.08 * out3((t - EV.four47 + 0.3) / 0.4));
    const o2 = sm(EV.seventy2 - 0.2, EV.seventy2 + 0.1, t) * (1 - sm(EV.four47 - 0.5, EV.four47 - 0.3, t)); setT(chipEls[0], "doubled 72 times"); place(chipEls[0], FW * 0.5, FH * 0.57, o2); }
  if (k === 5) { const e = EV.s5; const o = sm(e.food - 0.3, e.food, t) * 1; setT(chipEls[0], "food"); place(chipEls[0], FW * 0.5, FH * 0.545, o);
    const left = 1 - sm(e.food + 0.1, e.food + 14 * 0.17 + 0.3, t); bar.innerHTML = `<i style="width:${(left * 100).toFixed(1)}%"></i>`; place(bar, FW * 0.5, FH * 0.605, o * (1 - sm(e.out + 0.2, e.out + 0.4, t)), 1);
    const o2 = sm(e.out + 0.3, e.out + 0.6, t); setT(chipEls[1], "no food, no growth"); place(chipEls[1], FW * 0.5, FH * 0.605, o2); }
  if (k === 6) { const o = sm(EV.s6.day - 0.3, EV.s6.day, t); setT(chipEls[0], "doublings in one day"); place(chipEls[0], FW * 0.5, FH * 0.635, o); }
}

// ---------------------------------------------------------------- frame
function render(t) {
  const s = SC.shotAt(t), k = s.k; loadShot(k); setCam(k); U.uT.value = t; U.uShot.value = k; atomMat.uniforms.uMode.value = (k === 3 || k === 6) ? 1 : 0;
  updateRods(t, k); overlay(t, k); renderer.render(scene, camera);
}
const safe = (t) => { try { render(t); } catch (e) { document.body.insertAdjacentHTML("beforeend", "<pre style='position:absolute;left:0;top:0;color:#f66;font:14px monospace;background:#000;z-index:9'>" + (e && e.stack || e) + "</pre>"); throw e; } };
vfrey.onFrame(safe); safe(0);
