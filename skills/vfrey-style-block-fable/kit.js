// Block Fable kit: merge many bevelled boxes (and a few round shapes) into one vertex-coloured mesh, so a whole town is a handful of draw calls.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _n = new THREE.Matrix3(), _c = new THREE.Color();

export class Kit {
  constructor(seed = 1) { this.P = []; this.N = []; this.C = []; this.I = []; this.n = 0; this.cache = new Map(); this.r = rng(seed); }
  geo(key, make) { let g = this.cache.get(key); if (!g) { g = make(); this.cache.set(key, g); } return g; }
  // g: indexed BufferGeometry; pos/rot: placement; col: hex; ao: how much to darken the underside and the first metre above the ground
  add(g, x, y, z, col, o = {}) {
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0, "YXZ"); _q.setFromEuler(_e); _v.set(x, y, z); _s.set(o.sx || 1, o.sy || 1, o.sz || 1); _m.compose(_v, _q, _s); _n.getNormalMatrix(_m);
    const pa = g.attributes.position, na = g.attributes.normal, base = this.n, j = o.jit == null ? 0.05 : o.jit, k = 1 + (this.r() - 0.5) * 2 * j;
    _c.set(col);
    for (let i = 0; i < pa.count; i++) {
      _v.fromBufferAttribute(pa, i).applyMatrix4(_m); const nn = new THREE.Vector3().fromBufferAttribute(na, i).applyMatrix3(_n).normalize(), ny = nn.y;
      const sh = k * (o.noAo ? 1 : (ny < -0.5 ? 0.72 : 1) * (0.84 + 0.16 * Math.min(1, Math.max(0, _v.y) / 1.4)));
      this.P.push(_v.x, _v.y, _v.z); this.N.push(nn.x, nn.y, nn.z);
      this.C.push(_c.r * sh, _c.g * sh, _c.b * sh);
    }
    const ia = g.index; if (ia) for (let i = 0; i < ia.count; i++) this.I.push(base + ia.getX(i)); else for (let i = 0; i < pa.count; i++) this.I.push(base + i); this.n += pa.count;
  }
  box(x, y, z, w, h, d, col, o = {}) { // centre x,y,z
    const r = o.r != null ? o.r : Math.min(0.1, Math.min(w, h, d) * 0.28), seg = o.seg || 2;
    const g = this.geo(`b${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${r.toFixed(3)}|${seg}`, () => new RoundedBoxGeometry(w, h, d, seg, r)); this.add(g, x, y, z, col, o);
  }
  // sits on y0 rather than being centred
  base(x, y0, z, w, h, d, col, o = {}) { this.box(x, y0 + h / 2, z, w, h, d, col, o); }
  cyl(x, y0, z, rt, rb, h, col, o = {}) { const g = this.geo(`c${rt}|${rb}|${h}|${o.seg || 16}`, () => new THREE.CylinderGeometry(rt, rb, h, o.seg || 16, 1)); this.add(g, x, y0 + h / 2, z, col, o); }
  sph(x, y, z, r, col, o = {}) { const g = this.geo(`s${r}|${o.seg || 14}`, () => new THREE.SphereGeometry(r, o.seg || 14, (o.seg || 14) >> 1)); this.add(g, x, y, z, col, o); }
  mesh(mat, shadow = true) {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(this.P, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(this.N, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(this.C, 3));
    g.setIndex(this.n > 65535 ? new THREE.Uint32BufferAttribute(this.I, 1) : new THREE.Uint16BufferAttribute(this.I, 1));
    const m = new THREE.Mesh(g, mat); m.castShadow = shadow; m.receiveShadow = true; return m;
  }
}
