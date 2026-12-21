# Bubble Wrap: setup and helpers

## 1. Install once (network; ask the person first)
```
npm install three@0.187
npm install --save-dev esbuild
```
A GPU is needed (Apple Silicon is proven). This style never goes to the cloud render.

## 2. Copy and bundle
```
mkdir -p scenes/<idea> src/<idea>
cp starter.html scenes/<idea>/index.html
cp scene-starter.js src/<idea>/scene.js
cp schedule-starter.js cfg.json src/<idea>/
npx esbuild src/<idea>/scene.js --bundle --format=iife --minify --outfile=scenes/<idea>/scene3d.js --log-level=warning
```
Bundle after every edit. `scene.js` imports `./schedule-starter.js` and `./cfg.json` and reads `vfrey.timing`, so pops, rings and digits follow the real voice. Make the video once first so `vfrey/timing.json` exists (a `--frame 1` render writes it).

## 3. Config (`cfg.json`)
- `plan`: one kind per script line, in order: `"waves"` (doubling pops 1, 2, 4, 8, 16: one generation per beat, with the combo counter), `"spiral"` (the pops accelerate outward from the centre in a spiral, up to 380 pockets), `"number"` (a one or two digit number is popped out of the sheet as yellow glass, then the whole sheet bursts). At most 4 to 5 lines for a six to 12 s clip, 7 lines for a 38 s film.
- `number`: the digits to pop (at most two; the sheet is 18 columns and a digit is 7 wide plus a gap).
- `popWord`: the comic word on the first pop (`"POP!"`).
- `combo`: false hides the COMBO counter.
- `chips`: up to four labels `{ line, word (regex on the spoken word), text, y (0 to 1 down the frame, keep 0.5 to 0.62) }`; each appears on its spoken word and holds to the end of its shot. Only numbers the voice says.
- `cams`: one camera per kind, `{ x, y, z, az, el, d, fov, shift }` (target on the sheet in pocket units, azimuth and elevation in degrees, distance, field of view; `shift` moves the target down the frame so the subject sits above the caption).

## 4. Schedule (`schedule-starter.js`)
`build(timing, cfg)` returns `shots` (one per line, cut 0.12 s before the line starts), `D[k]` (per shot: the pop time of every pocket `tp`, its wobble time `wt` and amplitude `wa`, the digit flag, the ring list), `ev` (generations, number timing, burst) and `comboAt(k, t)`. Spiral order is distance from the centre plus 0.8 of the angle; the spiral pops at `a + D * (q / n) ^ 1.7`. `make-cues.js` reads the same file so sound and picture agree.

## 5. The film's extra shots (not in the starter)
`film-scene.js`, `film-schedule.js`, `film-cfg.json` and `film-make-cues.js` are the showcase film's own seven-shot scene. Copy parts from them: the macro shot of one big dome with a yellow capsule bacterium splitting in two (the rod's two halves part and each grows back), jostling molecules as small ball-and-stick chains inside every pocket, the hours shot (24 rows of yellow glass, one row popped per hour, with a clock label), the food crumbs eaten one by one inside a packed dome and the bar that shows them running out, and the big number card for the final figure. Camera presets used: wide oblique `el 56 d 26`, macro `el 60 d 5.6`, high top-down `el 90 d 36 to 56`.

## 6. Tuning cheatsheet
- Dome: `R_DOME 0.44`, `H_DOME 0.36` (pitch 1). Flatten time `smoothstep(0.04, 0.2, t - tPop)`, flash `puff_` 0.045 s up and 0.115 s down.
- Neighbour wobble: radius 3.2 pockets, speed 5.2 pockets a second, amplitude `1.1 / (0.8 + dist)`.
- Pink `vec3(1.0, 0.18, 0.5)`, blue `vec3(0.08, 0.4, 1.0)`, a pink or blue tint per pocket (a pseudo-random mix, see `aTint` in the scene), softbox direction `(-0.55, 0.55, 0.62)`.
- Pop density: sound is turned down in dense runs (`gain 0.5 to 0.65`) so a spiral is a roll, not a wall.

## 7. Preview and checks
`npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --voice <voice.wav> --frame 4 out.png`; the final with `tick --rerender`; strips every 0.5 s at full size; `ffmpeg -af ebur128=peak=true`; `showspectrumpic`.
