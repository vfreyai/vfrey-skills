// Block Fable people: capsule limbs, a round head, a rounded torso, a painted face. Not square-headed pixel figures.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { rng } from "./kit.js";

const G = {}, M = {};
const geo = (k, f) => G[k] || (G[k] = f());
const mat = (c, rough = 0.72) => M[c + rough] || (M[c + rough] = new THREE.MeshStandardMaterial({ color: c, roughness: rough }));
export const SKIN = ["#F2C9A0", "#E3A877", "#C98B5B", "#9C6540", "#6E4429", "#F6D7B8"];
export const SHIRT = ["#EE8664", "#EDB93C", "#2F9490", "#7C4C70", "#86BDEA", "#93B97C", "#F6E7C6", "#D2663D", "#4E617D", "#E96B8A"];
export const PANTS = ["#4E617D", "#6B4430", "#2E3E56", "#8C7A62", "#3B5C52", "#5C4A66"];
export const HAIR = ["#2A1D18", "#5B3A22", "#C98B3A", "#8E3E1F", "#D9D4CC", "#1A1A22"];

function mesh(g, m, cast = true) { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; return o; }

export function makePerson(seed, o = {}) {
  const r = rng(seed * 7919 + 13), pick = (a) => a[Math.floor(r() * a.length)];
  const skin = o.skin || pick(SKIN), shirt = o.shirt || pick(SHIRT), pants = o.pants || pick(PANTS), hair = o.hair || pick(HAIR);
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const cap = geo("cap", () => new THREE.CapsuleGeometry(0.095, 0.5, 4, 10)), cap2 = geo("cap2", () => new THREE.CapsuleGeometry(0.078, 0.22, 4, 10)), cap3 = geo("cap3", () => new THREE.CapsuleGeometry(0.068, 0.26, 4, 10));
  const legs = [], arms = [];
  for (const sx of [-1, 1]) {
    const pv = new THREE.Group(); pv.position.set(sx * 0.13, 0.82, 0); const l = mesh(cap, mat(pants)); l.position.y = -0.36; pv.add(l);
    const shoe = mesh(geo("shoe", () => new RoundedBoxGeometry(0.2, 0.12, 0.36, 2, 0.05)), mat(o.shoe || "#3A2F30", 0.6)); shoe.position.set(0, -0.76, 0.07); pv.add(shoe); body.add(pv); legs.push(pv);
    const av = new THREE.Group(); av.position.set(sx * 0.33, 1.38, 0); const s1 = mesh(cap2, mat(shirt)); s1.position.y = -0.14; const s2 = mesh(cap3, mat(skin)); s2.position.y = -0.4; const hd = mesh(geo("hand", () => new THREE.SphereGeometry(0.08, 10, 8)), mat(skin)); hd.position.y = -0.58;
    av.add(s1, s2, hd); body.add(av); arms.push(av);
  }
  const torso = mesh(geo("torso", () => new RoundedBoxGeometry(0.52, 0.62, 0.32, 3, 0.14)), mat(shirt)); torso.position.y = 1.12; body.add(torso);
  const hip = mesh(geo("hip", () => new RoundedBoxGeometry(0.5, 0.22, 0.31, 3, 0.1)), mat(pants)); hip.position.y = 0.86; body.add(hip);
  if (o.stripe) { const st = mesh(geo("stripe", () => new RoundedBoxGeometry(0.54, 0.09, 0.34, 2, 0.04)), mat(o.stripe)); st.position.y = 1.15; body.add(st); }
  const head = new THREE.Group(); head.position.y = 1.7; body.add(head);
  const sk = mesh(geo("head", () => new THREE.SphereGeometry(0.24, 20, 14)), mat(skin, 0.6)); sk.scale.set(1, 1.04, 1); head.add(sk);
  for (const sx of [-1, 1]) { const e = mesh(geo("eye", () => new THREE.SphereGeometry(0.03, 8, 6)), mat("#26201F", 0.4), false); e.scale.set(0.9, 1.5, 0.5); e.position.set(sx * 0.088, 0.03, 0.222); head.add(e); }
  const sm = mesh(geo("smile", () => new THREE.TorusGeometry(0.06, 0.013, 6, 12, Math.PI)), mat("#6B2F2A", 0.5), false); sm.rotation.z = Math.PI; sm.position.set(0, -0.04, 0.228); sm.scale.set(1, 0.8, 0.6); head.add(sm);
  const nose = mesh(geo("nose", () => new THREE.SphereGeometry(0.03, 8, 6)), mat(skin, 0.6), false); nose.position.set(0, -0.005, 0.245); head.add(nose);
  const hs = o.hairStyle != null ? o.hairStyle : Math.floor(r() * 4);
  if (!o.hat) {
    if (hs === 0) { const h = mesh(geo("hair0", () => new THREE.SphereGeometry(0.255, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)), mat(hair, 0.8)); h.position.set(0, 0.03, -0.015); head.add(h); }
    else if (hs === 1) { const h = mesh(geo("hair0", () => new THREE.SphereGeometry(0.255, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)), mat(hair, 0.8)); h.position.set(0, 0.03, -0.015); head.add(h); const bun = mesh(geo("bun", () => new THREE.SphereGeometry(0.1, 10, 8)), mat(hair, 0.8)); bun.position.set(0, 0.27, -0.08); head.add(bun); }
    else if (hs === 2) { const h = mesh(geo("hair2", () => new RoundedBoxGeometry(0.5, 0.2, 0.5, 2, 0.1)), mat(hair, 0.8)); h.position.set(0, 0.17, -0.02); head.add(h); const b = mesh(geo("hair2b", () => new RoundedBoxGeometry(0.5, 0.34, 0.14, 2, 0.06)), mat(hair, 0.8)); b.position.set(0, 0.0, -0.2); head.add(b); }
    else { for (let i = 0; i < 7; i++) { const c = mesh(geo("curl", () => new THREE.SphereGeometry(0.11, 8, 6)), mat(hair, 0.85)); const a = i / 7 * Math.PI * 2; c.position.set(Math.cos(a) * 0.16, 0.17 + (i % 2) * 0.03, Math.sin(a) * 0.16 - 0.03); head.add(c); } const c2 = mesh(geo("curl", () => new THREE.SphereGeometry(0.11, 8, 6)), mat(hair, 0.85)); c2.position.set(0, 0.25, -0.02); head.add(c2); }
  }
  if (o.hat === "top") { const b = mesh(geo("brim", () => new THREE.CylinderGeometry(0.3, 0.3, 0.04, 24)), mat("#2B2630")); b.position.y = 0.2; const t = mesh(geo("topc", () => new THREE.CylinderGeometry(0.19, 0.2, 0.34, 20)), mat("#2B2630")); t.position.y = 0.38; const band = mesh(geo("band", () => new THREE.CylinderGeometry(0.205, 0.205, 0.07, 20)), mat("#FFC83A", 0.3)); band.position.y = 0.26; head.add(b, t, band); }
  if (o.hat === "chef") { const b = mesh(geo("chefb", () => new THREE.CylinderGeometry(0.2, 0.19, 0.12, 18)), mat("#FFFFFF")); b.position.y = 0.22; const t = mesh(geo("chefc", () => new THREE.SphereGeometry(0.26, 14, 10)), mat("#FFFFFF")); t.scale.set(1, 0.8, 1); t.position.y = 0.4; head.add(b, t); }
  if (o.hat === "cap") { const c = mesh(geo("hair0", () => new THREE.SphereGeometry(0.255, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)), mat(o.hatColor || "#D2663D", 0.8)); c.position.set(0, 0.03, -0.015); const br = mesh(geo("capbr", () => new RoundedBoxGeometry(0.3, 0.04, 0.2, 2, 0.02)), mat(o.hatColor || "#D2663D", 0.8)); br.position.set(0, 0.12, 0.25); head.add(c, br); }
  if (o.hat === "straw") { const b = mesh(geo("brim", () => new THREE.CylinderGeometry(0.34, 0.34, 0.03, 24)), mat("#E6C46E")); b.position.y = 0.18; const t = mesh(geo("strawc", () => new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2)), mat("#E6C46E")); t.position.y = 0.17; head.add(b, t); }
  if (o.mustache) { for (const sx of [-1, 1]) { const m = mesh(geo("must", () => new THREE.CapsuleGeometry(0.022, 0.1, 3, 6)), mat("#2A1D18")); m.rotation.z = Math.PI / 2 + sx * 0.25; m.position.set(sx * 0.06, -0.02, 0.238); head.add(m); } }
  if (o.sash) { const s = mesh(geo("sash", () => new RoundedBoxGeometry(0.1, 0.8, 0.36, 2, 0.04)), mat(o.sash, 0.55)); s.position.set(0, 1.12, 0.0); s.rotation.z = 0.7; s.scale.set(1, 1, 1); body.add(s); const bt = mesh(geo("sbt", () => new THREE.SphereGeometry(0.06, 8, 6)), mat("#FFC83A", 0.3)); bt.position.set(-0.17, 1.28, 0.17); body.add(bt); }
  if (o.apron) { const a = mesh(geo("apron", () => new RoundedBoxGeometry(0.46, 0.7, 0.05, 2, 0.02)), mat("#FFFFFF")); a.position.set(0, 1.0, 0.17); body.add(a); }
  const s = (o.scale || 1) * 0.93; g.scale.setScalar(s);
  return { g, body, legs, arms, head, torso, s };
}

// poses: all pure functions of the phase / time
export function walkPose(p, ph, amp = 1) {
  const sw = Math.sin(ph) * 0.62 * amp; p.legs[0].rotation.x = sw; p.legs[1].rotation.x = -sw; p.arms[0].rotation.x = -sw * 0.8; p.arms[1].rotation.x = sw * 0.8; p.body.position.y = Math.abs(Math.sin(ph)) * 0.05 * amp; p.body.rotation.z = Math.sin(ph) * 0.03 * amp; p.head.rotation.y = 0;
}
export function idlePose(p, t, seed = 0) {
  const k = Math.sin(t * 1.6 + seed) * 0.5; p.legs[0].rotation.x = 0; p.legs[1].rotation.x = 0; p.arms[0].rotation.x = 0.04 * k; p.arms[1].rotation.x = -0.04 * k; p.arms[0].rotation.z = 0.06; p.arms[1].rotation.z = -0.06; p.body.position.y = 0.012 * k; p.body.rotation.z = 0; p.head.rotation.y = Math.sin(t * 0.7 + seed * 2) * 0.35;
}
