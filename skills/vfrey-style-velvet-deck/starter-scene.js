// Velvet Deck: three lithograph cards on deep red velvet beside a candle. Every frame is a pure function of t.
import * as THREE from "three";
import { paintAll, paintTag } from "./deck.js";
import { build, shotAt } from "./schedule.js";
import CFG from "./cfg.json";

const FW = vfrey.frame.width, FH = vfrey.frame.height, T = vfrey.timing.durationSec, DRAFT = vfrey.draft === true;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const io = (x) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(x));
const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
function hash2(x, y, s) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
// periodic value noise (tiles every px, py cells) so the velvet never shows a seam
function pn(x, y, px, py, s) { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); const h = (a, b) => hash2(((a % px) + px) % px, ((b % py) + py) % py, s); return lerp(lerp(h(xi, yi), h(xi + 1, yi), ux), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), ux), uy); }
function n1(t, s) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash2(i, 7, s), hash2(i + 1, 7, s), u); }

const PLAN = build(vfrey.timing, CFG);

// ---------------------------------------------------------------- renderer, scene
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#0b0304");
scene.fog = new THREE.Fog("#0b0304", 55, 120);

// warm room for the gilt to reflect: dark, with one hot blob where the candle is
{ const es = new THREE.Scene(); es.add(new THREE.Mesh(new THREE.SphereGeometry(80, 24, 16), new THREE.MeshBasicMaterial({ color: "#1d0c08", side: THREE.BackSide })));
  const blob = (x, y, z, r, c) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), new THREE.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); es.add(m); };
  blob(-38, 34, -4, 7, new THREE.Color(9, 4.6, 1.6)); blob(-30, 22, 20, 5, new THREE.Color(2.4, 1.1, 0.4)); blob(30, 40, 10, 9, new THREE.Color(0.7, 0.3, 0.14)); blob(0, 30, -50, 12, new THREE.Color(0.5, 0.22, 0.1)); { const st = new THREE.Mesh(new THREE.PlaneGeometry(5, 34), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 3.4, 1.4), side: THREE.DoubleSide })); st.position.set(-3, 28, 56); st.rotation.x = 0.4; es.add(st); const p = new THREE.Mesh(new THREE.PlaneGeometry(70, 30), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 0.72, 0.3), side: THREE.DoubleSide })); p.position.set(-6, 30, 58); p.rotation.x = 0.4; es.add(p); }
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(es, 0.02).texture; scene.environmentIntensity = 0.85; }

// the candle's light
const CX = -12.5, CZ = -9, FY = 12.4;
const spot = new THREE.SpotLight("#FF8E5C", 1, 0, 1.05, 1.0, 1.9); spot.castShadow = true;
spot.shadow.mapSize.set(DRAFT ? 1024 : 2048, DRAFT ? 1024 : 2048); spot.shadow.camera.near = 6; spot.shadow.camera.far = 90; spot.shadow.bias = -0.0006; spot.shadow.normalBias = 0.04; spot.shadow.radius = 7; spot.shadow.blurSamples = 16;
spot.target.position.set(1, 0, 3); scene.add(spot, spot.target);
const fill = new THREE.PointLight("#FF8A48", 1, 0, 2); scene.add(fill);
const amb = new THREE.HemisphereLight("#6A2A22", "#12040A", 0.22); scene.add(amb);
const front = new THREE.PointLight("#FFD6A8", 0, 0, 1.4); scene.add(front); // a faint hero fill on lifted cards

// ---------------------------------------------------------------- velvet table
function canvasTex(cv, srgb = true, rep = 1) { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
function velvetMaps() {
  const N = 1024, c = document.createElement("canvas"); c.width = c.height = N; const x = c.getContext("2d"), img = x.createImageData(N, N), d = img.data;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const big = pn(i / 170, j / 170, 6, 6, 3) - 0.5, nap = pn(i / 26, j / 7, 40, 146, 5) - 0.5, fine = hash2(i, j, 9) - 0.5, o = (j * N + i) * 4;
    const brush = pn(i / 120, j / 34, 8, 30, 11) - 0.5, k = 1 + 0.42 * big + 0.38 * nap + 0.30 * brush + 0.18 * fine;   // nap strokes and brushed patches: the pile reads as velvet, not satin, from above
    d[o] = clamp(82 * k, 0, 255); d[o + 1] = clamp(5 * k, 0, 255); d[o + 2] = clamp(12 * k, 0, 255); d[o + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  const M = 512, b = document.createElement("canvas"); b.width = b.height = M; const y = b.getContext("2d"), bi = y.createImageData(M, M), bd = bi.data;
  for (let j = 0; j < M; j++) for (let i = 0; i < M; i++) { const v = 0.5 * hash2(i, j, 21) + 0.3 * pn(i / 3, j / 1.5, 170, 340, 23) + 0.2 * pn(i / 11, j / 11, 46, 46, 24); const o = (j * M + i) * 4; bd[o] = bd[o + 1] = bd[o + 2] = v * 255; bd[o + 3] = 255; }
  y.putImageData(bi, 0, 0);
  return { color: canvasTex(c, true, 3), bump: canvasTex(b, false, 26) };
}
const VM = velvetMaps();
const velvetMat = new THREE.MeshPhysicalMaterial({ color: "#ffffff", map: VM.color, bumpMap: VM.bump, bumpScale: 2.2, roughness: 0.95, metalness: 0, sheen: 0.4, sheenColor: new THREE.Color("#D8452A"), sheenRoughness: 0.5, envMapIntensity: 0.25 });
{ const g = new THREE.PlaneGeometry(150, 150, DRAFT ? 120 : 300, DRAFT ? 120 : 300); g.rotateX(-Math.PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const dx = Math.max(0, Math.abs(x) - 15), dz = Math.max(0, Math.abs(z) - 10), dist = Math.hypot(dx, dz), a = sm(0, 22, dist) * 0.5;
    const f = Math.sin(x * 0.21 + 1.3) * Math.sin(z * 0.17 + 0.4) + 0.55 * Math.sin(x * 0.43 - z * 0.31 + 2.0) + 0.3 * Math.sin(z * 0.7 + x * 0.12);
    p.setY(i, a * f * 0.55); }
  g.computeVertexNormals(); const table = new THREE.Mesh(g, velvetMat); table.receiveShadow = true; scene.add(table); }

{ const g = new THREE.PlaneGeometry(260, 110, 360, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 0.33) * 2.6 + Math.sin(x * 0.91 + 1) * 0.8 + Math.sin(x * 0.12) * 4); } g.computeVertexNormals();
  const cm = new THREE.MeshPhysicalMaterial({ color: "#6B1218", roughness: 0.95, sheen: 0.6, sheenColor: new THREE.Color("#B8341F"), sheenRoughness: 0.5, map: VM.color, bumpMap: VM.bump, bumpScale: 0.8, envMapIntensity: 0.1 });
  const cur = new THREE.Mesh(g, cm); cur.position.set(0, 46, -52); cur.receiveShadow = true; scene.add(cur); }
// ---------------------------------------------------------------- the candle
const flame = new THREE.Group(); scene.add(flame); const candleParts = [];
{ const wax = document.createElement("canvas"); wax.width = 256; wax.height = 512; const x = wax.getContext("2d"), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#fff0c8"); g.addColorStop(0.15, "#efdcae"); g.addColorStop(1, "#cdb27c"); x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  const r = rng(5); x.globalAlpha = 0.3; for (let i = 0; i < 14; i++) { const px = r() * 256, len = 50 + r() * 190; x.fillStyle = "#fffbe8"; x.fillRect(px, 0, 6 + r() * 8, len); x.beginPath(); x.arc(px + 4, len, 7, 0, 6.28); x.fill(); } x.globalAlpha = 1;
  const em = document.createElement("canvas"); em.width = 4; em.height = 64; const e = em.getContext("2d"), eg = e.createLinearGradient(0, 0, 0, 64); eg.addColorStop(0, "#ffb870"); eg.addColorStop(0.28, "#5a2c10"); eg.addColorStop(1, "#000"); e.fillStyle = eg; e.fillRect(0, 0, 4, 64);
  const mat = new THREE.MeshStandardMaterial({ map: canvasTex(wax, true), emissive: "#ffffff", emissiveMap: canvasTex(em, true), emissiveIntensity: 0.8, roughness: 0.55, envMapIntensity: 0.4 });
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 10.4, 40, 1), mat); candle.position.set(CX, 6.0, CZ); candle.castShadow = false; candle.receiveShadow = false; scene.add(candle); candleParts.push(candle);
  const pts = [[0.01, 0], [4.2, 0], [4.9, 0.5], [5.2, 1.3], [4.8, 1.0], [4.2, 0.6], [2.4, 0.7], [0.01, 0.7]].map((p) => new THREE.Vector2(p[0], p[1]));
  const dish = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: "#B88A38", metalness: 1, roughness: 0.32, side: THREE.DoubleSide })); dish.position.set(CX, 0.05, CZ); scene.add(dish); candleParts.push(dish);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 6), new THREE.MeshBasicMaterial({ color: "#1a0e08" })); wick.position.set(CX, 11.35, CZ); scene.add(wick); candleParts.push(wick);
  const FSH = `varying vec2 vUv; uniform float uT, uI, uSeed;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
  void main(){ vec2 q = vUv; float y = q.y; float x = (q.x-0.5)*2.0;
    float w = 0.52*pow(1.0-y,1.15)*sqrt(smoothstep(0.0,0.30,y)) + 0.015;
    x += (n(vec2(y*3.0-uT*5.2, uSeed))-0.5)*0.55*y + sin(y*5.0+uT*9.0+uSeed)*0.07*y;
    float d = abs(x)/w; float body = 1.0-smoothstep(0.55,1.0,d); body *= smoothstep(1.0,0.78,y);
    float core = (1.0-smoothstep(0.0,0.62,d))*smoothstep(0.78,0.05,y);
    vec3 col = mix(vec3(1.0,0.36,0.06), vec3(1.0,0.78,0.30), core); col = mix(col, vec3(1.0,0.97,0.82), core*core*0.8);
    float blue = smoothstep(0.2,0.0,y)*(1.0-smoothstep(0.0,0.7,d)); col = mix(col, vec3(0.25,0.45,1.0), blue*0.7);
    float a = body*(0.55+0.5*core)*uI; gl_FragColor = vec4(col*a*1.25, a); }`;
  const fm = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uI: { value: 1 }, uSeed: { value: 3.7 } }, vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }", fragmentShader: FSH, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 5.0), fm); fl.geometry.translate(0, 2.2, 0); fl.userData.mat = fm; flame.add(fl); flame.userData.fl = fl;
  const gc = document.createElement("canvas"); gc.width = gc.height = 128; const gx = gc.getContext("2d"), gr = gx.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,170,80,0.7)"); gr.addColorStop(0.25, "rgba(255,120,40,0.28)"); gr.addColorStop(1, "rgba(255,80,20,0)"); gx.fillStyle = gr; gx.fillRect(0, 0, 128, 128);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.MeshBasicMaterial({ map: canvasTex(gc, true), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); glow.position.y = 2; flame.add(glow); flame.userData.glow = glow; }
flame.position.set(CX, FY - 0.6, CZ);

// dust motes drifting in the light
const MOTES = 70, moteBase = []; { const r = rng(11); for (let i = 0; i < MOTES; i++) moteBase.push([-22 + r() * 40, 2 + r() * 26, -14 + r() * 28, r() * 6.28, 0.3 + r() * 0.7]); }
const moteGeo = new THREE.BufferGeometry(); moteGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MOTES * 3), 3));
const dotc = document.createElement("canvas"); dotc.width = dotc.height = 32; { const x = dotc.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }
const motes = new THREE.Points(moteGeo, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(dotc), color: "#FFC98A", size: 0.4, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true })); scene.add(motes);

// ---------------------------------------------------------------- cards
const CWD = 7, CHT = 12, R = 0.4;
function rrShape(w, h, r) { const s = new THREE.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; }
const bendZ = (x, y) => 0.34 * Math.pow(x / (CWD / 2), 2) + 0.16 * Math.pow(y / (CHT / 2), 2) - 0.05 * (x / (CWD / 2)) * (y / (CHT / 2));
function faceGeo() { const g = new THREE.PlaneGeometry(CWD, CHT, 14, 24), p = g.attributes.position; const flat = new Float32Array(p.array.length), fn = new Float32Array(p.array.length); for (let i = 0; i < p.count; i++) { flat[i * 3] = p.getX(i); flat[i * 3 + 1] = p.getY(i); flat[i * 3 + 2] = 0; fn[i * 3 + 2] = 1; p.setZ(i, bendZ(p.getX(i), p.getY(i))); } g.computeVertexNormals(); g.morphAttributes.position = [new THREE.Float32BufferAttribute(flat, 3)]; g.morphAttributes.normal = [new THREE.Float32BufferAttribute(fn, 3)]; return g; }
const gfFront = faceGeo(), gfBack = faceGeo();
const roundMask = (() => { const c = document.createElement("canvas"); c.width = 256; c.height = 448; const x = c.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 256, 448); x.fillStyle = "#fff"; x.beginPath(); x.roundRect(1, 1, 254, 446, 15); x.fill(); const t = new THREE.CanvasTexture(c); return t; })();
// the gilt edge: a thin ribbon that follows the card's rounded outline and its bend
const edgeGeo = (() => { const pts = [], hw = CWD / 2 - 0.02, hh = CHT / 2 - 0.02, r = R; const arc = (cx, cy, a0) => { for (let i = 0; i <= 5; i++) { const a = a0 + i * Math.PI / 10; pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } };
  arc(hw - r, hh - r, 0); arc(-hw + r, hh - r, Math.PI / 2); arc(-hw + r, -hh + r, Math.PI); arc(hw - r, -hh + r, Math.PI * 1.5);
  const sub = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.8)); for (let j = 0; j < n; j++) sub.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); }
  const pos = [], idx = [], nor = []; sub.forEach((p, i) => { const z = bendZ(p[0], p[1]), nx = p[0] > hw - r ? 1 : p[0] < -hw + r ? -1 : 0, ny = p[1] > hh - r ? 1 : p[1] < -hh + r ? -1 : 0, L = Math.hypot(nx, ny) || 1; pos.push(p[0], p[1], z + 0.032, p[0], p[1], z - 0.032); nor.push(nx / L, ny / L, 0, nx / L, ny / L, 0); const j = (i + 1) % sub.length; idx.push(2 * i, 2 * j, 2 * i + 1, 2 * j, 2 * j + 1, 2 * i + 1); });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); const fp = pos.slice(); for (let i = 0; i < fp.length; i += 6) { fp[i + 2] = 0.032; fp[i + 5] = -0.032; } g.morphAttributes.position = [new THREE.Float32BufferAttribute(fp, 3)]; g.morphAttributes.normal = [new THREE.Float32BufferAttribute(nor.slice(), 3)]; return g; })();
const goldEdge = new THREE.MeshStandardMaterial({ color: "#E8B54A", metalness: 1, roughness: 0.22, envMapIntensity: 1.8 });
const faceMat = (tex, orm) => new THREE.MeshPhysicalMaterial({ map: tex, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, envMapIntensity: 1.3, bumpMap: tex, bumpScale: 0.25, side: THREE.FrontSide });
const ART = { tex: {} }; const slotCards = []; let backTex;
function mkCard() {
  const grp = new THREE.Group();
  const front = new THREE.Mesh(gfFront, new THREE.MeshPhysicalMaterial({ roughness: 0.85, metalness: 0 })); front.position.z = 0.031;
  const back = new THREE.Mesh(gfBack, new THREE.MeshPhysicalMaterial({ roughness: 0.85, metalness: 0, side: THREE.BackSide })); back.position.z = -0.031;
  const edge = new THREE.Mesh(edgeGeo, goldEdge);
  const sh = new THREE.Mesh(new THREE.BoxGeometry(CWD - 0.3, CHT - 0.3, 0.07), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); sh.castShadow = true; sh.position.z = 0.1;
  [front, back, edge].forEach((m) => { m.receiveShadow = true; });
  grp.add(front, back, edge, sh); grp.userData = { front, back, edge }; scene.add(grp); return grp;
}
for (let i = 0; i < 3; i++) slotCards.push(mkCard());
const texFrom = (cv, srgb) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const matFor = (art) => new THREE.MeshPhysicalMaterial({ map: texFrom(art.color, true), roughnessMap: texFrom(art.orm, false), metalnessMap: texFrom(art.orm, false), roughness: 1, metalness: 1, envMapIntensity: 1.25, bumpMap: texFrom(art.color, true), bumpScale: 0.35, alphaMap: roundMask, alphaTest: 0.5 });

// tag
const tagMesh = (() => { const sh = new THREE.Shape(), w = 16.6, h = 9.3; sh.moveTo(-w / 2 + 2.2, -h / 2); sh.lineTo(w / 2, -h / 2); sh.lineTo(w / 2, h / 2); sh.lineTo(-w / 2 + 2.2, h / 2); sh.lineTo(-w / 2, h / 2 - 2.2); sh.lineTo(-w / 2, -h / 2 + 2.2); sh.closePath();
  const g = new THREE.ShapeGeometry(sh), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 })); m.rotation.x = -Math.PI / 2; m.castShadow = true; m.receiveShadow = true;
  const ex = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: "#D9CFB4", roughness: 0.9 })); ex.position.z = -0.052; ex.castShadow = true; m.add(ex);
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-w / 2 + 1.8, 0, 0.1), new THREE.Vector3(-w / 2 - 2, 1.2, 0.2), new THREE.Vector3(-w / 2 - 5, -0.6, 0.15), new THREE.Vector3(-w / 2 - 9, 0.8, 0.12)]), 24, 0.09, 6), new THREE.MeshStandardMaterial({ color: "#8E1E1E", roughness: 0.8 })); m.add(cord);
  scene.add(m); m.visible = false; return m; })();

// painting happens once fonts are in; the render is held until then
const ready = (async () => {
  await document.fonts.load('800 100px "Playfair Display"'); await document.fonts.load('700 100px "Playfair Display"'); await document.fonts.ready;
  const A = paintAll(); backTex = matFor(A.back);
  for (const k of Object.keys(A)) if (k !== "back") ART.tex[k] = matFor(A[k]);
  slotCards.forEach((g) => { g.userData.back.material = backTex.clone(); g.userData.back.material.side = THREE.BackSide; g.userData.front.material = ART.tex.italy || ART.tex[Object.keys(ART.tex)[0]]; });
  const tc = paintTag(CFG.tag); const tt = new THREE.CanvasTexture(tc); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8; tagMesh.material.map = tt; tagMesh.material.needsUpdate = true;
})();
(window.__vf = window.__vf || {}); (window.__vf.buildReady = window.__vf.buildReady || {}).deck = ready;

// ---------------------------------------------------------------- cameras and hero poses
const cam = new THREE.PerspectiveCamera(38, FW / FH, 0.5, 400);
const SLOT_X = [-7.7, 0, 7.7], SLOT_Z = [0.35, 0, -0.25], SLOT_YAW = [0.035, 0, -0.03];
const DEG = Math.PI / 180, V = (x, y, z) => new THREE.Vector3(x, y, z);
const qx = (a) => new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), a), qy = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), a), qz = (a) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);
function camDef(s) { const d = Object.assign({}, CFG.cams[s.cam]); if (s.az !== undefined) d.az = s.az; return d; }
function camPose(d, p = 0) { const az = d.az * DEG, el = d.el * DEG, r = d.dist * (1 - 0.012 * p); return { pos: V(d.tgt[0] + Math.sin(az) * Math.cos(el) * r, d.tgt[1] + Math.sin(el) * r, d.tgt[2] + Math.cos(az) * Math.cos(el) * r), tgt: V(d.tgt[0], d.tgt[1], d.tgt[2]) }; }
function setCam(s, t) { const d = camDef(s), p = clamp((t - s.cut) / Math.max(0.1, s.end - s.cut)), cp = camPose(d, p); cam.fov = d.fov; cam.aspect = FW / FH; cam.position.copy(cp.pos); cam.up.set(0, 1, 0); cam.lookAt(cp.tgt); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return d; }
function heroPose(s, d) { const cp = camPose(d, 0), c2 = new THREE.PerspectiveCamera(d.fov, FW / FH, 0.5, 400); c2.position.copy(cp.pos); c2.lookAt(cp.tgt); c2.updateMatrixWorld(true);
  const vh = 2 * Math.tan(d.fov * DEG / 2), dist = CHT / (d.fill * vh), fwd = V(0, 0, -1).applyQuaternion(c2.quaternion), up = V(0, 1, 0).applyQuaternion(c2.quaternion);
  const pos = c2.position.clone().addScaledVector(fwd, dist).addScaledVector(up, (0.5 - d.seat) * vh * dist);
  return { pos, quat: c2.quaternion.clone(), up, right: V(1, 0, 0).applyQuaternion(c2.quaternion) }; }
const HERO = PLAN.shots.map((s) => (s.faces ? null : heroPose(s, camDef(s))));
const qDown = (i) => qy(SLOT_YAW[i]).multiply(qx(Math.PI / 2)), qUp = (i) => qy(SLOT_YAW[i]).multiply(qx(-Math.PI / 2));
const rest = (i) => V(SLOT_X[i], 0.036, SLOT_Z[i]);

// ---------------------------------------------------------------- the flame's life
function flick(t) { let f = 0.9 + 0.1 * (n1(t * 6.1, 1) * 2 - 1) + 0.06 * (n1(t * 15.3, 2) * 2 - 1); for (const d of CFG.dips) { const u = (t - d) / 0.32; if (u > 0 && u < 1) f -= 0.3 * Math.sin(u * Math.PI); } return f; }

// ---------------------------------------------------------------- one frame
function render(t) {
  const s = shotAt(PLAN, t), d = setCam(s, t), fv = flick(t);
  // candle light: intensity and position follow the flame
  const jx = (n1(t * 3.1, 4) - 0.5) * 0.7, jz = (n1(t * 2.7, 6) - 0.5) * 0.7, jy = (n1(t * 4.3, 8) - 0.5) * 0.5;
  spot.position.set(CX + jx, FY + jy, CZ + jz); spot.intensity = 3600 * fv; fill.position.set(CX + jx, FY + jy, CZ + jz); fill.intensity = 150 * fv;
  flame.position.set(CX + jx * 0.6, FY - 0.6 + jy * 0.5, CZ + jz * 0.6); const fl = flame.userData.fl; fl.userData.mat.uniforms.uT.value = t; fl.userData.mat.uniforms.uI.value = clamp(0.6 + 0.55 * fv, 0, 1.2);
  fl.lookAt(cam.position.x, fl.getWorldPosition(V(0, 0, 0)).y, cam.position.z); flame.userData.glow.lookAt(cam.position); flame.userData.glow.material.opacity = 0.5 + 0.5 * fv;
  // motes
  const mp = moteGeo.attributes.position; for (let i = 0; i < MOTES; i++) { const b = moteBase[i]; mp.setXYZ(i, b[0] + Math.sin(t * 0.21 * b[4] + b[3]) * 2.2, b[1] + Math.sin(t * 0.13 + b[3] * 2) * 1.4 + (t * 0.25 * b[4]) % 3, b[2] + Math.cos(t * 0.17 * b[4] + b[3]) * 2.0); } mp.needsUpdate = true;
  // cards
  const flatInfl = (g, v) => { g.userData.front.morphTargetInfluences[0] = v; g.userData.back.morphTargetInfluences[0] = v; g.userData.edge.morphTargetInfluences[0] = v; };
  for (let i = 0; i < 3; i++) { const g = slotCards[i]; g.position.copy(rest(i)); g.quaternion.copy(qDown(i)); g.visible = true; flatInfl(g, 1); }
  front.intensity = 0; tagMesh.visible = false; candleParts.forEach((m) => { m.visible = !s.faces; });
  if (s.faces) {
    for (let i = 0; i < 3; i++) { const g = slotCards[i]; g.userData.front.material = ART.tex[s.faces[i]]; const u = clamp((t - s.flips[i]) / s.flipDur), e = io(u);
      g.position.copy(rest(i)).add(V(0, Math.sin(Math.PI * e) * 5.5, Math.sin(Math.PI * e) * 1.2)); g.quaternion.copy(qDown(i)).slerp(qUp(i), e); }
    const u = clamp((t - s.tagIn) / s.tagDur), e = out3(u); tagMesh.visible = u > 0;
    tagMesh.position.set(lerp(34, 1.3, e), 0.07, 11.6); tagMesh.rotation.set(-Math.PI / 2, 0, lerp(0.35, -0.045, e), "XYZ");
    tagMesh.rotation.z = 0; tagMesh.quaternion.copy(qx(-Math.PI / 2)).premultiply(qy(lerp(0.4, -0.04, e)));
  } else {
    const i = s.slot, g = slotCards[i], H = HERO[s.k], up = io(clamp((t - s.up0) / s.upDur)), dn = io(clamp((t - s.down0) / s.downDur)), e = up - dn;
    g.userData.front.material = ART.tex[s.card];
    const hold = sm(0.4, 1, e), bob = Math.sin(t * 1.3 + s.k) * 0.22 * hold;
    const hp = H.pos.clone().addScaledVector(H.up, bob).addScaledVector(H.right, Math.sin(t * 0.7 + s.k * 2) * 0.25 * hold);
    hp.y = Math.max(hp.y, 7.8);
    const hq = H.quat.clone().multiply(qy(Math.sin(t * 0.55 + s.k) * 0.13 * hold + 0.04 * hold)).multiply(qx(-0.05 * hold + Math.sin(t * 0.8 + 1) * 0.02 * hold));
    g.position.copy(rest(i)).lerp(hp, e); g.position.y += Math.sin(Math.PI * clamp(e)) * 2.2;
    g.quaternion.copy(qDown(i)).slerp(hq, e); flatInfl(g, 1 - sm(0.2, 0.9, e));
    front.intensity = 330 * e; front.position.copy(hp).addScaledVector(H.up, 14).addScaledVector(H.right, -9).addScaledVector(V(0, 0, 1).applyQuaternion(H.quat), 16);
  }
  renderer.render(scene, cam);
}
vfrey.onFrame(render);
ready.then(() => render(0));
