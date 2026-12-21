# Block Fable: helpers

Everything is a pure function of the frame time t: no timers, no `Math.random` at draw time (seeded `rng` only), so `vfrey render --frame N` and the full film always agree.

## 1. Install and bundle (three.js and Rapier are not in the vfrey CLI)
```
mkdir -p src/bf && cp *.js src/bf/ && mv src/bf/starter-scene.js src/bf/scene.js
npm i three@0.187 @dimforge/rapier3d-compat@0.21.0 esbuild      # in the project folder, once
npx esbuild src/bf/scene.js --bundle --format=iife --minify --outfile=scenes/<idea>/scene3d.js --loader:.json=json
cp starter.html scenes/<idea>/index.html
```
Rebundle after every edit of `cfg.js`, `cams.js` or the other sources.

## 2. The only file you edit for a new topic: cfg.js
- `events`: one per keyword: `line`, `re` (regex on the lower-cased spoken word, trailing punctuation stripped), `text` (rows of `[label, font scale]`), `size` [w,h,d] m, `x`, `z` (landing spot; `"oven+1.8"` means the oven's z plus 1.8), `spawnY`. The yaw is computed to face the camera of the shot active 0.7 s after the word.
- `giant`: the scripted fall of one huge cube (`size`, `text`, `x`, `z`, `line`, `re`) or `null`.
- `rain`: the 14-cube pay-day rain at 8.55 s (film specific); `props`: which of the film's timed props appear.
- `shots`: one per framing: `cam` (a name in `cams.js`) and `at` (`{ abs }` or `{ line, off }` or `{ line, word, off }`).
- `cues`: extra sound cues `[type, seconds, { dur, gain }]`; the chimes, thuds and boom are generated.
Add a camera in `cams.js`: `{ p, a, p2, a2, fov }` (start position and look-at, end position and look-at).

## 3. The town (world.js)
`buildTown(scene, renderer)` returns `{ feet, A, kit }`: the street runs along z (x from -5 to 5), a cross avenue at z -30 to -22, the plaza at z -76 to -30, the booth at (7, 16), the bakery with its oven mouth at `A.oven` (also `OVEN` in events.js: the scene throws if the two differ), the hall with a balcony at z -83. Seeded, so it never changes between runs. Look at it with a still before you pick camera positions.

## 4. Blocks and physics (blocks.js, physics.js)
`bakeAll` bakes one Rapier world at 1/60 s: ground, pavements, house feet as static colliders, every block a dynamic cuboid enabled at its `t0` (word time minus 0.5 s). `poseAt(baked, i, t, out)` gives a block's pose at any time. A labelled block is locked to yaw; rain cubes tumble. `BL.land()` lists each block's first hard impact `{ t, p }`. The cream-to-gold turn is a cream overlay mesh fading out at the word.

## 5. Effects (scene.js)
Dust: 150 camera-facing soft sprites from a canvas puff texture (not spheres: they show hexagons); crumbs: 260 instanced gold cubes thrown at each landing; star glints: 70 additive sprites that twinkle on blocks. The giant cube has 44 dust puffs around it and a camera shake 0.35 m for 0.4 s.

## 6. Cues and captions
Line starts and word times come from `vfrey.timing`: lines by `timing.lines[i].start`, words by `words.find(w => w.line === i && re.test(w.text))`. Captions: `vfrey.captions("#captions", { style: "color", font: '"Baloo 2", sans-serif', size: 92, color: "#FFFFFF", highlight: "#FF2B2B", stroke: "#1B1620", maxWords: 3, maxChars: 16 })`.

## 7. Sound
```
node src/bf/make-cues.mjs scenes/<idea>/vfrey/timing.json music/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues music/cues.json --out music/<name>-bed.wav
```
`make-bed.py` is pure python (no numpy): marimba, bass, shaker and birds on C, G, Am, F at 100 bpm; cue types `chime`, `thud` (size), `boom`, `coin`, `rumble`, `hiss`, `fire`, `water`. Without cues: `--duration SECONDS`. `make-cues.mjs` needs `src/bf/cams.js` and `events.js` next to it and `@dimforge/rapier3d-compat`; run it with node after a render has written `timing.json`.
