// Keyword gold blocks: a cream block with the spoken word turns gold in the air, falls with baked Rapier physics, lands in the street.
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { poseAt, holdRender } from "./physics-bake.js";
import { bakeAll } from "./physics.js";
import { rng } from "./kit.js";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

// ---- painted faces
function faceTex(w, h, lines, gold) {
  const k = clamp(1024 / Math.max(w, h), 40, 512), cw = Math.max(64, Math.round(w * k)), ch = Math.max(64, Math.round(h * k)), cv = document.createElement("canvas"); cv.width = cw; cv.height = ch; const c = cv.getContext("2d");
  const g = c.createLinearGradient(0, 0, 0, ch);
  if (gold) { g.addColorStop(0, "#FFE680"); g.addColorStop(0.45, "#FFC62E"); g.addColorStop(1, "#E3980F"); } else { g.addColorStop(0, "#FBF6EC"); g.addColorStop(1, "#E4D8C2"); }
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  const s = c.createLinearGradient(0, 0, cw, ch); s.addColorStop(0.3, "rgba(255,255,255,0)"); s.addColorStop(0.42, "rgba(255,255,255,0.38)"); s.addColorStop(0.5, "rgba(255,255,255,0)"); s.addColorStop(0.62, "rgba(255,255,255,0.2)"); s.addColorStop(0.68, "rgba(255,255,255,0)");
  c.fillStyle = s; c.fillRect(0, 0, cw, ch);
  c.lineWidth = Math.max(5, cw * 0.012); c.strokeStyle = gold ? "#D78F0B" : "#CBBFA8"; c.strokeRect(cw * 0.035, ch * 0.05, cw * 0.93, ch * 0.9);
  c.lineWidth = Math.max(2, cw * 0.005); c.strokeStyle = gold ? "#FFF0A6" : "#FFFFFF"; c.strokeRect(cw * 0.05, ch * 0.075, cw * 0.9, ch * 0.85);
  if (lines && lines.length) {
    const total = lines.reduce((a, l) => a + l[1], 0); let px = Math.min(ch * 0.72 / total, ch * 0.62);
    // fit width
    c.font = `800 ${px}px "Baloo 2", sans-serif`; let wmax = Math.max(...lines.map((l) => { c.font = `800 ${px * l[1]}px "Baloo 2", sans-serif`; return c.measureText(l[0]).width; })); if (wmax > cw * 0.8) px *= (cw * 0.8) / wmax;
    let y = ch / 2 - (total * px) / 2;
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    for (const [txt, rel] of lines) {
      const fs = px * rel; c.font = `800 ${fs}px "Baloo 2", sans-serif`; const by = y + fs * 0.8;
      c.fillStyle = gold ? "rgba(255,246,190,0.95)" : "#FFFFFF"; c.fillText(txt, cw / 2 + fs * 0.03, by + fs * 0.045);           // lit lip below the cut
      c.fillStyle = gold ? "#6E3F00" : "#6B5E55"; c.fillText(txt, cw / 2, by);
      y += fs;
    }
  }
  const t = new THREE.CanvasTexture(c.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const goldMat = (map) => new THREE.MeshStandardMaterial({ map, metalness: 0.62, roughness: 0.34, envMapIntensity: 1.7 });
const creamMat = (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.8, transparent: true });
const starTex = (() => { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d"); const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.25, "rgba(255,244,190,0.8)"); g.addColorStop(1, "rgba(255,220,120,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128);
  c.fillStyle = "rgba(255,255,255,0.95)"; for (const [w, h] of [[120, 10], [10, 120]]) { c.beginPath(); c.moveTo(64 - w / 2, 64); c.lineTo(64, 64 - h / 2); c.lineTo(64 + w / 2, 64); c.lineTo(64, 64 + h / 2); c.closePath(); c.fill(); } const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; })();

export function blockMesh(e) {
  const [w, h, d] = e.size, geo = new RoundedBoxGeometry(w, h, d, 3, Math.min(e.bevel || 0.14, Math.min(w, h, d) * 0.12));
  const plain = faceTex(w, h, null, true), front = faceTex(w, h, e.text, true), side = faceTex(d, h, e.text, true), cf = faceTex(w, h, e.text, false), cs = faceTex(d, h, e.text, false), cp = faceTex(w, h, null, false);
  const gm = e.text ? [goldMat(side), goldMat(side), goldMat(e.topText ? front : plain), goldMat(plain), goldMat(front), goldMat(front)] : Array(6).fill(0).map(() => goldMat(plain));
  const m = new THREE.Mesh(geo, gm); m.castShadow = true; m.receiveShadow = true;
  const g = new THREE.Group(); g.add(m);
  let cream = null; if (e.text) { const cm = [creamMat(cs), creamMat(cs), creamMat(cp), creamMat(cp), creamMat(cf), creamMat(cf)]; cream = new THREE.Mesh(geo, cm); cream.scale.setScalar(1.012); g.add(cream); cream.userData.mats = cm; }
  g.visible = false; return { g, m, cream, e };
}

export function makeBlocks({ scene, camera, T, events, rain, statics, gravity = -30 }) {
  const group = new THREE.Group(); scene.add(group);
  const items = [], R = rng(2024);
  const mk = (e) => { const r = blockMesh(e); group.add(r.g); return r; };
  events.forEach((e, i) => items.push(mk(e, i)));
  rain.forEach((e) => { const it = mk(e, -1); items.push(it); });
  let baked = null, land = [];
  const ready = (async () => { await RAPIER.init(); const r = bakeAll(RAPIER, { events, rain, statics, T, gravity }); baked = r.baked; land = r.land; })();
  holdRender("blocks", ready);
  const pose = [];
  function update(t) {
    if (!baked) return;
    const all = [...events, ...rain];
    items.forEach((it, i) => {
      const e = all[i], vis = t >= e.t0;
      it.g.visible = vis; if (!vis) return;
      poseAt(baked, i, t, pose); it.g.position.set(pose[0], pose[1], pose[2]); it.g.quaternion.set(pose[3], pose[4], pose[5], pose[6]);
      if (it.cream) { const a = 1 - sm(e.tw - 0.05, e.tw + 0.4, t); it.cream.visible = a > 0.01; for (const m of it.cream.userData.mats) m.opacity = a; }
    });
  }
  return { update, land: () => land, baked: () => baked, ready, group, starTex };
}
export { starTex };
