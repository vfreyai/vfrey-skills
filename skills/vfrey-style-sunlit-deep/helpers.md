# Sunlit Deep helpers

Code to paste into `scenes/<idea>/index.html` (the starter already has each of these; this page says what to change and adds the physics bake). Every helper is a pure function of `t`.

## Marine snow (near plane)
22 to 26 dots a shot, depth 1.35 to 1.4, radius 0.8 to 2.6 px, 8 to 30 px a second upward, 14 px side sway.
```js
      function addSnow(shot, depth, count, seed, size) {
        const r = rng(seed), g = el(shot.layers[depth], "g", {}), items = [];
        for (let i = 0; i < count; i++) items.push({ e: el(g, "circle", { fill: "#d9fbff" }), x: -260 + r() * 1600, y: r() * 2400, sp: 8 + r() * 22, ph: r() * TAU, r: (0.8 + r() * 1.8) * (size || 1), a: 0.22 + r() * 0.4 });
        movers.push({ shot, upd: (t) => items.forEach((it) => { const y = ((it.y - it.sp * t) % 2400 + 2400) % 2400 - 240; it.e.setAttribute("cx", f1(it.x + Math.sin(t * 0.4 + it.ph) * 14)); it.e.setAttribute("cy", f1(y)); it.e.setAttribute("r", f1(it.r)); it.e.setAttribute("opacity", it.a.toFixed(2)); }) });
      }
```

## A school of fish
26 to 64 fish, 42 px long, colour `#a8dbe4` to `#d6f3f7` at opacity 0.65 to 0.95, 70 to 120 px a second across; far schools (depth 0.78) are smaller and dimmer. The school path is a sine on a straight line, so any fish at any `t` is a function of `t`.
```js
      function addSchool(shot, depth, o) {
        const r = rng(o.seed), g = el(shot.layers[depth], "g", { opacity: String(o.opacity || 1) }), fish = [];
        for (let i = 0; i < o.n; i++) fish.push({ e: el(g, "path", { d: "M0 0C7 -6 20 -6 30 0C20 6 7 6 0 0ZM30 0L42 -7L40 0L42 7Z", fill: o.color || "#cdeef3" }), ox: (r() - 0.5) * o.spread, oy: (r() - 0.5) * o.spread * 0.55, ph: r() * TAU, s: (0.7 + r() * 0.7) * (o.size || 1), lag: r() * 0.9 });
        const path = (t0) => { const t = t0 - shot.t0; return [o.x0 + o.vx * t + 60 * Math.sin(t * 0.5), o.y0 + o.vy * t + 40 * Math.sin(t * 0.37 + 1)]; };
        movers.push({ shot, upd: (t) => fish.forEach((f) => {
          const c = path(t - f.lag * 0.4), d = path(t - f.lag * 0.4 + 0.1), dx = d[0] - c[0], dy = d[1] - c[1];
          const x = c[0] + f.ox + 22 * Math.sin(t * 1.3 + f.ph), y = c[1] + f.oy + 16 * Math.sin(t * 1.1 + f.ph * 2);
          const ang = Math.atan2(dy, dx) * 57.3 + 8 * Math.sin(t * 5 + f.ph), flipx = o.vx >= 0 ? 1 : -1;
          f.e.setAttribute("transform", "translate(" + f1(x) + " " + f1(y) + ") rotate(" + f1(o.vx >= 0 ? ang : ang + 180) + ") scale(" + f1(f.s) + " " + f1(f.s * (0.9 + 0.2 * Math.sin(t * 9 + f.ph))) + ")");
        }) });
      }
```

## Kelp
5 to 7 blades, 10 to 20 px wide, 200 to 560 px tall, colour from the seabed ramp (`#12586a` far to `#0a3e4d` near).
```js
      function addKelp(shot, depth, x, baseY, h, seed, col) {
        const r = rng(seed), g = el(shot.layers[depth], "g", {}), blades = [];
        const n = 5 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) blades.push({ e: el(g, "path", { fill: "none", stroke: col, "stroke-width": String(10 + r() * 10), "stroke-linecap": "round", opacity: "0.95" }), x: x + (r() - 0.5) * 120, h: h * (0.6 + r() * 0.6), ph: r() * TAU, lean: (r() - 0.5) * 60 });
        movers.push({ shot, upd: (t) => blades.forEach((b) => {
          let d = "M" + f1(b.x) + " " + f1(baseY), px = b.x, py = baseY;
          for (let k = 1; k <= 8; k++) { const u = k / 8; px = b.x + b.lean * u + Math.sin(t * 0.8 + b.ph + u * 2.4) * 34 * u * u; py = baseY - b.h * u; d += "L" + f1(px) + " " + f1(py); }
          b.e.setAttribute("d", d);
        }) });
      }
```

## A seabed with rocks and coral
A smooth ridge closed to the bottom, a three-stop gradient, a 4 px rim, boulders with highlight arcs, 16 caustic specks, and optional coral (3-level recursive branches). One reef per film, in the lit variant (`top #27768a`, `fill #124b57`, `deep #05222b`, `rim #6fc7c0`, `glint #ffe9b8`).
```js
      function smoothClosed(pts, yEnd) {
        let d = "M" + f1(pts[0][0]) + " " + f1(pts[0][1]);
        for (let i = 0; i < pts.length - 1; i++) {
          const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
          d += "C" + f1(p1[0] + (p2[0] - p0[0]) / 6) + " " + f1(p1[1] + (p2[1] - p0[1]) / 6) + " " + f1(p2[0] - (p3[0] - p1[0]) / 6) + " " + f1(p2[1] - (p3[1] - p1[1]) / 6) + " " + f1(p2[0]) + " " + f1(p2[1]);
        }
        return { top: d, closed: d + "L" + f1(pts[pts.length - 1][0]) + " " + yEnd + "L" + f1(pts[0][0]) + " " + yEnd + "Z" };
      }
      let gradN = 0;
      function addFloor(shot, depth, o) {
        // a lit seabed: smooth ridge, a gradient body, a rim of light on top, boulders and caustic specks
        const svg = shot.layers[depth], g = el(svg, "g", {});
        const defs = el(g, "defs", {}), id = "fl" + (++gradN);
        const lg = el(defs, "linearGradient", { id, x1: "0", y1: String(o.yTop - 40), x2: "0", y2: String(o.yTop + 360), gradientUnits: "userSpaceOnUse" });
        el(lg, "stop", { offset: "0", "stop-color": o.top }); el(lg, "stop", { offset: "0.35", "stop-color": o.fill }); el(lg, "stop", { offset: "1", "stop-color": o.deep });
        const sp = smoothClosed(o.pts, 2100);
        el(g, "path", { d: sp.closed, fill: "url(#" + id + ")" });
        el(g, "path", { d: sp.top, fill: "none", stroke: o.rim, "stroke-width": "4", "stroke-linecap": "round", opacity: "0.7" });
        const r = rng(o.seed);
        for (let i = 0; i < (o.rocks || 6); i++) {
          const x = o.x0 + r() * (o.x1 - o.x0), y = o.yTop + 40 + r() * 190, rx = 40 + r() * 90, ry = 22 + r() * 44;
          el(g, "ellipse", { cx: f1(x), cy: f1(y), rx: f1(rx), ry: f1(ry), fill: o.fill, opacity: "0.85" });
          el(g, "path", { d: "M" + f1(x - rx * 0.8) + " " + f1(y - ry * 0.35) + "Q" + f1(x) + " " + f1(y - ry * 1.25) + " " + f1(x + rx * 0.8) + " " + f1(y - ry * 0.3), fill: "none", stroke: o.rim, "stroke-width": "3", "stroke-linecap": "round", opacity: "0.4" });
        }
        if (o.coral) {
          const cr = rng(o.seed + 5);
          for (let i = 0; i < o.coral; i++) {
            const x = o.x0 + cr() * (o.x1 - o.x0), y = o.yTop + 20 + cr() * 90, h0 = 50 + cr() * 90, col = o.coralCols[i % o.coralCols.length];
            let d = "";
            const branch = (bx, by, ang, len, w, depthN) => {
              const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len;
              d += "M" + f1(bx) + " " + f1(by) + "L" + f1(ex) + " " + f1(ey);
              if (depthN > 0) { branch(ex, ey, ang - 0.5 - cr() * 0.3, len * 0.7, w * 0.7, depthN - 1); branch(ex, ey, ang + 0.5 + cr() * 0.3, len * 0.7, w * 0.7, depthN - 1); }
            };
            branch(x, y, -Math.PI / 2 + (cr() - 0.5) * 0.5, h0 * 0.5, 9, 3);
            el(g, "path", { d, fill: "none", stroke: col, "stroke-width": "7", "stroke-linecap": "round", opacity: "0.9" });
            el(g, "ellipse", { cx: f1(x), cy: f1(y + 6), rx: f1(26 + cr() * 24), ry: "12", fill: col, opacity: "0.95" });
          }
        }
        const specks = [];
        for (let i = 0; i < 16; i++) { const x = o.x0 + r() * (o.x1 - o.x0), y = o.yTop + 10 + r() * 150; specks.push({ e: el(g, "ellipse", { fill: o.glint, rx: f1(20 + r() * 40), ry: f1(4 + r() * 6) }), x, y, ph: r() * TAU }); }
        movers.push({ shot, upd: (t) => specks.forEach((s) => { s.e.setAttribute("cx", f1(s.x + 30 * Math.sin(t * 0.4 + s.ph))); s.e.setAttribute("cy", f1(s.y)); s.e.setAttribute("opacity", (0.18 + 0.16 * Math.sin(t * 1.1 + s.ph)).toFixed(3)); }) });
        return g;
      }
```

## Another creature
Copy `whale.js`, rename the global, and change four things: the thickness table `TH` (a pchip through `[s, thickness]` keys, in units of a 1000 long body), the colour ramp `RAMP` (dorsal to ventral hex), the tail motion in `update` (the sine on the spine, `amp` and phase lag `4.6 s`), and the parts hung on `at(s, u)` (a point at spine fraction s and cross fraction u). A manta ray: a wide flat `TH` (max 0.5 L at s 0.35, nearly zero at the ends), wing beats on the whole spine (`amp` 0.12, lag 2.2), no flukes, a long thin tail. Keep the `local()` points (`head`, `mouth`, `eye`, `blow`) so rings and glyphs still find the head.

## Baked bubbles (vfrey-physics, Rapier 2D)
`bubbles.js` in the starter is analytic. For bubbles that push each other aside, bake them once with Rapier (see `skills/vfrey-physics`: fixed 1/60 s step, bake from 0 to `durationSec`, draw from `poseAt`, `holdRender` until the bake is done). The film used this exact module with the same `__bubbles.init/at` API; bundle it with esbuild into `scenes/<idea>/bubbles.js` (`npx esbuild src/bubbles.js --bundle --format=iife --minify --outfile=scenes/<idea>/bubbles.js`, needs `@dimforge/rapier2d-compat`; the bundle is 3.4 MB because the WASM is inlined, so never commit it).

`src/bubbles.js`:
```js
// Sunlit Deep: breath bubbles rising through the water, baked once with Rapier 2D (gravity inverted: buoyancy), then looked up by time.
// Bubbles push each other aside (colliders), drag limits their speed (linear damping), and each one swells as it climbs (Boyle: less pressure, more volume).
import RAPIER from "@dimforge/rapier2d-compat";
import { bakeWorld, poseAt, holdRender, rng } from "./physics-bake.js";

const UNIT = 100; // one physics unit is 100 px of the 1080 wide frame
let baked = null, info = [], ready = Promise.resolve();

function init(cfg) {
  // cfg: { duration, groups: [{ n, t0, t1, seed }] }
  ready = (async () => {
    await RAPIER.init();
    const world = new RAPIER.World({ x: 0, y: 7.5 }); // buoyancy: up is +y here, the scene flips it when drawing
    const bodies = [];
    cfg.groups.forEach((g, gi) => {
      const r = rng(g.seed || 7 + gi);
      for (let k = 0; k < g.n; k++) {
        const r0 = 0.07 + r() * 0.12, te = g.t0 + ((g.t1 - g.t0) * (k + r() * 0.7)) / g.n;
        const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation((r() - 0.5) * 0.3, 0).setLinearDamping(2.3 + r() * 0.6).setGravityScale(0.8 + r() * 0.4));
        world.createCollider(RAPIER.ColliderDesc.ball(r0).setRestitution(0.15).setFriction(0).setDensity(0.6), body);
        body.setEnabled(false);
        bodies.push(body);
        info.push({ r0, te, ph: r() * 6.28, sway: 0.5 + r() * 1.2 });
      }
    });
    baked = bakeWorld({
      world, bodies, duration: cfg.duration, dim: 2,
      onStep: (s, t) => bodies.forEach((b, i) => {
        const o = info[i];
        if (!b.isEnabled() && t >= o.te) { b.setEnabled(true); b.setLinvel({ x: 0, y: 0.6 }, true); }
        if (b.isEnabled()) { b.resetForces(true); b.addForce({ x: o.sway * 0.05 * Math.sin(t * 1.6 + o.ph), y: 0 }, true); }
      }),
    });
    world.free();
  })();
  holdRender("physics", ready);
  return ready;
}

const pose = [];
function at(i, t) {
  if (!baked || !info[i]) return null;
  const o = info[i], age = t - o.te;
  if (age < 0 || age > 9) return null;
  poseAt(baked, i, t, pose);
  const rise = pose[1];
  const r = o.r0 * UNIT * (1 + 0.1 * rise); // swells as it climbs
  return { x: pose[0] * UNIT, y: -pose[1] * UNIT, r, a: Math.min(1, age / 0.25) * 0.95, te: o.te };
}
window.__bubbles = { init, at, get ready() { return ready; }, emitAt: (i) => (info[i] ? info[i].te : 0) };
```

`src/physics-bake.js` is the one in `skills/vfrey-physics/`:
```js
// physics-bake.js (vfrey-physics): turns a live Rapier world into a pure function of time. Plain ES module, no imports: it works for
// Rapier 2D and 3D. Copy it next to your scene source (src/<idea>/physics-bake.js) and import it; esbuild bundles it.
//
//   const baked = bakeWorld({ world, bodies: [a, b, c], duration: vfrey.timing.durationSec, dim: 3 });   // steps once, from t = 0
//   poseAt(baked, 1, t, out);   // body 1 at time t (any t, any order): out = [x, y, z, qx, qy, qz, qw] (3D) or [x, y, angle] (2D)
//
// The world must be built the same way every time (fixed order of bodies, fixed numbers, a seeded random if any): Rapier then gives the same result on every run.

/** Step `world` from its current state, `ceil(duration / step) + 1` samples long, and record every body each step (sample 0 is before the first step). */
export function bakeWorld({ world, bodies, duration, step = 1 / 60, dim = 3, onStep }) {
  if (!(duration >= 0)) throw new Error("bakeWorld: duration must be a number of seconds");
  if (dim !== 2 && dim !== 3) throw new Error("bakeWorld: dim is 2 or 3");
  const stride = dim === 3 ? 7 : 3, samples = Math.ceil(duration / step - 1e-9) + 1, data = new Float64Array(samples * bodies.length * stride);
  world.timestep = step;   // fixed, whatever the video fps is
  const record = (s) => {
    for (let b = 0; b < bodies.length; b++) {
      const p = bodies[b].translation(), r = bodies[b].rotation(), o = (s * bodies.length + b) * stride;
      if (dim === 3) { data[o] = p.x; data[o + 1] = p.y; data[o + 2] = p.z; data[o + 3] = r.x; data[o + 4] = r.y; data[o + 5] = r.z; data[o + 6] = r.w; }
      else { data[o] = p.x; data[o + 1] = p.y; data[o + 2] = r; }   // 2D: rotation() is an angle in radians
    }
  };
  record(0);
  for (let s = 1; s < samples; s++) { if (onStep) onStep(s, s * step); world.step(); record(s); }
  return { step, samples, count: bodies.length, stride, dim, data };
}

/** Pose of body `i` at time `t` (seconds), written into `out` and returned. Pure: the same (baked, i, t) always gives the same numbers. */
export function poseAt(baked, i, t, out = new Array(baked.stride)) {
  const { step, samples, count, stride, dim, data } = baked;
  const f = Math.min(Math.max(t / step, 0), samples - 1), a = Math.floor(f), b = Math.min(a + 1, samples - 1), k = f - a;
  const oa = (a * count + i) * stride, ob = (b * count + i) * stride;
  if (dim === 2) {
    out[0] = data[oa] + (data[ob] - data[oa]) * k; out[1] = data[oa + 1] + (data[ob + 1] - data[oa + 1]) * k;
    // Rapier wraps the angle to (-pi, pi]: blend along the shortest arc
    let turn = data[ob + 2] - data[oa + 2]; turn -= Math.round(turn / (2 * Math.PI)) * 2 * Math.PI;
    out[2] = data[oa + 2] + turn * k;
    return out;
  }
  for (let c = 0; c < 3; c++) out[c] = data[oa + c] + (data[ob + c] - data[oa + c]) * k;
  // rotation: shortest-path normalised lerp of the two unit quaternions (steps are 1/60 s apart, so the angle between them is small)
  let dot = 0; for (let c = 3; c < 7; c++) dot += data[oa + c] * data[ob + c];
  const sign = dot < 0 ? -1 : 1; let len = 0;
  for (let c = 3; c < 7; c++) { out[c] = data[oa + c] + (sign * data[ob + c] - data[oa + c]) * k; len += out[c] * out[c]; }
  len = Math.sqrt(len) || 1; for (let c = 3; c < 7; c++) out[c] /= len;
  return out;
}

/**
 * Makes the renderer wait for `promise` (the Rapier load and the bake) before it captures the first frame: vfrey's runtime holds
 * render-ready until every promise in `window.__vf.buildReady` settles. Call it at load, before the first await.
 */
export function holdRender(key, promise) {
  const vf = (window.__vf = window.__vf || {});
  (vf.buildReady = vf.buildReady || {})[key] = promise;
  return promise;
}

/** A seeded random number generator (mulberry32): `const r = rng(7); r()` gives the same numbers in the same order on every run. Never `Math.random()`. */
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
```
