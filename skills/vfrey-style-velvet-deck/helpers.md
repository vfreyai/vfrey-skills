# Velvet Deck: setup and helpers

## 1. Install
`npm i three esbuild` in the project (three r16x or later). Render on a machine with a GPU or software GL; a 38 s film at 1080 x 1920 took about 6 minutes on an Apple M-series mini (SwiftShader). Never on a small laptop in parallel with other renders.

## 2. Copy
```
mkdir -p scenes/<idea> src/<idea>
cp starter.html scenes/<idea>/index.html
cp *.js cfg.json src/<idea>/ && mv src/<idea>/starter-scene.js src/<idea>/scene.js        # scene.js schedule.js litho.js cards.js deck.js deck-moon.js cfg.json
cp make-cues.js make-bed.py scripts/
npx esbuild src/<idea>/scene.js --bundle --format=iife --minify --loader:.json=json --outfile=scenes/<idea>/scene3d.js
```
`index.html` loads `scene3d.js`. `make-cues.js` imports `schedule.js`; keep them in the same folder (the file is an ES module: Node prints a harmless reparse warning unless `package.json` has `"type": "module"`).

## 3. Config (`cfg.json`)
`cams`: `az`, `el`, `dist`, `tgt`, `fov`, `seat`, `fill` per camera. `shots`: `{cam, slot, card, az?}` one per spoken line, the last is `{cam, faces: [three card keys]}`. `tag`: three lines (`text`, `size`, `y`, `color`). `dips`: seconds where the flame ducks. Card keys come from `paintAll()` in the deck file.

## 4. Gotchas (all hit while making the showcase film)
- Velvet turned brown and milky at low angles: keep the base dark and saturated, sheen 0.75 or less, shorten the fog, and put a curtain behind.
- A face-down card bent into the velvet showed only an ellipse: keep a flat morph target (`flatInfl` is 1 on the table).
- The hero overlapped captions: lower `fill` and `seat`, never move the caption.
- Back faces mirror the curve: use the same geometry with `BackSide`.
- The credit field of the script is capped at 400 characters.
- The render waits on `window.__vf.buildReady.<key>`; set it for fonts and canvases.
- Title length: at least 4 spoken lines for `vfrey tick`.

## 5. Preview and checks
`vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --voice <sample.mp3> --frame T out.png`; the final with `tick --rerender`; strips every 0.5 s (`ffmpeg -vf fps=2,tile`); `ffmpeg -af ebur128=peak=true`; `showspectrumpic`.
