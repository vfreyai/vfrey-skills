# Gravity Well: helpers

Everything here is seek-safe: a pure function of the frame time, no timers, no `Math.random` at draw time (seeded `rng` only).

## 1. Shader uniforms (bh.js)
`const GL = BH.create(canvasEl, W, H); GL.draw({ t, cx, cy, R, inc, roll, yaw, spin, rin, rout, exp, seed, star, heat, bloom, vig })`
- `cx`, `cy`: the hole centre in fractions of the design height 1280, origin at the frame centre, y up. From design px: `cx = (x - 360) / 1280`, `cy = (640 - y) / 1280`. Never divide by the render height (1920): the stills and the tick render at 1080x1920 but the design frame is 720x1280.
- `R`: shadow radius, also in 1280ths. `inc`: tilt of the disc plane toward the camera (0.15 to 0.3 rad; 0 is edge-on). `roll`: turn of the whole picture (-0.14 to 0.12 rad). `spin`: disc turn rate (2.4). `rin`, `rout`: disc edges in rs (default 3 and 7.2). `bloom` 0.8, `vig` 0.5. `seed` changes star and strand noise per shot.
- Growing the hole is a shader job: animate `R`, never scale the canvas with the rig.

## 2. The ray law (what the fragment shader does)
Each pixel is a ray with a velocity vector that is NOT normalised each step: `vel -= 1.5 * b2 * pos / (r2 * r2 * r) * dt` where `b2` is the squared impact parameter and rs = 1. Critical impact parameter 2.598 (shadow). Step `dt = clamp(0.075 * r - 0.02, 0.035, 1.5)`, at most 150 steps. A crossing of the y = 0 plane between rin and rout adds disc light: strand noise along the angle, a Doppler factor (left side approaching, brighter), and a four-stop ramp `#4d170a #e06624 #ffc45c #fff5db`. Stars are looked up with the bent exit direction, which is what gives the Einstein ring and the doubled disc over and under the shadow. The photon ring is added analytically from the impact parameter. Normalising `vel` each step is a bug: it makes the shadow far too big.

## 3. Sticker astronaut (astro.js)
`const a = Astro.create("front" | "side" | "back", { id: "aA" }); parent.appendChild(a.g); a.set({ t, heat, light, arms: [[a1, a2], [b1, b2]], legs: [[a1, a2], [b1, b2]], flame, flameAng, look, rot, seed })`
- Angles are degrees of upper and lower segment; the two arms and two legs are drawn from bones, so a bent knee or elbow is always a real joint. Wrap the group in `<g filter="url(#sticker)">` for the cream die-cut halo and the soft drop shadow (the filter is in the starter's `<defs>`).
- `heat` 0..1 warms the suit `#fff1d4 / #efdcbd / #9b7a74` toward `#ffd7a0 / #ff9a5a / #8a2a1c`; `light` -1..1 turns the gradient toward the hole (negative = hole on the left).
- Flame jets: the exhaust leaves toward the hole, so the thrust pushes away from it. `flameAng` sets the jet direction in degrees.
- Draw people from more than one angle: front, side and back are three different bone sets, never a mirrored front.

## 4. Dial (HUD svg, design space 720x1280)
Brass bezel `#ffe3a1 #d9993b #7a4a1e` (r 114, ink 7), face `#fff8e8 #e6d6b6` (r 94), 60 ticks (12 long at 5 px), the YOU hand short and ink, the OUTSIDE hand long and coral `#ef4d37` with a counterweight, a coral smear wedge behind the fast hand, a coral gauge arc at r 82 over 270 degrees on a log scale (1 up to the largest stage ratio). Two readouts under the dial, centred at x -125 and +125 in dial space: each a window 236x88 (ink 6, inner 228x80 with a `#d9993b` 3 px frame) and a chip 54 px tall sitting on its top edge (YOU cream, 132 wide; OUTSIDE coral, 226 wide), chip text Baloo 2 44 px (35 px on screen at scale 0.8), numerals JetBrains Mono 72 px (58 px on screen) with letter-spacing -0.06em. Nothing is drawn before the first number is spoken; then the pair drops in over 0.3 s. YOU shows the first stage's text for the rest of the film; OUTSIDE slides the old text up and out and the next in from below over 0.22 s. The hands: YOU turns at `W0 = 1/7` turn a second, OUTSIDE at `W0 * sqrt(ratio)` so a ratio of 100 is 1.4 turns a second, not 14 (which would strobe at 30 fps); the smear and the gauge show the ratio.

## 5. Rapier debris (the film's version)
The analytic `debris.js` in this folder is what the starter loads. The film itself baked the rocks with Rapier through vfrey-physics (rules 1 to 5 and 7: fixed 1/60 s step, bake 0 to duration, `poseAt` lookup, seeded, `holdRender`). Bundle this with `npx esbuild src/debris.js --bundle --format=iife --minify --outfile=scenes/<idea>/debris.js` (needs `@dimforge/rapier2d-compat` and the `bakeWorld, poseAt, holdRender, rng` helpers from the vfrey-physics skill as `physics-bake.js`). Same API as the analytic one, so swapping is one file.

```js
import RAPIER from "@dimforge/rapier2d-compat";
import { bakeWorld, poseAt, holdRender, rng } from "./physics-bake.js";
const K = 3.9; // pull: circular speed at radius r is sqrt(K / r); units are the shadow radius
let baked = null, info = [], ready = Promise.resolve();
function init(cfg) {
  ready = (async () => {
    await RAPIER.init();
    const world = new RAPIER.World({ x: 0, y: 0 }), r = rng(cfg.seed || 11), bodies = [];
    for (let i = 0; i < cfg.n; i++) {
      const early = i < cfg.early, rad = early ? 1.6 + r() * 1.5 : 2.5 + r() * 0.7, ang = r() * Math.PI * 2;
      const te = early ? 0 : 0.6 + ((cfg.duration - 3.5) * (i - cfg.early + r() * 0.8)) / (cfg.n - cfg.early);
      const size = 0.05 + Math.pow(r(), 1.7) * 0.13, x = Math.cos(ang) * rad, z = Math.sin(ang) * rad, sp = Math.sqrt(K / rad) * (0.9 + r() * 0.14);
      const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, z).setLinvel((z / rad) * sp, (-x / rad) * sp).setLinearDamping(0.010 + r() * 0.022).setAngvel((r() - 0.5) * 5));
      world.createCollider(RAPIER.ColliderDesc.ball(size).setRestitution(0.55).setFriction(0.2).setDensity(1), body);
      if (!early) body.setEnabled(false); // enabled one by one at its entry time so the stream never runs dry
      bodies.push(body); info.push({ te, size, swallow: Infinity, seed: r() });
    }
    baked = bakeWorld({ world, bodies, duration: cfg.duration + 0.5, dim: 2, onStep: (s, t) => bodies.forEach((b, i) => {
      const o = info[i]; if (!b.isEnabled()) { if (t >= o.te && o.swallow === Infinity) b.setEnabled(true); return; }
      const p = b.translation(), rr = Math.hypot(p.x, p.y);
      if (rr < 1.0) { o.swallow = t; b.setEnabled(false); return; } // swallowed
      const f = (-K * b.mass()) / (rr * rr * rr); b.resetForces(true); b.addForce({ x: p.x * f, y: p.y * f }, true);
    }) });
    world.free();
  })();
  holdRender("physics", ready); return ready;
}
```

## 6. Projecting rocks onto the disc plane
`qx = x * R; qy = -z * sin(inc) * R; sx = cx + cos(roll) * qx - sin(roll) * qy; sy = cy - (sin(roll) * qx + cos(roll) * qy)`. `z > 0` (nearer the camera) draws in the front layer, `z <= 0` in the back layer under a mask that is the shadow circle (so rocks vanish behind the hole). Size in px is `size * R * (1 + z * 0.1) * vis`.

## 7. Near foreground rocks (the area under the caption band)
Three to four dark rocks per shot: fill `#161018`, ink outline 6 px, two paler inner shapes `#241823` and `#33232a`, and a rim stroke 7 px whose linear gradient points from the rock toward the hole (`#ffcf7a` to `#e0893a` fading). They sit at y 1060 to 1262 so the lower 20 % is never an empty void. Spin is 2 to 4 degrees a second.

## 8. Light rays (the "not even light" shot)
Three photons leave the edge, climb to 1.035 to 1.4 R, and curve back in: a polyline of 30 points on `a = lerp(a0, a1, u)`, `r = R * (1.035 + amp * sin(pi * u^0.85))`, a 13 px cream core, a 30 px gold glow at 0.4 opacity, and a 20 px dot with an ink outline. Loop 3.0 s each, offset 1.0 s, and fade out over the last 12 %. Keep them off the dial.
