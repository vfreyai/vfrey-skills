---
name: vfrey-physics
description: "Use when a vfrey video needs things that fall, bounce, collide, stack, roll, swing, pile up or break (dice, balls, blocks, confetti, falling letters, dominoes, a toy that tumbles), or the person mentions physics or Rapier. Teaches how to run Rapier 2D or 3D so every rendered frame is the same on every run: bake the simulation once, look it up by time. Not for plain 3D camera moves, orbits or tweened animation without physics."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: technique
  companion: vfrey
---

# Physics in a vfrey scene

vfrey renders by seeking to a time, out of order, often in parallel workers. A live simulation depends on the frames before it, so it breaks: it moves in preview, frozen or different in the render. Fix: **bake, then look up.** Step the world from t = 0 with a fixed step, record every body, and on each frame read the recording at the timeline time.

## Rules

1. **Fixed step, 1/60 s**, whatever the video fps is; never a measured delta.
2. **Bake from t = 0 to the end of the video** (`vfrey.timing.durationSec`) once, at load. Never step inside `vfrey.onFrame`, `onUpdate` or `requestAnimationFrame`.
3. **Draw from a lookup**: `poseAt(baked, i, t)` is a pure function of `t` (it blends the two nearest steps), so any order of `t` gives the same pose.
4. **Same world every run**: a fixed body order and fixed numbers; random numbers from a seeded generator (`rng(7)`), never `Math.random()`.
5. **Hold the render until the bake is done**: `holdRender("physics", promise)` (in `physics-bake.js`); Rapier's WASM loads asynchronously, so without it the first frames are empty.
6. Keep it moving the whole film (`frames.still` fails 8 s without change): bodies already in frame at t = 0 (`frames.opening`), the rest parked with `body.setEnabled(false)` and switched on one by one in `onStep` (the snippets do). Or bake longer and shift the time passed to `poseAt` (`t - tDrop`, which clamps to the start pose).
7. **Drive a body you control** (a hand, a paddle, a pusher pulled along a path): pass `onStep` to `bakeWorld`: it runs before every `world.step()` as `onStep(s, t)` (`t = s / 60`); move the kinematic body from a pure function of `t`, e.g. `pusher.setNextKinematicTranslation({ x: 2 * t, y: 0.5, z: 0 })`. It is baked too, so the draw stays a lookup.
8. A pile under the captions can fail `frames.caption-contrast`: `vfrey.captions("#captions", { style: "box", plate: "line" })`.

## Install once (needs the network; ask the person first)

vfrey does not ship Rapier. Install it in the project, the folder that holds `src/<idea>/` (esbuild resolves it from that `node_modules`):

```
npm install @dimforge/rapier3d-compat@0.21.0     # or @dimforge/rapier2d-compat@0.21.0
npm install --save-dev esbuild
```

The `-compat` packages carry the WASM inside the JavaScript, so esbuild bundles one classic script. Copy `physics-bake.js` from this skill folder to `src/<idea>/` (it exports `bakeWorld`, `poseAt`, `holdRender` and the seeded `rng(seed)`).

## Rapier 3D with three.js

The three.js plumbing (install, bundle line, page shell, renderer, error box) is the Real 3D style's: read `vfrey-style-real-3d` (helpers, scene starter), do not repeat it. Its subjects become this:

```js
import * as THREE from "three";
import RAPIER from "@dimforge/rapier3d-compat";
import { bakeWorld, poseAt, holdRender, rng } from "./physics-bake.js";

const W = vfrey.frame.width, H = vfrey.frame.height, T = vfrey.timing.durationSec;

const renderer = new THREE.WebGLRenderer({ canvas: document.getElementById("gl"), antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color("#10131c");
const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100); camera.position.set(0, 5, 14); camera.lookAt(0, 1.5, 0);
scene.add(new THREE.HemisphereLight("#ffffff", "#334", 1.2));
const sun = new THREE.DirectionalLight("#fff", 2.2); sun.position.set(4, 9, 5); sun.castShadow = true; scene.add(sun);
const floor = new THREE.Mesh(new THREE.BoxGeometry(40, 1, 40), new THREE.MeshStandardMaterial({ color: "#2a3142" }));
floor.position.y = -0.5; floor.receiveShadow = true; scene.add(floor);

const meshes = [], bodies = [];
let baked = null;

const ready = (async () => {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.createCollider(RAPIER.ColliderDesc.cuboid(20, 0.5, 20).setTranslation(0, -0.5, 0).setRestitution(0.5));
  for (const [x, z, hx, hz] of [[-3.5, 0, 0.5, 4], [3.5, 0, 0.5, 4], [0, -3.5, 4, 0.5], [0, 3.5, 4, 0.5]]) world.createCollider(RAPIER.ColliderDesc.cuboid(hx, 8, hz).setTranslation(x, 8, z));   // walls: nothing rolls off
  const r = rng(7), drop = [];
  for (let i = 0; i < 12; i++) {
    const ball = i % 2 === 0, s = 0.45 + r() * 0.3;
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation((r() - 0.5) * 4, i < 4 ? 3 + i * 1.1 : 9, (r() - 0.5) * 2).setRotation({ x: 0, y: 0, z: 0.3 * r(), w: 1 }));
    world.createCollider(ball ? RAPIER.ColliderDesc.ball(s).setRestitution(0.8) : RAPIER.ColliderDesc.cuboid(s, s, s).setRestitution(0.4), body);
    drop.push(i < 4 ? 0 : ((i - 3) * (T - 4)) / 8); if (i >= 4) body.setEnabled(false);   // four in frame at t = 0, the rest drop one by one, after the collider
    const mesh = new THREE.Mesh(ball ? new THREE.SphereGeometry(s, 32, 24) : new THREE.BoxGeometry(s * 2, s * 2, s * 2), new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(r(), 0.6, 0.6) }));
    mesh.castShadow = true; scene.add(mesh); meshes.push(mesh); bodies.push(body);
  }
  baked = bakeWorld({ world, bodies, duration: T, dim: 3, onStep: (s, t) => bodies.forEach((b, i) => { if (!b.isEnabled() && t >= drop[i]) b.setEnabled(true); }) });
  world.free();
})();
holdRender("physics", ready);

const pose = [];
function draw(t) {
  if (baked) for (let i = 0; i < meshes.length; i++) { poseAt(baked, i, t, pose); meshes[i].position.set(pose[0], pose[1], pose[2]); meshes[i].quaternion.set(pose[3], pose[4], pose[5], pose[6]); }
  renderer.render(scene, camera);
}
vfrey.onFrame(draw);
ready.then(() => draw(0));
```

Bundle as the Real 3D style says (`npx esbuild src/<idea>/scene.js --bundle --format=iife --minify --outfile=scenes/<idea>/scene3d.js`) after every edit. Low-poly works the same: swap the meshes, keep the bake.

## Rapier 2D on a canvas (no three.js)

A normal HTML scene (the product skill's scene rules) with `<canvas id="c"></canvas>` in `#root` and `<script src="scene2d.js"></script>` after `vfrey/gsap.min.js` and `vfrey/vfrey.js`; bundle `src/<idea>/scene.js` to `scenes/<idea>/scene2d.js` as above. Rapier's y points up, the canvas's down: flip when drawing. Confetti that falls and piles up:

```js
import RAPIER from "@dimforge/rapier2d-compat";
import { bakeWorld, poseAt, holdRender, rng } from "./physics-bake.js";

const W = vfrey.frame.width, H = vfrey.frame.height, T = vfrey.timing.durationSec, U = H / 20;   // 20 units tall
const cv = document.getElementById("c"), ctx = cv.getContext("2d"); cv.width = W; cv.height = H;
const pieces = [], bodies = [], WU = W / U;
let baked = null;

const ready = (async () => {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81 });
  world.createCollider(RAPIER.ColliderDesc.cuboid(WU, 0.5).setTranslation(WU / 2, -0.5));            // floor
  world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 20).setTranslation(-0.5, 10));                // walls
  world.createCollider(RAPIER.ColliderDesc.cuboid(0.5, 20).setTranslation(WU + 0.5, 10));
  const r = rng(3), drop = [];
  for (let i = 0; i < 200; i++) {
    const w = 0.6 + r() * 0.6, h = 0.3 + r() * 0.2, now = i < 100;                                    // 100 in frame at t = 0, the rest rain in
    const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(r() * WU, now ? 3 + r() * 16 : 21 + r() * 4, 0).setRotation(r() * 6.28).setAngvel((r() - 0.5) * 6));
    world.createCollider(RAPIER.ColliderDesc.cuboid(w / 2, h / 2).setRestitution(0.3).setFriction(0.6), body);
    drop.push(now ? 0 : ((i - 99) * (T - 2)) / 100); if (!now) body.setEnabled(false);
    bodies.push(body); pieces.push({ w, h, color: `hsl(${Math.floor(r() * 360)} 80% 60%)` });
  }
  baked = bakeWorld({ world, bodies, duration: T, dim: 2, onStep: (s, t) => bodies.forEach((b, i) => { if (!b.isEnabled() && t >= drop[i]) b.setEnabled(true); }) });
  world.free();
})();
holdRender("physics", ready);

const pose = [];
function draw(t) {
  const sky = ctx.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#232b4d"); sky.addColorStop(1, "#0b0e17");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  if (!baked) return;
  pieces.forEach((p, i) => {
    poseAt(baked, i, t, pose);
    ctx.save(); ctx.translate(pose[0] * U, H - pose[1] * U); ctx.rotate(-pose[2]);
    ctx.fillStyle = p.color; ctx.fillRect(-p.w * U / 2, -p.h * U / 2, p.w * U, p.h * U); ctx.restore();
  });
}
vfrey.onFrame(draw);
ready.then(() => draw(0));
```

Falling letters: `fillText` each body's letter at the same pose (its collider is a box of the letter's measured size).

## "It moves in preview, but is frozen or jittery in the render"

Cause: a live simulation (`world.step()` in `onUpdate`, `requestAnimationFrame` or `onFrame`, or with a measured delta); a render seeks, so the world never advances or advances differently each seek. Fix: bake and read `poseAt`. Also check:
- First frames empty: the bake finished after the first capture. Add `holdRender("physics", ready)`.
- Different every render: `Math.random()`, `Date.now()`, or a varying body order. Seed it, fix the order.
- Right at 30 fps, wrong at 60: the step follows the fps. Keep 1/60; `poseAt` blends.
- Bodies pass through the floor: make it 1 unit thick or call `body.setCcdEnabled(true)` before the bake.
- Bake takes seconds: fewer bodies, or a `duration` shorter than the film (the pose holds the last step).
