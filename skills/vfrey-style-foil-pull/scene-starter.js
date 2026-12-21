// Foil Pull: a three.js card-pack opening. Foil pack tears, three mineral cards slide out, the last one is ultra rare:
// a custom holographic shader (view-angle rainbow film, foil mask, diffraction lines, sparkle) and a 3D turn. Every frame is a pure function of t.
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import * as ART from "./art.js";
import SCHED from "./schedule.js";

const FW = vfrey.frame.width, FH = vfrey.frame.height, DUR = vfrey.timing.durationSec, DRAFT = vfrey.draft === true;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const out3 = (x) => 1 - Math.pow(1 - clamp(x), 3);
const in3 = (x) => Math.pow(clamp(x), 3);
const io = (x) => sm(0, 1, x);
const outBack = (x) => { x = clamp(x); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const PI = Math.PI;

// ---------------------------------------------------------------- the script times (from the real voice), shared with the sound
const SCH = SCHED.build(vfrey.timing); const { T, LS, LE } = SCH;

// ---------------------------------------------------------------- renderer, scene, light
const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setPixelRatio(1); renderer.setSize(FW, FH, false); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0; renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#0B0A1E");
// studio environment: dark room with long soft boxes, so the foil gets real streaks
const envScene = new THREE.Scene(); envScene.background = new THREE.Color("#07061A");
{ const add = (w, h, pos, col, k, look) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(...(look || [0, 0, 0])); envScene.add(m); };
  add(2, 14, [-9, 3, 4], "#FFFFFF", 5); add(14, 1.6, [0, 9, 2], "#FFF1D8", 6); add(2, 12, [9, 2, 3], "#7FD8FF", 4); add(2, 12, [0, 1, -9], "#FF6EE0", 4); add(8, 2, [0, -2, 9], "#B6A0FF", 2); add(3, 3, [5, 7, -5], "#FFE08A", 5); }
const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(envScene, 0.03).texture; scene.environmentIntensity = 0.7;
scene.add(new THREE.HemisphereLight("#7E7CFF", "#140C28", 0.32));
const KEYDIR = new THREE.Vector3(-0.5, 0.75, 0.55).normalize();
const key = new THREE.SpotLight("#FFE9CC", 330, 60, 0.5, 0.6, 1.6); key.position.set(-8.5, 12, 9); key.target.position.set(0, 1.5, 1); key.castShadow = true;
key.shadow.mapSize.set(DRAFT ? 1024 : 2048, DRAFT ? 1024 : 2048); key.shadow.bias = -0.0003; key.shadow.normalBias = 0.02; key.shadow.radius = 4; key.shadow.camera.near = 4; key.shadow.camera.far = 40; scene.add(key, key.target);
const fill = new THREE.DirectionalLight("#7CA8FF", 0.9); fill.position.set(8, 4, 8); scene.add(fill);
const rimA = new THREE.PointLight("#FF4FD8", 120, 30, 1.6); rimA.position.set(-5, 5, -4); const rimB = new THREE.PointLight("#3FE0FF", 120, 30, 1.6); rimB.position.set(5, 6, -4); scene.add(rimA, rimB);

// ---------------------------------------------------------------- textures
const tex = (cv, srgb = true) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
let CARDS = [], BACKTEX = null;

// ---------------------------------------------------------------- background and table
const wallCv = document.createElement("canvas"); wallCv.width = 1024; wallCv.height = 1024;
{ const c = wallCv.getContext("2d"), g = c.createRadialGradient(512, 430, 40, 512, 480, 720); g.addColorStop(0, "#3A2C7A"); g.addColorStop(0.5, "#17114A"); g.addColorStop(1, "#08061C"); c.fillStyle = g; c.fillRect(0, 0, 1024, 1024); const r = ART.rng(31);
  for (let i = 0; i < 46; i++) { const x = r() * 1024, y = r() * 900, rad = 14 + r() * 60, gg = c.createRadialGradient(x, y, 0, x, y, rad), hue = [[120, 190, 255], [255, 120, 220], [170, 140, 255], [255, 220, 150]][i % 4]; gg.addColorStop(0, `rgba(${hue},${0.10 + r() * 0.16})`); gg.addColorStop(0.8, `rgba(${hue},${0.05})`); gg.addColorStop(1, `rgba(${hue},0)`); c.fillStyle = gg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); } }
{ const c = wallCv.getContext("2d"), r = ART.rng(8); const hg = c.createRadialGradient(512, 700, 20, 512, 700, 520); hg.addColorStop(0, "rgba(255,90,200,0.35)"); hg.addColorStop(0.5, "rgba(120,80,255,0.18)"); hg.addColorStop(1, "rgba(60,40,200,0)"); c.fillStyle = hg; c.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 26; i++) { const x = r() * 1024, y = 100 + r() * 700, s2 = 60 + r() * 150, a = r() * 6.28; c.save(); c.translate(x, y); c.rotate(a); c.globalAlpha = 0.05 + r() * 0.08; c.fillStyle = ["#7FB8FF", "#C890FF", "#FF8AD8"][i % 3]; c.beginPath(); c.moveTo(0, -s2); c.lineTo(s2 * 0.7, 0); c.lineTo(0, s2 * 0.9); c.lineTo(-s2 * 0.6, 0); c.closePath(); c.fill(); c.globalAlpha = 0.15; c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke(); c.restore(); } }
const wall = new THREE.Mesh(new THREE.PlaneGeometry(46, 34), new THREE.MeshBasicMaterial({ map: tex(wallCv), toneMapped: false })); wall.position.set(0, 9, -12); scene.add(wall);
const table = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.MeshStandardMaterial({ color: "#0A0A24", roughness: 0.92, metalness: 0.05 })); table.rotation.x = -PI / 2; table.position.y = -0.01; table.receiveShadow = true; scene.add(table);
const matTex = tex(ART.paintMat()); matTex.wrapS = matTex.wrapT = THREE.RepeatWrapping; matTex.repeat.set(1.4, 1.1);
const mat = new THREE.Mesh(new THREE.PlaneGeometry(11, 8.6), new THREE.MeshPhysicalMaterial({ map: matTex, roughness: 0.78, metalness: 0.0, sheen: 0.15, sheenColor: new THREE.Color("#6C8CFF"), sheenRoughness: 0.6, color: "#7C84A8" })); mat.rotation.x = -PI / 2; mat.position.set(0, 0.004, 2.0); mat.receiveShadow = true; scene.add(mat);

// ---------------------------------------------------------------- the foil pack (standing), its torn strip
const PW = 2.1, PH = SCH.PH, PT = 0.17, TEAR = 0.34, PCY = SCH.PCY, NX = 30, NY = 44, NS = 6;
const jag = (x) => 0.09 * (1 - Math.abs(((x * 6.1 + 0.37) % 1) * 2 - 1)) + 0.035 * Math.sin(x * 15.0 + 0.5);
const yTop = (x) => PH / 2 - TEAR - jag(x);
const packCv = ART.paintPack(), packTex = tex(packCv);
const bumpCv = ART.paintCrinkle(512, 1024, 4); { const c = bumpCv.getContext("2d"), rg = ART.paintRidges(512, 66); c.drawImage(rg, 0, 1024 - 66); c.drawImage(rg, 0, 0); }
const bumpTex = tex(bumpCv, false);
const packMat = new THREE.MeshPhysicalMaterial({ map: packTex, metalness: 0.82, roughness: 0.3, bumpMap: bumpTex, bumpScale: 2.2, envMapIntensity: 1.5, clearcoat: 0.4, clearcoatRoughness: 0.2 });
const silverMat = new THREE.MeshStandardMaterial({ color: "#A7B0C8", metalness: 0.95, roughness: 0.38, bumpMap: bumpTex, bumpScale: 1.6, side: THREE.DoubleSide });
const pack = new THREE.Group(); pack.position.set(0, PCY, 0); scene.add(pack);
const flipIdx = (g) => { const idx = g.index.array; for (let q = 0; q < idx.length; q += 3) { const t = idx[q]; idx[q] = idx[q + 2]; idx[q + 2] = t; } g.index.needsUpdate = true; };
function sheet(sign, front) {
  const g = new THREE.PlaneGeometry(1, 1, NX, NY), p = g.attributes.position, uv = g.attributes.uv;
  for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, x = (i / NX - 0.5) * PW, yt = yTop(x), y = -PH / 2 + (yt + PH / 2) * (j / NY);
    const pill = (1 - Math.pow(Math.abs(x) / (PW / 2), 5)) * sm(-PH / 2 + 0.0, -PH / 2 + 0.7, y) * (0.8 + 0.2 * sm(yt, yt - 0.7, y));
    p.setXYZ(k, x, y, sign * (0.014 + (PT / 2) * pill)); uv.setXY(k, i / NX, (y + PH / 2) / PH); }
  if (sign > 0) flipIdx(g); g.computeVertexNormals();
  const m = new THREE.Mesh(g, front ? packMat : silverMat); m.castShadow = true; m.receiveShadow = true; return m;
}
pack.add(sheet(1, true), sheet(-1, false));
// the torn strip: a band with a ragged lower edge; its own geometry rewritten each frame (curl then flight)
const stripGeo = new THREE.PlaneGeometry(1, 1, NX, NS), SP = stripGeo.attributes.position, SUV = stripGeo.attributes.uv, STRIP0 = [];
for (let j = 0; j <= NS; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, x = (i / NX - 0.5) * PW, y = lerp(yTop(x), PH / 2, j / NS); STRIP0.push([x, y]); SUV.setXY(k, i / NX, (y + PH / 2) / PH); }
flipIdx(stripGeo);
const stripFront = new THREE.Mesh(stripGeo, new THREE.MeshPhysicalMaterial({ map: packTex, metalness: 0.82, roughness: 0.3, bumpMap: bumpTex, bumpScale: 2.2, envMapIntensity: 1.5, side: THREE.FrontSide }));
const stripBack = new THREE.Mesh(stripGeo, new THREE.MeshStandardMaterial({ color: "#B9C0D6", metalness: 0.95, roughness: 0.35, side: THREE.BackSide }));
const stripGrp = new THREE.Group(); stripGrp.add(stripFront, stripBack); stripFront.castShadow = stripBack.castShadow = true; scene.add(stripGrp);
const { TEAR_T0, TEAR_DUR, FLY_T, STRIP_CTR, FL } = SCH;
function stripFrame(t) {
  const p = clamp((t - TEAR_T0) / TEAR_DUR), xf = lerp(-PW / 2, PW / 2, io(p)), flying = t >= FLY_T, tf = t - FLY_T;
  const kap = flying ? lerp(2.6, 1.7, sm(FL.tl + FL.tb * 0.5, FL.tl + FL.tb + 1.2, tf)) : lerp(0.35, 2.6, io(p));
  for (let j = 0; j <= NS; j++) for (let i = 0; i <= NX; i++) { const k = j * (NX + 1) + i, o = STRIP0[k], s = Math.max(0, xf - o[0]); let x = o[0], z = 0.016, y = o[1] - STRIP_CTR[1];
    if (s > 0 && p < 1 + 1e-6 || flying) { const th = Math.min(kap * s, PI * 2.15); if (s > 0) { x = xf - Math.sin(th) / kap; z = 0.016 + (1 - Math.cos(th)) / kap; } if (flying && s <= 0) { x = o[0]; } }
    const ripple = s > 0 ? Math.sin(o[1] * 9 + s * 5) * 0.025 * Math.min(1, s) : 0; SP.setXYZ(k, x - 0, y, z + ripple); }
  SP.needsUpdate = true; stripGeo.computeVertexNormals();
  if (!flying) { stripGrp.position.set(0, PCY + STRIP_CTR[1], 0); stripGrp.rotation.set(0, 0, 0); }
  else { let x, y, z; if (tf < FL.tl) { x = FL.p0[0] + FL.v[0] * tf; z = FL.p0[2] + FL.v[2] * tf; y = FL.p0[1] + FL.v[1] * tf - 0.5 * FL.g * tf * tf; }
    else { const u = Math.min(tf - FL.tl, FL.tb); x = FL.p0[0] + FL.v[0] * FL.tl + FL.v[0] * 0.5 * u; z = FL.p0[2] + FL.v[2] * FL.tl + FL.v[2] * 0.5 * u; y = FL.floor + FL.vb * u - 0.5 * FL.g * u * u; }
    const spin = Math.min(tf, FL.tl + FL.tb); const rest = sm(FL.tl, FL.tl + FL.tb + 0.5, tf);
    stripGrp.position.set(x, y, z); stripGrp.rotation.set(lerp(spin * 3.0, PI / 2 + 0.2, rest), lerp(spin * 2.2, 0.7, rest), lerp(spin * 1.6, 0.1, rest)); stripGrp.rotation.order = "YXZ"; }
}

// ---------------------------------------------------------------- cards: our own silhouette, a holographic face shader, a separate back, a stat layer
const CW_U = 1.8, CH_U = CW_U * ART.CH / ART.CW, SC = CW_U / ART.CW;
function shapeOutline() { const d = ART.CH_DEEP * SC, s = ART.CH_SHALLOW * SC, hw = CW_U / 2, hh = CH_U / 2, sh = new THREE.Shape();
  sh.moveTo(-hw + d, hh); sh.lineTo(hw - s, hh); sh.lineTo(hw, hh - s); sh.lineTo(hw, -hh + d); sh.lineTo(hw - d, -hh); sh.lineTo(-hw + s, -hh); sh.lineTo(-hw, -hh + s); sh.lineTo(-hw, hh - d); sh.closePath(); return sh; }
function shapeGeo(inset = 0) { const sh = shapeOutline(); const g = new THREE.ShapeGeometry(sh); const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / CW_U + 0.5, p.getY(i) / CH_U + 0.5); return g; }
const FACE_VS = `varying vec2 vUv; varying vec3 vN; varying vec3 vWP; varying vec3 vT; varying vec3 vB;
void main(){ vUv=uv; vec4 wp=modelMatrix*vec4(position,1.0); vWP=wp.xyz; mat3 m=mat3(modelMatrix); vN=m*vec3(0.,0.,1.); vT=m*vec3(1.,0.,0.); vB=m*vec3(0.,1.,0.); gl_Position=projectionMatrix*viewMatrix*wp; }`;
const FACE_FS = `precision highp float; uniform sampler2D map; uniform sampler2D mask; uniform float uHolo; uniform float uTime; uniform float uGloss; uniform float uSweep; uniform vec3 uKey; uniform float uLit; uniform float uMaskOn; uniform float uOpaque;
varying vec2 vUv; varying vec3 vN; varying vec3 vWP; varying vec3 vT; varying vec3 vB;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec4 base=texture2D(map,vUv); if(base.a<0.01) discard;
  vec3 N=normalize(vN); vec3 V=normalize(cameraPosition-vWP); if(dot(N,V)<0.0) N=-N;
  float dif=clamp(dot(N,normalize(uKey))*0.55+0.62,0.4,1.12)*uLit;
  vec3 col=base.rgb*dif;
  float m=texture2D(mask,vUv).r*uMaskOn;
  float vx=dot(V,normalize(vT)), vy=dot(V,normalize(vB));
  float ph=vx*2.1+vy*1.3+vUv.x*0.9+vUv.y*1.5+vn(vUv*6.0+vec2(vx,vy)*2.0)*0.35;
  vec3 rb=0.5+0.5*cos(6.28318*(ph+vec3(0.0,0.33,0.67)));
  float lum=dot(base.rgb,vec3(0.3,0.55,0.15));
  float lines=0.5+0.5*sin((vUv.x*0.55+vUv.y)*300.0+ph*10.0);
  float band=exp(-pow((vUv.x*0.75+vUv.y*0.65-uSweep)*5.5,2.0));
  vec2 g=floor(vUv*vec2(160.0,225.0)); float h=hash(g); float tw=pow(max(0.0,sin(uTime*2.6+h*60.0+vx*30.0+vy*20.0)),14.0); float sp=step(0.9935,h)*tw;
  rb=mix(vec3(0.62),rb,0.85); vec3 holo=rb*(0.16+lum*1.55)*(0.8+0.3*lines);
  col=mix(col,holo*dif,m*uHolo*0.8);
  col+=band*(0.28+0.5*rb)*m*uHolo; col+=sp*m*uHolo*vec3(1.6,1.6,1.8);
  vec3 R=reflect(-normalize(uKey),N); float sp2=pow(max(dot(R,V),0.0),50.0); col+=sp2*0.32*uGloss;
  gl_FragColor=vec4(col,base.a*uOpaque);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;
const blackCv = document.createElement("canvas"); blackCv.width = blackCv.height = 4; blackCv.getContext("2d").fillRect(0, 0, 4, 4); const blackTex = tex(blackCv, false);
function faceMat(map, mask, o = {}) { return new THREE.ShaderMaterial({ vertexShader: FACE_VS, fragmentShader: FACE_FS, transparent: !!o.transparent, depthWrite: !o.transparent, side: THREE.FrontSide, polygonOffset: !!o.offset, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  uniforms: { map: { value: map }, mask: { value: mask || blackTex }, uHolo: { value: 0 }, uTime: { value: 0 }, uGloss: { value: o.gloss != null ? o.gloss : 1 }, uSweep: { value: -1 }, uKey: { value: KEYDIR }, uLit: { value: 1 }, uMaskOn: { value: 1 }, uOpaque: { value: 1 } } }); }
const OUT_GEO = (() => { const g = new THREE.ExtrudeGeometry(shapeOutline(), { depth: 0.042, bevelEnabled: false }); g.translate(0, 0, -0.021); return g; })();
const FACE_GEO = shapeGeo(), BACK_GEO = shapeGeo();
const STAT_H = (ART.LAYOUT.stats[1] - ART.LAYOUT.stats[0]), STAT_CY = (ART.CH / 2 - (ART.LAYOUT.stats[0] + ART.LAYOUT.stats[1]) / 2) * SC;
function makeCard(def) {
  const g = new THREE.Group(); g.rotation.order = "YXZ";
  const rim = new THREE.Mesh(OUT_GEO, new THREE.MeshStandardMaterial({ color: def.frame[1], metalness: 0.85, roughness: 0.3 })); rim.castShadow = true; g.add(rim);
  const { face, mask } = ART.paintCard(def);
  const faceM = faceMat(tex(face), tex(mask, false), { gloss: def.rarity === 5 ? 1.0 : 0.7 }); const fm = new THREE.Mesh(FACE_GEO, faceM); fm.position.z = 0.0215; g.add(fm);
  const bm = faceMat(BACKTEX, null, { gloss: 0.8 }); bm.uniforms.uHolo.value = 0; const bk = new THREE.Mesh(BACK_GEO, bm); bk.rotation.y = PI; bk.position.z = -0.0215; g.add(bk);
  const statCv = document.createElement("canvas"); statCv.width = ART.CW; statCv.height = STAT_H; const statTex = tex(statCv); const stM = faceMat(statTex, null, { transparent: true, offset: true, gloss: 0 });
  const st = new THREE.Mesh(new THREE.PlaneGeometry(CW_U, STAT_H * SC), stM); st.position.set(0, STAT_CY, 0.0235); st.renderOrder = 3; g.add(st);
  // the floating compare chip
  const chipCv = document.createElement("canvas"); chipCv.width = 700; chipCv.height = 120; const chipTex = tex(chipCv); const cm = faceMat(chipTex, null, { transparent: true, offset: true, gloss: 0 }); const chip = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5 * 120 / 700), cm); chip.position.set(0, 0.2, 0.1); chip.renderOrder = 4; chip.visible = false; g.add(chip);
  scene.add(g);
  return { def, g, faceM, backM: bm, statCv, statTex, stM, chip, chipCv, chipTex, chipKey: "", statKey: "" };
}

// ---------------------------------------------------------------- effects: rays behind the hero, sparkle bursts
const rayMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: { value: 0 }, uAmt: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }`,
  fragmentShader: `precision highp float; varying vec2 vUv; uniform float uT; uniform float uAmt;
  void main(){ vec2 p=vUv-0.5; float r=length(p)*2.0; float a=atan(p.y,p.x); float rays=pow(0.5+0.5*sin(a*11.0+uT*0.35),5.0)*0.8+pow(0.5+0.5*sin(a*23.0-uT*0.5+1.7),8.0)*0.5;
    vec3 rb=0.5+0.5*cos(6.28318*(a/6.28318*1.0+uT*0.04+vec3(0.0,0.33,0.67))); float fall=smoothstep(1.0,0.12,r)*smoothstep(0.0,0.2,r);
    float core=exp(-r*r*5.0)*0.5; vec3 c=(rb*rays*fall*0.8+vec3(1.0,0.95,1.0)*core)*uAmt; gl_FragColor=vec4(c,1.0); }` });
const rays = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), rayMat); rays.visible = false; rays.renderOrder = -1; scene.add(rays);
const NSP = 260, spGeo = new THREE.BufferGeometry(); const spPos = new Float32Array(NSP * 3), spCol = new Float32Array(NSP * 4), spSz = new Float32Array(NSP);
spGeo.setAttribute("position", new THREE.BufferAttribute(spPos, 3)); spGeo.setAttribute("color", new THREE.BufferAttribute(spCol, 4)); spGeo.setAttribute("size", new THREE.BufferAttribute(spSz, 1));
const spTex = tex(ART.paintSparkle(64));
const spMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: spTex }, uScale: { value: FH * 0.5 / Math.tan(15 * PI / 180) } },
  vertexShader: `attribute float size; attribute vec4 color; varying vec4 vC; uniform float uScale; void main(){ vC=color; vec4 mv=modelViewMatrix*vec4(position,1.0); gl_PointSize=size*uScale/-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `precision highp float; uniform sampler2D map; varying vec4 vC; void main(){ vec4 t=texture2D(map,gl_PointCoord); gl_FragColor=vec4(vC.rgb*t.rgb*vC.a, 1.0)*t.a; }` });
const sparks = new THREE.Points(spGeo, spMat); sparks.frustumCulled = false; sparks.renderOrder = 5; scene.add(sparks);
const BURSTS = [];   // { t0, pos, n, speed, life, rainbow, size }
function burst(t0, pos, n, speed, life, rainbow, size = 0.2) { BURSTS.push({ t0, pos, n, speed, life, rainbow, size }); }
const hsl = (h) => { const c = new THREE.Color(); c.setHSL(((h % 1) + 1) % 1, 0.9, 0.62); return [c.r, c.g, c.b]; };
function drawSparks(t) { let k = 0; const r = ART.rng(5); void r;
  for (const b of BURSTS) { if (t < b.t0 || t > b.t0 + b.life) continue; const u = t - b.t0; for (let i = 0; i < b.n && k < NSP; i++) { const sr = ART.rng(b.t0 * 1000 + i * 13 + 7), th = sr() * PI * 2, ph = Math.acos(2 * sr() - 1), sp = b.speed * (0.4 + sr() * 0.8), lf = b.life * (0.6 + sr() * 0.4); if (u > lf) continue;
      const d = u * (1 - 0.35 * u / lf); spPos[k * 3] = b.pos[0] + Math.sin(ph) * Math.cos(th) * sp * d; spPos[k * 3 + 1] = b.pos[1] + Math.sin(ph) * Math.sin(th) * sp * d * 0.9 - 0.9 * u * u * 0.5; spPos[k * 3 + 2] = b.pos[2] + Math.cos(ph) * sp * d * 0.6;
      const c = b.rainbow ? hsl(sr() + t * 0.2) : [1, 0.95, 0.85], fade = (1 - u / lf), tw = 0.6 + 0.4 * Math.sin(t * 30 + i * 7); spCol[k * 4] = c[0]; spCol[k * 4 + 1] = c[1]; spCol[k * 4 + 2] = c[2]; spCol[k * 4 + 3] = fade * tw * 1.5; spSz[k] = b.size * (0.5 + sr()) * (0.5 + 0.5 * fade); k++; } }
  for (; k < NSP; k++) { spCol[k * 4 + 3] = 0; spSz[k] = 0; spPos[k * 3 + 1] = -50; } spGeo.attributes.position.needsUpdate = spGeo.attributes.color.needsUpdate = spGeo.attributes.size.needsUpdate = true; }

// ---------------------------------------------------------------- props: carbon lattice (diamond cubic cell), a pencil, loose crystals
const lattice = new THREE.Group(); scene.add(lattice);
{ const P = []; const f = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]]; for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) P.push([x, y, z]); [[0.5, 0.5, 0], [0.5, 0.5, 1], [0.5, 0, 0.5], [0.5, 1, 0.5], [0, 0.5, 0.5], [1, 0.5, 0.5]].forEach((q) => P.push(q)); [[0.25, 0.25, 0.25], [0.75, 0.75, 0.25], [0.75, 0.25, 0.75], [0.25, 0.75, 0.75]].forEach((q) => P.push(q)); void f;
  const am = new THREE.MeshPhysicalMaterial({ color: "#1B1B2C", metalness: 0.5, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.8 }); const bm = new THREE.MeshStandardMaterial({ color: "#C9D6F2", metalness: 0.9, roughness: 0.22 });
  const sg = new THREE.SphereGeometry(0.17, 28, 20); P.forEach((p) => { const m = new THREE.Mesh(sg, am); m.position.set((p[0] - 0.5) * 2.0, (p[1] - 0.5) * 2.0, (p[2] - 0.5) * 2.0); m.castShadow = true; lattice.add(m); });
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]); if (Math.abs(d - Math.sqrt(3) / 4) < 0.02) { const a = new THREE.Vector3(...P[i]).addScalar(-0.5).multiplyScalar(2), b = new THREE.Vector3(...P[j]).addScalar(-0.5).multiplyScalar(2); const len = a.distanceTo(b); const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len, 10), bm); cyl.position.copy(a).add(b).multiplyScalar(0.5); cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize()); cyl.castShadow = true; lattice.add(cyl); } } }
lattice.visible = false;
// graphite: three flat sheets of carbon hexagons (each atom has three neighbours in its own sheet), the soft partner of the diamond cell
const graphite = new THREE.Group(); scene.add(graphite);
{ const b = 0.3, dm = new THREE.MeshPhysicalMaterial({ color: "#1B1B2C", metalness: 0.5, roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.8 }), bm2 = new THREE.MeshStandardMaterial({ color: "#C9D6F2", metalness: 0.9, roughness: 0.22 }), sg2 = new THREE.SphereGeometry(0.08, 20, 14), cg = new THREE.CylinderGeometry(0.026, 0.026, b, 8);
  [-0.42, 0, 0.42].forEach((ly, li) => { const atoms = new Map(), sh = li === 1 ? b * 0.5 : 0, dx = Math.sqrt(3) * b;
    for (let r = -3; r <= 3; r++) for (let c = -3; c <= 3; c++) { const cx = c * dx + (r % 2 ? dx / 2 : 0) + sh, cz = r * 1.5 * b; if (Math.hypot(cx, cz) > 1.15) continue; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3, x = cx + Math.cos(a) * b, z = cz + Math.sin(a) * b; atoms.set(Math.round(x * 100) + "_" + Math.round(z * 100), [x, z]); } }
    const A = [...atoms.values()]; A.forEach(([x, z]) => { const m = new THREE.Mesh(sg2, dm); m.position.set(x, ly, z); m.castShadow = true; graphite.add(m); });
    for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const d = Math.hypot(A[i][0] - A[j][0], A[i][1] - A[j][1]); if (Math.abs(d - b) < 0.02) { const m = new THREE.Mesh(cg, bm2); m.position.set((A[i][0] + A[j][0]) / 2, ly, (A[i][1] + A[j][1]) / 2); m.rotation.z = Math.PI / 2; m.rotation.y = -Math.atan2(A[j][1] - A[i][1], A[j][0] - A[i][0]); m.castShadow = true; graphite.add(m); } } }); }
graphite.visible = false;
const pencil = new THREE.Group(); scene.add(pencil);
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.2, 6), new THREE.MeshStandardMaterial({ color: "#2FB8A6", metalness: 0.15, roughness: 0.4 })); body.rotation.z = PI / 2; body.castShadow = true; pencil.add(body);
  const wood = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.16, 0.5, 6), new THREE.MeshStandardMaterial({ color: "#E8C79A", roughness: 0.8 })); wood.rotation.z = PI / 2; wood.position.x = -1.85; pencil.add(wood);
  const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.045, 0.17, 12), new THREE.MeshStandardMaterial({ color: "#3A3A44", metalness: 0.8, roughness: 0.3, emissive: "#8A90FF", emissiveIntensity: 0.0 })); lead.rotation.z = PI / 2; lead.position.x = -2.17; pencil.add(lead); pencil.userData.lead = lead;
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 20), new THREE.MeshStandardMaterial({ color: "#F4B6D6", roughness: 0.6 })); cap.rotation.z = PI / 2; cap.position.x = 1.7; pencil.add(cap);
  const fer = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.175, 0.16, 20), new THREE.MeshStandardMaterial({ color: "#D3D8E6", metalness: 1, roughness: 0.25 })); fer.rotation.z = PI / 2; fer.position.x = 1.52; pencil.add(fer); }
pencil.position.set(0.1, 0.22, 3.2); pencil.rotation.set(0, 0.3, 0); pencil.scale.setScalar(0.62); pencil.visible = false;
// two loose faceted crystals on the mat (under the captions)
const crystals = new THREE.Group(); scene.add(crystals);
[[1.9, 3.7, 0.28, "#6A5BE0", 0.5], [2.55, 3.0, 0.2, "#3CC6E8", -0.3], [-2.4, 3.2, 0.22, "#E070D0", 0.9]].forEach(([x, z, s, c, ry]) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.2, roughness: 0.08, clearcoat: 1, flatShading: true, envMapIntensity: 2.2 })); m.scale.y = 1.5; m.position.set(x, s * 1.5, z); m.rotation.y = ry; m.castShadow = true; crystals.add(m); });

// ---------------------------------------------------------------- hero slot, poses and states
const HERO = { p: [0, 2.55, 2.3], r: [-0.08, 0, 0] };
const OUTE = [1.35, 1.0, 0.62];                       // how far each card sticks out of the pack (stairs)
const offK = (t) => io((t - (LE(0) - 0.2)) / 0.9), offAt = offK;
const inPack = (i, e, off = 0) => { const q = i === 99 ? 0 : off, x0 = (i - 1) * 0.1, z0 = -0.022 + i * 0.022, yaw = -0.5 * q, c = Math.cos(yaw), sn = Math.sin(yaw); const X = 3.7 * q, Z = -3.2 * q; return { p: [X + x0 * c + z0 * sn, PCY + e, Z - x0 * sn + z0 * c], r: [0, PI + yaw, 0] }; };
const TABLE = [{ p: [-1.05, 0.03, 3.0], r: [-PI / 2, 0.3, 0] }, { p: [1.0, 0.035, 3.3], r: [-PI / 2, -0.26, 0] }];
function seg(t, a, b, t0, t1, ease = io) { const u = ease(clamp((t - t0) / (t1 - t0))); return { p: [lerp(a.p[0], b.p[0], u), lerp(a.p[1], b.p[1], u), lerp(a.p[2], b.p[2], u)], r: [lerp(a.r[0], b.r[0], u), lerp(a.r[1], b.r[1], u), lerp(a.r[2], b.r[2], u)], u }; }
const S1 = LS(1), E1 = LE(1), S2 = LS(2), E2 = LE(2), S3 = LS(3), S4 = LS(4), S5 = LS(5), S6 = LS(6), S7 = LS(7), E7 = LE(7), S8 = LS(8);
const { slideT, arrive } = SCH;
function featured(i, t) {       // card i fetched from the pack to the hero slot, shown, then put down
  const arr = arrive(i), t0 = arr - 0.85, a = inPack(i, OUTE[i], offAt(t0));
  const mid = { p: [(i - 1) * 0.1 + 0.05, 3.3, 1.5], r: [-0.1, i === 2 ? PI : 1.8, 0.08] };
  const hero = { p: HERO.p, r: [HERO.r[0], i === 2 ? PI : 0, 0] };
  if (t < t0) return a; if (t < t0 + 0.42) return seg(t, a, mid, t0, t0 + 0.42, out3); return seg(t, mid, hero, t0 + 0.42, arr + 0.05, io);
}
function cardPose(i, t) {
  let P;
  if (i < 2) {
    const e = OUTE[i], inside = inPack(i, 0.0, offAt(t)), out = inPack(i, e, offAt(t)); const s0 = slideT(i);
    if (t < s0) P = { p: inside.p, r: inside.r }; else if (t < arrive(i) - 0.85) P = seg(t, inside, out, s0, s0 + 0.75, out3);
    else { const hold = i === 0 ? E1 : E2, drop = hold + 0.05; P = t < drop ? featured(i, t) : seg(t, { p: HERO.p, r: [HERO.r[0], 0, 0] }, { p: TABLE[i].p, r: TABLE[i].r }, drop, drop + 0.7, in3);
      if (t >= drop + 0.7) P = { p: TABLE[i].p, r: TABLE[i].r };
      if (t >= S8 - 0.7) { const f = seg(t, { p: TABLE[i].p, r: TABLE[i].r }, { p: [i === 0 ? -0.85 : 0.85, 2.35, 1.55], r: [-0.08, 0, i === 0 ? 0.2 : -0.2] }, S8 - 0.7, S8 + 0.25, io); P = f; } }
  } else {
    const inside = inPack(2, 0, offAt(t)), out = inPack(2, OUTE[2], offAt(t)), s0 = slideT(2);
    if (t < s0) P = inside; else if (t < arrive(2) - 0.85) P = seg(t, inside, out, s0, s0 + 0.75, out3);
    else if (t < S3 + 1.0) P = featured(2, t);
    else {
      const flip = io(clamp((t - (T.turns - 0.05)) / 1.0)); let ry = lerp(PI, 0, flip), y = HERO.p[1] + 0.35 * Math.sin(flip * PI), z = HERO.p[2] + 0.4 * Math.sin(flip * PI), x = 0, rx = HERO.r[0], rz = 0;
      if (t > T.turns + 0.95) { const u = t - (T.turns + 0.95);
        const A = t < S5 ? 0.42 : t < S6 ? 0.34 : 0.26; const sw = sm(0, 1, u / 0.9); ry = sw * A * Math.sin(u * 1.35); rx = HERO.r[0] + 0.05 * Math.sin(u * 0.9 + 1); rz = 0.03 * Math.sin(u * 0.7); y = HERO.p[1] + 0.06 * Math.sin(u * 1.1); }
      P = { p: [x, y, z], r: [rx, ry, rz] };
      if (t >= S7 - 0.1 && t < S8) {   // L7: the card spins once and glides left of the lattice
        const u = (t - (S7 - 0.1)); const sp = io(clamp(u / 1.7)); const mv = io(clamp(u / 1.2)); P = { p: [lerp(0, -0.85, mv), lerp(2.55, 1.9, mv), lerp(2.3, 1.2, mv)], r: [-0.08, sp * PI * 2 + 0.28 * mv, 0.05 * mv] }; if (u > 1.7) P.r[1] = PI * 2 + 0.28 + 0.12 * Math.sin((u - 1.7) * 1.2); }
      if (t >= S8) { const f = seg(t, { p: [-0.85, 1.9, 1.2], r: [-0.08, PI * 2 + 0.28, 0.05] }, { p: [0, 2.45, 2.3], r: [-0.08, PI * 2, 0] }, S8 - 0.1, S8 + 0.8, io); P = f; if (t > S8 + 0.8) P = { p: [0, 2.45 + 0.04 * Math.sin((t - S8) * 1.3), 2.3], r: [-0.08 + 0.02 * Math.sin((t - S8) * 0.9), PI * 2 + 0.2 * Math.sin((t - S8 - 0.8) * 1.1) * sm(0, 1, t - S8 - 0.8), 0] }; }
    }
  }
  return P;
}
const DEF = (i) => ART.MIN[ART.DECK[i]];   // the card definition for deck slot i
function statState(i, t) {
  const st = { hard: 0, hardOn: 0, dens: 0, densOn: 0, ri: 0, riOn: 0, ghostRi: false, ghostHard: 0 };
  if (i === 0) { st.hardOn = sm(T.h1 - 0.05, T.h1 + 0.3, t); st.hard = DEF(0).hard * out3((t - T.n7) / 0.8); const d = E1 - 1.25; st.densOn = sm(d, d + 0.35, t); st.dens = out3((t - d) / 0.8); st.riOn = sm(d + 0.25, d + 0.6, t); st.ri = out3((t - d - 0.25) / 0.8); }
  if (i === 1) { st.hardOn = sm(T.h1 - 0.05, T.h1 + 0.3, t); st.hardOn = sm(S2 + 0.45, S2 + 0.8, t); st.hard = DEF(1).hard * out3((t - T.s9 + 0.25) / 0.9); const d = E2 - 1.25; st.densOn = sm(d, d + 0.35, t); st.dens = out3((t - d) / 0.8); st.riOn = sm(d + 0.25, d + 0.6, t); st.ri = out3((t - d - 0.25) / 0.8); st.ghostHard = t > T.scr - 0.1 && t < E2 + 0.6 ? DEF(0).hard : 0; }
  if (i === 2) { st.hardOn = sm(T.h10 - 0.05, T.h10 + 0.3, t); st.hard = DEF(2).hard * out3((t - T.n10 + 0.15) / 1.0); st.densOn = sm(T.den - 0.05, T.den + 0.3, t); st.dens = out3((t - T.n35 + 0.1) / 0.9); st.riOn = sm(T.ri - 0.05, T.ri + 0.3, t); st.ri = out3((t - T.n242 + 0.1) / 1.0); st.ghostRi = t > T.qtz - 0.1; }
  if (i === 0) st.ghostHard = 0;
  return st;
}

// ---------------------------------------------------------------- cameras: held setups, cut on the beat
const CAMS = {
  PACK:  { pos: [-1.2, 4.9, 9.6], tgt: [-0.1, 3.0, 0.0], fov: 30 },
  WIDE:  { pos: [0.0, 4.3, 9.4], tgt: [0.0, 2.6, 0.4], fov: 30 },
  BACK:  { pos: [0.9, 4.6, 8.6], tgt: [0.0, 3.2, 0.0], fov: 30 },
  HEROA: { pos: [0.0, 3.9, 10.7], tgt: [0.0, 1.9, 2.3], fov: 30 },
  HEROB: { pos: [-1.1, 3.6, 10.6], tgt: [0.0, 1.9, 2.3], fov: 30 },
  HEROC: { pos: [1.1, 3.4, 10.5], tgt: [0.0, 1.9, 2.3], fov: 30 },
  ROWS:  { pos: [0.0, 3.5, 10.6], tgt: [0.0, 2.05, 2.3], fov: 30 },
  ART:   { pos: [0.0, 3.4, 8.6], tgt: [0.0, 2.95, 2.3], fov: 30 },
  PROPS: { pos: [0.0, 4.6, 12.6], tgt: [0.0, 2.2, 1.4], fov: 30 },
  FINAL: { pos: [0.0, 4.0, 11.9], tgt: [0.0, 2.6, 1.6], fov: 30 },
};
const SHOTS = [
  [-5, "PACK"], [1.25, "WIDE"], [T.ultra - 0.2, "BACK"], [S1 - 0.05, "HEROA"], [T.n7 - 0.05, "ROWS"], [S2 - 0.1, "HEROB"], [T.s9 - 0.05, "ROWS"], [S3 - 0.1, "HEROC"],
  [S4 - 0.05, "HEROA"], [T.h10 - 0.05, "ROWS"], [S5 - 0.05, "HEROB"], [T.n35 - 0.15, "ROWS"], [S6 - 0.05, "HEROC"], [T.n242 - 0.1, "ROWS"], [S7 - 0.05, "PROPS"], [S8 - 0.05, "FINAL"],
];
const camera = new THREE.PerspectiveCamera(30, FW / FH, 0.1, 100);
function shotAt(t) { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; }
function placeCamera(t) { const s = shotAt(t), c = CAMS[s[1]], u = clamp((t - s[0]) / 4.5), creep = 1 - 0.018 * u; const tg = c.tgt; camera.position.set(tg[0] + (c.pos[0] - tg[0]) * creep, tg[1] + (c.pos[1] - tg[1]) * creep, tg[2] + (c.pos[2] - tg[2]) * creep); camera.fov = c.fov; camera.updateProjectionMatrix(); camera.lookAt(tg[0], tg[1], tg[2]); }

// ---------------------------------------------------------------- the frame
const HOLO_ON = SCH.HOLO_ON;
burst(0.05, [0.0, 3.5, 0.3], 50, 2.6, 1.3, false, 0.12); burst(T.ultra, [0.0, 3.3, 0.2], 30, 1.6, 1.0, true, 0.12);
burst(T.turns + 0.6, [0, 2.7, 2.5], 110, 3.0, 1.8, true, 0.14); burst(S8 + 0.9, [0, 2.7, 2.5], 80, 3.2, 1.6, true, 0.13);
function frame(t) {
  if (!CARDS.length) return;
  stripFrame(t); pack.position.set(3.7 * offK(t), PCY, -3.2 * offK(t)); pack.rotation.y = -0.5 * offK(t);
  CARDS.forEach((c, i) => {
    const P = cardPose(i, t); c.g.position.set(P.p[0], P.p[1], P.p[2]); c.g.rotation.set(P.r[0], P.r[1], P.r[2]);
    const sc = i === 2 && t >= S7 - 0.1 && t < S8 ? lerp(1, 0.82, io(clamp((t - S7 + 0.1) / 1.2))) : 1; c.g.scale.setScalar(sc);
    const holo = i === 2 ? sm(HOLO_ON - 0.1, HOLO_ON + 0.7, t) : 0; c.faceM.uniforms.uHolo.value = holo; c.faceM.uniforms.uTime.value = t; c.faceM.uniforms.uSweep.value = i === 2 ? -0.4 + 2.6 * ((t * 0.22) % 1) : -2; c.backM.uniforms.uTime.value = t;
    c.faceM.uniforms.uMaskOn.value = i === 2 ? 1 : 0; c.stM.uniforms.uTime.value = t;
    // stat layer: redraw only when its state changes
    const st = statState(i, t), k = [st.hard.toFixed(2), st.hardOn.toFixed(2), st.dens.toFixed(2), st.densOn.toFixed(2), st.ri.toFixed(2), st.riOn.toFixed(2), st.ghostRi ? 1 : 0, st.ghostHard].join("|");
    if (k !== c.statKey) { c.statKey = k; ART.paintStats(c.statCv, c.def, st); c.statTex.needsUpdate = true; }
    // compare chip
    let chipOn = 0, ck = "";
    if (i === 1 && st.ghostHard) { chipOn = sm(T.scr - 0.1, T.scr + 0.25, t) * (1 - sm(E2 + 0.1, E2 + 0.5, t)); ck = DEF(0).name + "|" + DEF(0).hard; }
    if (i === 2 && st.ghostRi) { chipOn = sm(T.qtz - 0.1, T.qtz + 0.25, t) * (1 - sm(LE(6) + 0.2, LE(6) + 0.7, t)); ck = DEF(0).name + "|" + DEF(0).ri.toFixed(2); }
    c.chip.visible = chipOn > 0.01; if (c.chip.visible) { if (ck !== c.chipKey) { c.chipKey = ck; const [a, b] = ck.split("|"); ART.paintChip(c.chipCv, a, b); c.chipTex.needsUpdate = true; } c.chip.material.uniforms.uOpaque.value = chipOn; const s = 0.9 + 0.1 * outBack(chipOn); c.chip.scale.set(s, s, 1); }
  });
  // rays behind the hero while the foil is lit
  const dP = CARDS[2].g.position, ra = sm(HOLO_ON - 0.2, HOLO_ON + 0.8, t) * (1 - sm(S7 + 0.2, S7 + 0.9, t) * 0.6) * (t >= S8 ? 0.55 : 1);
  rays.visible = ra > 0.01; rayMat.uniforms.uAmt.value = ra * 0.9; rayMat.uniforms.uT.value = t; rays.position.set(dP.x, dP.y + 0.1, dP.z - 0.5);
  // props
  const la = t >= S7 - 0.05 && t < S8 + 0.4 ? sm(S7 - 0.05, S7 + 0.45, t) * (1 - sm(S8 - 0.1, S8 + 0.4, t)) : 0; const gx = sm(T.graph - 0.15, T.graph + 0.35, t), lal = la * (1 - gx), lag = la * gx; lattice.visible = lal > 0.01; lattice.scale.setScalar(Math.max(0.01, outBack(lal)) * 0.72); graphite.visible = lag > 0.01; graphite.scale.setScalar(Math.max(0.01, outBack(lag)) * 0.78); graphite.position.set(0.5, 3.35 + 0.08 * Math.sin(t * 1.2), 1.2); graphite.rotation.set(0.5, t * 0.35, 0.05); lattice.position.set(0.5, 3.35 + 0.08 * Math.sin(t * 1.2), 1.2); lattice.rotation.set(0.35, t * 0.5, 0.15);
  pencil.visible = t >= S7 - 0.15 && t < S8 + 0.3; { const pa = sm(S7 - 0.15, S7 + 0.4, t) * (1 - sm(S8, S8 + 0.3, t)); pencil.position.y = 0.17 + (1 - out3(pa)) * 2.0; pencil.userData.lead.material.emissiveIntensity = 0.9 * sm(T.graph - 0.1, T.graph + 0.3, t); }
  { const cs = 1 + 1.1 * sm(S8 - 0.4, S8 + 0.4, t); crystals.children.forEach((m, i) => { m.rotation.y = i * 0.7 + 0.5 * t * (t >= S8 ? 1 : 0); m.scale.setScalar(cs); m.position.z = [3.7, 3.0, 3.2][i] + (t >= S8 - 0.4 ? [0.55, 0.9, 0.7][i] : 0); }); }
  drawSparks(t); placeCamera(t);
  rimA.intensity = 120 + 80 * sm(HOLO_ON, HOLO_ON + 0.5, t); rimB.intensity = rimA.intensity;
  renderer.render(scene, camera);
}

const ready = (async () => {
  try { await document.fonts.load('800 80px "Baloo 2"'); await document.fonts.load('800 60px "Google Sans Flex"'); await document.fonts.load('700 60px "Google Sans Flex"'); await document.fonts.ready; } catch (e) {}
  BACKTEX = tex(ART.paintBack());
  CARDS = ART.DECK.map((k) => ART.MIN[k]).map(makeCard);
})();
(window.__vf = window.__vf || {}).buildReady = Object.assign(window.__vf.buildReady || {}, { foil: ready });
function safe(t) { try { frame(t); } catch (e) { const d = document.getElementById("err") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "err" })); d.style.cssText = "position:absolute;left:10px;top:10px;background:#a00;color:#fff;font:20px monospace;padding:8px;z-index:9"; d.textContent = "3D scene error: " + e.message; console.error(e); } }
vfrey.onFrame(safe); ready.then(() => safe(0));
