// Block Fable world: a sunny block-built town, 1 unit = 1 metre. Street runs along z (x -5..5), the square lies at z -30..-76.
import * as THREE from "three";
import { Kit, rng } from "./kit.js";

export const PAL = {
  cream: "#F6E7C6", sand: "#EBD2A2", terra: "#D2663D", coral: "#EE8664", mustard: "#EDB93C", teal: "#2F9490", deepTeal: "#1F6A6E", sage: "#93B97C",
  leaf: "#4C9C4B", leaf2: "#7DBB50", leaf3: "#2F7F47", plum: "#7C4C70", sky: "#86BDEA", slate: "#4E617D", brick: "#B8553B", wood: "#A8714A", darkWood: "#6B4430",
  glass: "#3F7596", glassHi: "#A9D8F0", stone: "#B2A9B4", asph: "#80788F", white: "#FFF8EA", iron: "#4A4750", rust: "#B8562B", rust2: "#8E3E1F", gold: "#FFC83A",
};
const P = PAL;

// local frame helper: place boxes in a building's own frame (front faces +z), then turn and move it into the world
export function frame(kit, x, z, ry = 0, y0 = 0) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const to = (lx, lz) => [x + lx * c + lz * s, z - lx * s + lz * c];
  return {
    kit, ry,
    b(lx, ly, lz, w, h, d, col, o = {}) { const [wx, wz] = to(lx, lz); kit.box(wx, y0 + ly, wz, w, h, d, col, Object.assign({}, o, { ry: ry + (o.ry || 0) })); },
    base(lx, ly0, lz, w, h, d, col, o = {}) { this.b(lx, ly0 + h / 2, lz, w, h, d, col, o); },
    cyl(lx, ly0, lz, rt, rb, h, col, o = {}) { const [wx, wz] = to(lx, lz); kit.cyl(wx, y0 + ly0, wz, rt, rb, h, col, Object.assign({}, o, { ry: ry + (o.ry || 0) })); },
    sph(lx, ly, lz, r, col, o = {}) { const [wx, wz] = to(lx, lz); kit.sph(wx, y0 + ly, wz, r, col, o); },
    to,
  };
}

function window3(f, lx, ly, lz, w, h, shutter, box) {
  f.b(lx, ly, lz, w + 0.34, h + 0.34, 0.14, P.white, { r: 0.05 });            // frame
  f.b(lx, ly, lz + 0.05, w, h, 0.1, P.glass, { r: 0.03, noAo: true });        // glass
  f.b(lx - w * 0.22, ly + h * 0.2, lz + 0.11, w * 0.28, h * 0.55, 0.03, P.glassHi, { r: 0.01, noAo: true, jit: 0 }); // sun streak
  f.b(lx, ly, lz + 0.12, 0.08, h, 0.04, P.white, { r: 0.01, noAo: true }); f.b(lx, ly + h * 0.1, lz + 0.12, w, 0.08, 0.04, P.white, { r: 0.01, noAo: true });
  f.b(lx, ly - h / 2 - 0.2, lz + 0.14, w + 0.6, 0.16, 0.32, P.cream, { r: 0.05 });  // sill
  if (shutter) { f.b(lx - w / 2 - 0.42, ly, lz + 0.06, 0.5, h + 0.2, 0.1, shutter, { r: 0.03 }); f.b(lx + w / 2 + 0.42, ly, lz + 0.06, 0.5, h + 0.2, 0.1, shutter, { r: 0.03 }); }
  if (box) { f.b(lx, ly - h / 2 - 0.5, lz + 0.35, w + 0.2, 0.34, 0.4, P.wood, { r: 0.05 }); for (let i = 0; i < 4; i++) f.sph(lx - w * 0.36 + i * w * 0.24, ly - h / 2 - 0.22, lz + 0.35, 0.17, [P.coral, P.mustard, P.white, P.coral][i], { jit: 0.1, seg: 8 }); }
}

export function house(kit, x, z, ry, w, d, floors, o = {}) {
  const f = frame(kit, x, z, ry), r = kit.r, fh = 3.3, H = floors * fh + 0.6;
  const wall = o.wall || P.cream, roof = o.roof || P.terra, trim = o.trim || P.white, shut = o.shutter || P.teal;
  f.base(0, 0, 0, w, 0.7, d, o.plinth || P.stone, { r: 0.08 });
  f.base(0, 0.7, 0, w - 0.1, H - 0.7, d - 0.1, wall, { r: 0.12 });
  for (let k = 1; k < floors; k++) f.b(0, 0.6 + k * fh, 0, w + 0.2, 0.3, d + 0.2, trim, { r: 0.06 });
  f.b(0, H, 0, w + 0.45, 0.4, d + 0.45, trim, { r: 0.08 });
  // front windows and door
  const n = Math.max(2, Math.floor(w / 3.6)), doorI = o.door == null ? Math.floor(n / 2) : o.door;
  for (let k = 0; k < floors; k++) for (let i = 0; i < n; i++) {
    const lx = -w / 2 + (i + 0.5) * (w / n), ly = 0.6 + k * fh + 2.0;
    if (k === 0 && i === doorI) continue;
    window3(f, lx, ly, d / 2 + 0.03, 1.5, 1.7, (i + k) % 2 === 0 ? shut : null, k === 1 || (k === 0 && o.flowers));
  }
  { const lx = -w / 2 + (doorI + 0.5) * (w / n); f.b(lx, 1.85, d / 2 + 0.06, 1.9, 3.2, 0.2, o.door1 || P.darkWood, { r: 0.12 }); f.b(lx, 3.3, d / 2 + 0.06, 1.9, 0.5, 0.22, o.door1 || P.darkWood, { r: 0.2 });
    f.b(lx, 3.9, d / 2 + 0.5, 3.1, 0.22, 1.2, o.awning || P.coral, { r: 0.08 }); f.b(lx, 3.65, d / 2 + 1.05, 3.1, 0.2, 0.1, trim, { r: 0.04 }); f.b(lx - 0.5, 1.6, d / 2 + 0.2, 0.18, 0.18, 0.1, P.mustard, { r: 0.06 });
    f.b(lx, 0.12, d / 2 + 0.7, 2.6, 0.24, 1.3, P.stone, { r: 0.06 }); }
  // side windows
  for (let k = 0; k < floors; k++) for (const sx of [-1, 1]) for (const lz of [-d * 0.22, d * 0.22]) { const sub = frame(kit, ...f.to(sx * w / 2, lz), ry + sx * Math.PI / 2); window3(sub, 0, 0.6 + k * fh + 2.0, 0.03, 1.4, 1.6, null, false); }
  // stepped roof along the ridge (ridge parallel to the street)
  const steps = Math.ceil((d + 1) / 1.5 / 2); const rc = [roof, o.roof2 || roof];
  for (let j = 0; j < steps; j++) { const dd = d + 1.0 - j * (d + 1.0) / steps * 0.94; f.b(0, H + 0.2 + 0.36 + j * 0.72, 0, w + 0.9, 0.72, dd, rc[j % 2], { r: 0.1, jit: 0.08 }); }
  f.b(0, H + 0.4 + steps * 0.72, 0, w + 1.0, 0.3, 0.5, o.cap || P.coral, { r: 0.1 });
  if (o.chimney !== false) { const cx = (r() - 0.5) * w * 0.5; f.b(cx, H + 2.3, -d * 0.2, 1.0, 2.4, 1.0, P.brick, { r: 0.08 }); f.b(cx, H + 3.6, -d * 0.2, 1.3, 0.3, 1.3, P.stone, { r: 0.06 }); }
  return f;
}

export function tree(kit, x, z, s = 1, kind = 0) {
  const r = kit.r; kit.cyl(x, 0, z, 0.22 * s, 0.34 * s, 2.4 * s, P.darkWood, { seg: 8 });
  const cols = [P.leaf, P.leaf2, P.leaf3];
  if (kind === 0) { const blobs = [[0, 3.8, 0, 1.9], [1.0, 3.2, 0.5, 1.4], [-1.0, 3.4, -0.4, 1.5], [0.2, 5.0, 0.2, 1.3], [-0.3, 4.4, 1.0, 1.2]]; for (const [bx, by, bz, br] of blobs) kit.box(x + bx * s, by * s, z + bz * s, br * 2 * s, br * 1.7 * s, br * 2 * s, cols[Math.floor(r() * 3)], { r: br * 0.7 * s, seg: 3, ry: r() * 3 }); }
  else { for (let i = 0; i < 4; i++) kit.box(x, (2.8 + i * 1.5) * s, z, (3.2 - i * 0.7) * s, 1.7 * s, (3.2 - i * 0.7) * s, cols[i % 3 === 0 ? 2 : 0], { r: 0.4 * s, seg: 3, ry: i * 0.5 }); }
}

export function lamp(kit, x, z, ry = 0) { const f = frame(kit, x, z, ry); f.cyl(0, 0, 0, 0.18, 0.26, 0.5, P.iron, { seg: 8 }); f.cyl(0, 0.5, 0, 0.08, 0.1, 4.2, P.iron, { seg: 8 }); f.b(0.5, 4.7, 0, 1.1, 0.1, 0.1, P.iron, { r: 0.03 }); f.b(1.0, 4.4, 0, 0.5, 0.6, 0.5, "#FFF1B8", { r: 0.12, noAo: true }); f.b(1.0, 4.75, 0, 0.62, 0.14, 0.62, P.iron, { r: 0.05 }); }
export function bench(kit, x, z, ry = 0, col = P.wood) { const f = frame(kit, x, z, ry); f.b(0, 0.55, 0, 2.0, 0.12, 0.6, col, { r: 0.04 }); f.b(0, 0.95, -0.28, 2.0, 0.5, 0.1, col, { r: 0.04 }); for (const sx of [-0.8, 0.8]) f.b(sx, 0.28, 0, 0.12, 0.56, 0.5, P.iron, { r: 0.04 }); return f; }
export function planter(kit, x, z, w = 2, ry = 0) { const f = frame(kit, x, z, ry); f.base(0, 0, 0, w, 0.7, 0.8, P.terra, { r: 0.08 }); f.b(0, 0.75, 0, w - 0.1, 0.2, 0.7, P.darkWood, { r: 0.04 }); const r = kit.r; for (let i = 0; i < Math.round(w * 2.5); i++) f.sph(-w / 2 + 0.2 + i * (w - 0.4) / Math.max(1, Math.round(w * 2.5) - 1), 1.0 + r() * 0.2, (r() - 0.5) * 0.4, 0.2 + r() * 0.08, [P.coral, P.mustard, P.white, "#E96B8A", P.leaf2][Math.floor(r() * 5)], { jit: 0.1, seg: 8 }); }
export function hedge(kit, x, z, w, ry = 0) { const f = frame(kit, x, z, ry); f.base(0, 0, 0, w, 1.2, 1.0, P.leaf3, { r: 0.35, seg: 3 }); }

// a stall with a striped awning
export function stall(kit, x, z, ry, col1 = P.coral, col2 = P.cream) {
  const f = frame(kit, x, z, ry); f.base(0, 0, 0, 3.4, 1.1, 1.4, P.wood, { r: 0.06 });
  for (const sx of [-1.6, 1.6]) f.base(sx, 0, -0.55, 0.14, 3.0, 0.14, P.darkWood, { r: 0.04 });
  for (let i = 0; i < 6; i++) f.b(-1.7 + 0.34 + i * 0.68, 3.1 - i * 0.0, 0.1, 0.68, 0.14, 1.9, i % 2 ? col2 : col1, { r: 0.05, rx: 0.12 });
  f.b(0, 1.3, 0.1, 2.4, 0.4, 0.8, P.sand, { r: 0.15 }); for (let i = 0; i < 6; i++) f.sph(-0.9 + i * 0.36, 1.65, 0.1, 0.2, [P.coral, P.mustard, P.leaf2][i % 3], { seg: 8 });
}

// the four-wheeled things
export function vehicleBus(kit) {
  const f = frame(kit, 0, 0, 0); const body = P.cream, st = P.teal;
  f.base(0, 0.55, 0, 2.7, 2.3, 9.5, body, { r: 0.4, seg: 3 }); f.base(0, 1.1, 0, 2.74, 0.5, 9.54, st, { r: 0.12 }); f.b(0, 3.05, 0, 2.5, 0.2, 9.2, P.coral, { r: 0.1 });
  for (let i = 0; i < 6; i++) { f.b(1.37, 2.1, -3.4 + i * 1.4, 0.06, 0.95, 1.05, P.glass, { r: 0.04, noAo: true }); f.b(-1.37, 2.1, -3.4 + i * 1.4, 0.06, 0.95, 1.05, P.glass, { r: 0.04, noAo: true }); }
  f.b(0, 2.1, 4.76, 2.2, 1.1, 0.08, P.glass, { r: 0.04, noAo: true }); f.b(0, 2.1, -4.76, 2.2, 1.1, 0.08, P.glass, { r: 0.04, noAo: true });
  f.b(0.8, 0.9, 4.78, 0.5, 0.35, 0.1, "#FFF1B8", { r: 0.1, noAo: true }); f.b(-0.8, 0.9, 4.78, 0.5, 0.35, 0.1, "#FFF1B8", { r: 0.1, noAo: true });
  f.b(0, 3.35, 3.8, 1.6, 0.35, 0.1, P.mustard, { r: 0.06 });
  const wheels = []; for (const [wx, wz] of [[1.25, 3.1], [-1.25, 3.1], [1.25, -3.0], [-1.25, -3.0]]) { f.cyl(wx, 0.0, wz, 0.55, 0.55, 0.45, P.iron, { rz: Math.PI / 2, seg: 16 }); }
  return f;
}
export function vehicleTruck(kit, load = true) {
  const f = frame(kit, 0, 0, 0);
  f.base(0, 0.6, 2.2, 2.5, 1.5, 2.2, P.mustard, { r: 0.25, seg: 3 }); f.b(0, 2.1, 2.55, 2.2, 0.9, 1.0, P.glass, { r: 0.1, noAo: true }); f.base(0, 1.9, 1.7, 2.5, 0.5, 1.5, P.mustard, { r: 0.15 });
  f.base(0, 0.6, -1.4, 2.6, 0.35, 5.0, P.slate, { r: 0.08 }); for (const sx of [-1.3, 1.3]) f.base(sx, 0.95, -1.4, 0.1, 0.8, 5.0, P.slate, { r: 0.04 });
  f.b(0.8, 1.2, 3.31, 0.5, 0.35, 0.1, "#FFF1B8", { r: 0.1, noAo: true }); f.b(-0.8, 1.2, 3.31, 0.5, 0.35, 0.1, "#FFF1B8", { r: 0.1, noAo: true });
  for (const [wx, wz] of [[1.2, 2.1], [-1.2, 2.1], [1.2, -2.5], [-1.2, -2.5]]) f.cyl(wx, 0.0, wz, 0.55, 0.55, 0.45, P.iron, { rz: Math.PI / 2, seg: 16 });
  if (load) for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) f.b(-0.6 + i * 1.2, 1.25 + 0.55, -2.9 + j * 1.5, 1.1, 0.9, 1.35, P.gold, { r: 0.12, noAo: true });
  return f;
}

// everything fixed in the town. Returns the merged static mesh groups and the lists the scene needs (footprints for physics, anchors).
export function buildTown(scene, renderer) {
  const kit = new Kit(7), R = rng(11), feet = [], A = {};
  const ground = new THREE.Group(); scene.add(ground);
  // -------- ground planes with painted (clean, not pixel) textures
  const tex = (draw, w, h, rx, ry) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = h; draw(cv.getContext("2d"), w, h); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
  const rr = rng(5);
  const cobble = tex((c, w, h) => { c.fillStyle = "#6E6680"; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const off = (y % 2) * 32; const l = 120 + rr() * 36; c.fillStyle = `rgb(${l + 14},${l + 6},${l + 26})`; c.beginPath(); c.roundRect(x * 64 + off + 3, y * 64 + 3, 58, 58, 14); c.fill(); c.fillStyle = "rgba(255,255,255,0.10)"; c.beginPath(); c.roundRect(x * 64 + off + 6, y * 64 + 6, 40, 12, 6); c.fill(); } }, 512, 512, 11, 40);
  const tiles = tex((c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? "#F1E4C9" : "#E8B9A0"; c.fillRect(x * 128, y * 128, 128, 128); c.fillStyle = "rgba(120,70,50,0.16)"; c.fillRect(x * 128, y * 128, 128, 4); c.fillRect(x * 128, y * 128, 4, 128); c.fillStyle = "rgba(255,255,255,0.18)"; c.fillRect(x * 128 + 10, y * 128 + 10, 50, 8); } }, 512, 512, 5, 10);
  const walk = tex((c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? "#EBDDBF" : "#E2D2AE"; c.fillRect(x * 128, y * 128, 128, 128); c.fillStyle = "rgba(120,100,70,0.2)"; c.fillRect(x * 128, y * 128, 128, 3); c.fillRect(x * 128, y * 128, 3, 128); } }, 256, 512, 1, 1);
  const grass = tex((c, w, h) => { c.fillStyle = "#98BF7B"; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(${90 + rr() * 40},${150 + rr() * 50},${80 + rr() * 30},0.18)`; c.beginPath(); c.ellipse(rr() * w, rr() * h, 20 + rr() * 50, 12 + rr() * 30, rr() * 3, 0, 7); c.fill(); } }, 512, 512, 30, 30);
  const mat = (map, rough = 0.9) => new THREE.MeshStandardMaterial({ map, roughness: rough });
  const plane = (w, d, m, x, y, z, rep) => { const g = new THREE.PlaneGeometry(w, d); const p = new THREE.Mesh(g, m); p.rotation.x = -Math.PI / 2; p.position.set(x, y, z); p.receiveShadow = true; ground.add(p); return p; };
  plane(900, 900, mat(grass, 1), 0, -0.02, -60);
  cobble.repeat.set(10 / 3, 150 / 3); plane(10, 150, mat(cobble, 0.85), 0, 0.0, -10);               // main street  (x -5..5, z -85..65)
  cobble.needsUpdate = true;
  const cross = cobble.clone(); cross.repeat.set(120 / 3, 8 / 3); cross.needsUpdate = true; plane(120, 8, mat(cross, 0.85), 0, 0.005, -26);   // cross avenue (z -30..-22)
  tiles.repeat.set(48 / 8, 46 / 8); plane(48, 46, mat(tiles, 0.8), 0, 0.01, -53);                      // the square x -24..24, z -76..-30
  for (const sx of [-1, 1]) { const w = walk.clone(); w.repeat.set(3 / 4, 150 / 8); w.needsUpdate = true; plane(3, 150, mat(w, 0.8), sx * 6.5, 0.16, -10); }  // pavements raised 0.16
  for (const sx of [-1, 1]) { kit.base(sx * 5.12, 0, -10, 0.24, 0.2, 150, P.stone, { r: 0.06, noAo: true }); kit.base(sx * 8.08, 0, -10, 0.24, 0.2, 150, P.stone, { r: 0.06, noAo: true }); }
  // lane dashes
  for (let z = 60; z > -22; z -= 5) kit.base(0, 0.005, z, 0.3, 0.02, 2.4, P.cream, { r: 0.008, noAo: true, seg: 1, jit: 0 });
  // -------- houses along the street (left x<0 faces +x, right faces -x)
  const wallsP = [P.cream, "#F3D6A8", "#F0C9B0", "#E6D9C4", "#D8E6D0", "#F5DCC8"], roofsP = [P.terra, P.slate, P.deepTeal, P.brick, P.plum], shutP = [P.teal, P.coral, P.mustard, P.plum, P.deepTeal], awnP = [P.coral, P.mustard, P.teal, P.terra];
  const lots = [];
  for (const side of [-1, 1]) { let z = 52; while (z > -20) { const w = 9 + Math.floor(R() * 5), d = 8 + Math.floor(R() * 3), fl = 2 + (R() < 0.35 ? 1 : 0); lots.push({ side, z: z - w / 2, w, d, fl }); z -= w + 0.8; } }
  A.bakeryLot = null;
  for (const L of lots) {
    const x = L.side * (8.4 + L.d / 2 + 0.4), ry = L.side < 0 ? Math.PI / 2 : -Math.PI / 2;
    const o = { wall: wallsP[Math.floor(R() * wallsP.length)], roof: roofsP[Math.floor(R() * roofsP.length)], shutter: shutP[Math.floor(R() * shutP.length)], awning: awnP[Math.floor(R() * awnP.length)], flowers: R() < 0.5 };
    // special lots
    if (L.side < 0 && L.z < 12 && L.z > -2 && !A.bakeryLot) { A.bakeryLot = { x, z: L.z, w: L.w, d: L.d }; o.wall = "#F3D6A8"; o.roof = P.terra; o.awning = P.mustard; o.door = 0; }
    house(kit, x, L.z, ry, L.w, L.d, L.fl, o);
    feet.push({ x, z: L.z, hx: L.d / 2 + 0.2, hz: L.w / 2 + 0.2 });
    // a tree or planter in front now and then
    if (R() < 0.5 && !(L.side > 0 && L.z < 36 && L.z > 4)) tree(kit, L.side * 9.2, L.z + (R() - 0.5) * 5, 0.8 + R() * 0.3, R() < 0.3 ? 1 : 0);
  }
  // pavement trees and lamps
  for (let z = 50; z > -20; z -= 14) for (const sx of [-1, 1]) { lamp(kit, sx * 7.4, z, sx < 0 ? 0 : Math.PI); }
  for (let z = 44; z > -18; z -= 9) bench(kit, -7.1, z - 4, Math.PI / 2, P.wood);
  for (let z = 47; z > -18; z -= 9) planter(kit, 7.1, z, 2.2, -Math.PI / 2);
  // -------- bakery oven annex on the pavement side: a big brick oven with an open mouth
  if (A.bakeryLot) {
    const bl = A.bakeryLot, f = frame(kit, bl.x + bl.d / 2 + 0.2, bl.z - bl.w * 0.0, Math.PI / 2);   // local +z faces the street
    A.oven = { x: bl.x + bl.d / 2 + 0.2 + 3.5, z: bl.z + 3.6, y: 1.6 };
    f.b(-3.6, 1.7, 2.15, 4.0, 3.4, 2.6, P.brick, { r: 0.35, seg: 3 });
    f.b(-3.6, 3.85, 2.15, 3.6, 0.9, 2.4, P.brick, { r: 0.3 }); f.b(-3.6, 4.7, 2.15, 1.2, 1.8, 1.2, P.brick, { r: 0.1 });
    f.b(-3.6, 1.6, 3.46, 2.2, 1.9, 0.2, "#2A1A18", { r: 0.5, seg: 3, noAo: true });            // the mouth
    f.b(-3.6, 1.5, 3.3, 1.9, 1.5, 0.2, "#3A1F18", { r: 0.2, noAo: true, jit: 0 });
    for (const sx of [-1.5, 1.5]) f.b(-3.6 + sx, 0.45, 3.4, 0.5, 0.9, 0.5, P.stone, { r: 0.08 });
    f.b(-3.6, 2.9, 3.5, 2.6, 0.35, 0.2, P.stone, { r: 0.08 });
    f.b(0.2, 3.3, 3.7, 3.2, 0.9, 0.12, P.cream, { r: 0.08 });  // sign board (no letters: a loaf drawn in blocks)
    f.sph(0.2, 3.3, 3.8, 0.33, "#D9954F", { sx: 1.6, sy: 0.9 });
  }
  // -------- pay booth (right pavement) with striped awning
  A.booth = { x: 7.0, z: 16, ry: -Math.PI / 2 };
  { const f = frame(kit, 7.0, 16, -Math.PI / 2); f.base(0, 0.16, 0, 4.4, 1.15, 2.4, P.wood, { r: 0.08 });
    for (const sx of [-2.05, 2.05]) f.base(sx, 0.16, -0.95, 0.16, 3.6, 0.16, P.darkWood, { r: 0.04 }); f.base(0, 0.16, -1.1, 4.3, 3.5, 0.12, P.cream, { r: 0.05 });
    for (let i = 0; i < 8; i++) f.b(-2.2 + 0.28 + i * 0.55, 3.85, 0.1, 0.55, 0.16, 3.1, i % 2 ? P.cream : P.coral, { r: 0.05, rx: 0.14 });
    f.b(0, 1.35, 1.0, 4.4, 0.16, 0.9, P.darkWood, { r: 0.05 });  // counter
    for (let i = 0; i < 5; i++) f.b(-1.5 + i * 0.7, 1.5, 1.0, 0.5, 0.2, 0.5, P.gold, { r: 0.07, noAo: true });
  }
  feet.push({ x: 7.0, z: 16, hx: 1.3, hz: 2.4 });
  // -------- cross avenue buildings, depot garage on the cross avenue, hedges
  { const f = frame(kit, -16, -12, 0); }
  for (let i = 0; i < 4; i++) { const x = -42 + i * 9.5; house(kit, x, -14, Math.PI, 9, 8, 2, { wall: wallsP[i % 6], roof: roofsP[(i + 2) % 5], shutter: shutP[i % 5], awning: awnP[i % 4], flowers: true }); feet.push({ x, z: -14, hx: 4.7, hz: 4.2 }); }
  for (let i = 0; i < 4; i++) { const x = 20 + i * 9.5; house(kit, x, -14, Math.PI, 9, 8, 2 + (i % 2), { wall: wallsP[(i + 3) % 6], roof: roofsP[(i + 1) % 5], shutter: shutP[(i + 2) % 5], awning: awnP[(i + 1) % 4] }); feet.push({ x, z: -14, hx: 4.7, hz: 4.2 }); }
  // depot garage (bus house) on the right of the main street end, door facing the street
  { const f = frame(kit, 17.5, -2, -Math.PI / 2); f.base(0, 0, 0, 12, 5, 8, P.sand, { r: 0.2 }); f.b(0, 5.2, 0, 12.6, 0.5, 8.6, P.white, { r: 0.1 }); f.b(0, 2.3, 4.02, 7.4, 4.4, 0.14, P.deepTeal, { r: 0.2 }); for (let i = 0; i < 6; i++) f.b(0, 0.6 + i * 0.65, 4.12, 7.2, 0.1, 0.1, P.teal, { r: 0.03, noAo: true });
    for (let j = 0; j < 4; j++) f.b(0, 5.8 + j * 0.72, 0, 13 - j * 2.4, 0.72, 9 - j * 1.2, j % 2 ? P.terra : "#B9502F", { r: 0.1 }); }
  feet.push({ x: 17.5, z: -2, hx: 4.4, hz: 6.2 });
  // -------- the square: surrounding buildings, trees, fountains, the town hall
  for (const sx of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -36 - i * 9.4, x = sx * 29.5; house(kit, x, z, sx < 0 ? Math.PI / 2 : -Math.PI / 2, 9, 9, 2 + (i % 3 === 0 ? 1 : 0), { wall: wallsP[(i + (sx > 0 ? 2 : 0)) % 6], roof: roofsP[(i + 1) % 5], shutter: shutP[i % 5], awning: awnP[(i + 2) % 4], flowers: true }); feet.push({ x, z, hx: 4.7, hz: 4.7 }); }
  // town hall with a clock tower and a balcony
  { const f = frame(kit, 0, -83, 0); A.hall = { x: 0, z: -83 };
    f.base(0, 0, 0, 34, 1.0, 12, P.stone, { r: 0.15 }); f.base(0, 1.0, 0, 33, 12, 11.5, "#F4E2BE", { r: 0.25, seg: 3 }); f.b(0, 13.4, 0, 35, 0.9, 12.8, P.white, { r: 0.12 });
    for (let k = 0; k < 6; k++) f.b(0, 14.2 + k * 0.9, 0, 36 - k * 4, 0.9, 13.4 - k * 2, k % 2 ? P.deepTeal : "#2A7C80", { r: 0.12 });
    for (let i = 0; i < 6; i++) { const lx = -12.5 + i * 5; f.base(lx, 1.0, 6.4, 1.0, 9, 1.0, P.white, { r: 0.3, seg: 3 }); f.b(lx, 10.2, 6.4, 1.5, 0.5, 1.5, P.white, { r: 0.1 }); }
    for (let i = 0; i < 3; i++) { const lx = -8 + i * 8; f.b(lx, 6.2, 5.8, 2.4, 3.6, 0.2, P.glass, { r: 0.4, seg: 3, noAo: true }); f.b(lx, 4.6, 5.8, 2.6, 0.3, 0.3, P.white, { r: 0.08 }); }
    f.b(0, 2.9, 5.9, 3.6, 3.6, 0.3, P.darkWood, { r: 0.3, seg: 3 }); f.b(0, 1.0 + 0.2, 7.0, 6, 0.3, 2.4, P.stone, { r: 0.08 }); f.b(0, 0.2, 8.0, 7, 0.4, 2, P.stone, { r: 0.08 });
    f.b(0, 10.6, 7.6, 10, 0.5, 3.2, P.white, { r: 0.15 }); for (let i = 0; i < 11; i++) f.b(-4.5 + i * 0.9, 11.4, 8.9, 0.3, 1.0, 0.3, P.white, { r: 0.1 }); f.b(0, 11.9, 8.9, 9.6, 0.2, 0.3, P.white, { r: 0.06 }); A.balcony = { x: 0, y: 11, z: -83 + 7.6 };
    // tower
    f.base(0, 17, -0.5, 8, 14, 8, "#F4E2BE", { r: 0.3, seg: 3 }); f.b(0, 24.6, 3.6, 5.2, 5.2, 0.4, P.white, { r: 1.2, seg: 6 }); f.b(0, 24.6, 3.85, 4.4, 4.4, 0.2, "#FFFBE8", { r: 1.0, seg: 6, noAo: true });
    for (let k = 0; k < 5; k++) f.b(0, 31.4 + k * 1.1, -0.5, 9 - k * 1.7, 1.1, 9 - k * 1.7, k % 2 ? P.deepTeal : "#2A7C80", { r: 0.15 }); f.b(0, 37.1, -0.5, 0.4, 3, 0.4, P.gold, { r: 0.1, noAo: true }); f.sph(0, 38.8, -0.5, 0.7, P.gold, { noAo: true }); feet.push({ x: 0, z: -83, hx: 17.6, hz: 6.4 }); }
  // square decoration: fountains in the front corners, trees in rows, benches, stalls
  for (const sx of [-1, 1]) { const f = frame(kit, sx * 19, -66.5, 0); f.cyl(0, 0, 0, 3.0, 3.2, 0.8, P.stone, { seg: 24 }); f.cyl(0, 0.8, 0, 2.6, 2.6, 0.1, "#6FC1E0", { seg: 24, noAo: true }); f.cyl(0, 0.8, 0, 0.5, 0.7, 2.0, P.stone, { seg: 12 }); f.cyl(0, 2.7, 0, 1.4, 1.2, 0.3, P.stone, { seg: 16 }); f.sph(0, 3.3, 0, 0.45, "#BFE8F4", { noAo: true });
    feet.push({ x: sx * 19, z: -66.5, hx: 3.4, hz: 3.4 }); }
  for (let i = 0; i < 6; i++) for (const sx of [-1, 1]) { tree(kit, sx * 23, -40 - i * 5.8, 0.9 + R() * 0.2, i % 2); }
  for (let i = 0; i < 3; i++) { stall(kit, -22 + i * 3, -73, 0, awnP[i], P.cream); stall(kit, 22 - i * 3, -73, 0, awnP[(i + 2) % 4], P.cream); }
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) bench(kit, sx * 15.5, -69 + i * 2.5 - 0, sx < 0 ? Math.PI / 2 : -Math.PI / 2, P.wood);
  // hedges frame the street ends and the square
  hedge(kit, -13, -29.5, 10, 0); hedge(kit, 13, -29.5, 10, 0);
  // -------- sky dome, clouds, hills
  const dome = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: {}, vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} ", fragmentShader: "varying vec3 vP; void main(){ float h = clamp(vP.y,0.0,1.0); vec3 hor = vec3(0.86,0.93,0.97), mid = vec3(0.45,0.72,0.93), top = vec3(0.16,0.45,0.85); vec3 c = mix(hor, mid, smoothstep(0.0,0.22,h)); c = mix(c, top, smoothstep(0.18,0.8,h)); gl_FragColor = vec4(c,1.0);\n#include <colorspace_fragment>\n}" }));
  scene.add(dome); A.dome = dome;
  const sky = new Kit(21); for (let i = 0; i < 16; i++) { const cx = (R() - 0.5) * 520, cz = -120 - R() * 320, cy = 70 + R() * 50, n = 3 + Math.floor(R() * 3); for (let j = 0; j < n; j++) sky.box(cx + (j - n / 2) * 11 + R() * 4, cy + (R() - 0.3) * 5, cz + (R() - 0.5) * 8, 16 + R() * 10, 7 + R() * 5, 11 + R() * 5, "#FFFDF6", { r: 3, seg: 3, jit: 0.02, noAo: true }); }
  const cloudMesh = sky.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, emissive: "#9FB7D8", emissiveIntensity: 0.35, fog: false }), false); cloudMesh.receiveShadow = false; scene.add(cloudMesh); A.clouds = cloudMesh;
  const hills = new Kit(31); for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2, rad = 330 + R() * 90, x = Math.cos(a) * rad, z = -60 + Math.sin(a) * rad, w = 70 + R() * 70; for (let k = 0; k < 4; k++) hills.box(x, k * 7 + 5, z, w - k * 18, 10 + k * 1.5, w - k * 18, [P.leaf3, P.leaf, "#6CAA55", P.leaf2][k], { r: 4, seg: 3, jit: 0.06 }); }
  const hillMesh = hills.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), false); scene.add(hillMesh);
  const town = kit.mesh(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 })); scene.add(town); A.town = town;
  return { feet, A, kit };
}
