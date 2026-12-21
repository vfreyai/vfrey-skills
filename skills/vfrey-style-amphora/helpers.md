# Amphora: helpers

Everything is a pure function of the frame time t: no timers, no `Math.random` at draw time (seeded `rng` only), so `vfrey render --frame N` and the full film always agree.

## 1. Install and bundle (three.js is not in the vfrey CLI)
```
mkdir -p src/amph && cp figs.js paint.js cfg.js src/amph/ && cp starter-scene.js src/amph/scene.js        # figs.js paint.js scene.js cfg.js
npm i three@0.187 esbuild                                  # in the project folder, once
npx esbuild src/amph/scene.js --bundle --format=iife --minify --outfile=scenes/<idea>/scene3d.js
cp starter.html scenes/<idea>/index.html                   # the page shell loads scene3d.js last
```
Rebundle after every edit of `cfg.js`, `paint.js`, `figs.js` or `scene.js`.

## 2. The only file you edit for a new topic: cfg.js
`title1`, `title2`, `end1`, `end2` (the hook plate and the end plate), `keys` (words shown in peach, also `KEYS` in starter.html), `slots[line]` (which painted scene 0..5 faces the camera on that line, a scene named twice gets its return walk), and `shots[line]` (camera distance D, azimuth az, elevation el, look height y, each as [start, end]). Scenes: 0 procession of four with a beast, 1 king and the beast in a walled room, 2 hero steps out, 3 hand-over of a ball of thread, 4 walk into a door and back out, 5 fist fight and the fall.

## 3. The painted band (paint.js)
`makeBase()` draws the static clay, foot band, rays, ground line, meander and tongues once. `paintAll(ctx, base, t, ST, END, slots)` redraws each scene on its 1024 px slot of a 6144x1792 canvas every frame, poses held for 1/10 s (stop-motion), each scene on nominal seconds stretched to its spoken line. Add a scene by writing `sceneN(c, q)` in design units (x in vase widths, S = 790 px per unit, ground at y 0) and pushing it to the `scenes` array; `q` runs 0 to NOM[N] over its line.

## 4. Figures (figs.js)
`drawFig(c, pose, { kind, s, flip, cloak, tail })` with `kind` man, woman, ariadne, theseus, minos, minotaur. Poses come from `stand(opts)`, `walk(phase, { stride, swing })`, `lerpPose(a, b, k)`; two-bone IK (`ik`) puts knees and elbows. Leg 0.222, standing pelvis 0.455, stride 0.23: more than that and the knees bend like a crouch.

## 5. Light rig (scene.js)
One SpotLight (105, angle 0.34, shadows) from (2.0, 2.7, 2.7), a cool rim point light 9, a dim fill, an additive beam cone with a noise haze that fades near the camera (`nearK`), dust Points (seeded, size capped at 22 px so no bokeh blob covers a figure), bloom 0.2/0.45/0.95, ACES exposure 1.05, a DOM vignette and animated seeded grain. Roughness follows painted luma through an `onBeforeCompile` hook: black glaze glossy, clay satin, clearcoat off (clearcoat throws white glare patches on a close-up).

## 6. Cues and captions
Line starts are found from the cumulative word index in `vfrey.timing.words` (never by searching the first word's text: "in" matches inside another line). Captions: `vfrey.captions("#captions", { style: "plain", font: Playfair, size: 72, maxWords: 3, maxChars: 16 })` with a dark plate behind live groups and keyed words in peach. A locked `vfMotion.rig` is mounted so the motion report counts one cut per line.

## 7. Sound
```
python3 make-cues.py scenes/<idea>/vfrey/timing.json > music/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues music/cues.json --out music/<name>-bed.wav
```
Then `"music": {"file": "music/<name>-bed.wav", "source": "generated:make-bed.py", "volume": -13, "duck": true}` in the script. `make-cues.py` carries the beat times (NOM and the q of each punch) of the example film: edit its list for your own scenes.

## 8. Post-render checks
`ffmpeg -i film.mp4 -af ebur128=peak=true -f null -` (target -14 LUFS, peak at most -1 dBTP), `showspectrumpic` for the sound, strips every 0.5 s at 720 wide, `frames.numbers` for digits, a spot check that the title plate never sits behind the vase lip (hook D 5.0, y 0.47).
