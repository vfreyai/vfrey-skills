# Sand Strata: setup and helpers

## 1. Install once (network; ask the person first)
```
npm install three@0.187
npm install --save-dev esbuild
```
GPU needed (Apple Silicon proven). This style never goes to the cloud render.

## 2. Copy and bundle
```
mkdir -p scenes/<idea> src/<idea>
cp starter.html scenes/<idea>/index.html
cp scene-starter.js src/<idea>/scene.js
cp schedule.js cfg.json src/<idea>/
npx esbuild src/<idea>/scene.js --bundle --format=iife --minify --outfile=scenes/<idea>/scene3d.js --log-level=warning
```
Bundle after every edit. `scene.js` imports `./schedule.js` and `./cfg.json` and reads `vfrey.timing`, so cuts and stamps follow the real voice.

## 3. Config (`cfg.json`)
`{ "cuts": N, "stamps": [ { "line": i, "word": "^regex", "lines": [["text", size], ...], "y": 0.5, "x": 0.5, "ruler": false } ] }`. `cuts` is the number of slices (one per line, at most the number of lines). `line` is the script line whose cut exposes the face; the stamp lands on the first word of that line matching `word` (never before the slice is released). `y` is the centre of the text block up the face (0 bottom, 1 top).

## 4. Schedule (`schedule.js`)
`build(timing, cfg)` returns `cuts[k] = { t0, tEnter, tBottom, tRel, tLand, tLift, tLiftEnd, tab }`, `stamps`, `shots`. Cut k starts at `max(lineStart(k) - 1.9, previous t0 + 3.3)`. The fall table is `fallTable(k)` (rest tilt `REST[k]`).

## 5. Tuning cheatsheet
- Blade speed: `G.START / D` (4.6 / 1.7 = 2.7 units a second).
- Block size: `H`, `t`, `W` in `schedule.js` (`G`) and `LREST` in the scene.
- Slump: the `slump = sm(tLand + 1.0, tLand + 3.8, t)` line; pile lean: `REST`.
- Cameras: `CAMS` (WIDE, MACRO, SIDE, FACE, FACE2, TOP) and the `SHOTS` list in the scene.
- More grain: the `0.2 / 0.12 / 0.1` amplitudes and the sparkle line in `paintFace` and `bumpScale`.

## 6. Preview and checks
`npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --voice <voice.wav> --frame 4 out.png`; the final with `tick --rerender`; strips every 0.5 s at full size; `ffmpeg -af ebur128=peak=true`; `showspectrumpic`.
