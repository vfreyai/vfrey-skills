# Glass Fruit: setup and helpers

## 1. Install once (network; ask the person first)
```
npm install three@0.187
npm install --save-dev esbuild
```
Runs in a software WebGL browser (SwiftShader) or on a GPU. Transmission adds a render pass per frame: a 34 s film at 1080 x 1920 took about 20 minutes on an Apple M-series mini. Never the cloud render.

## 2. Copy and bundle
```
mkdir -p scenes/<idea> src/<idea>
cp starter.html scenes/<idea>/index.html
cp scene-starter.js schedule.js cfg.json src/<idea>/
npx esbuild src/<idea>/scene-starter.js --bundle --format=iife --minify --outfile=scenes/<idea>/scene3d.js --log-level=warning
```
Bundle after every edit. `schedule.js` reads `vfrey.timing` and `cfg.json`, so cuts and demos follow the real voice.

## 3. Config (`cfg.json`)
`cycles`: one object per fruit: `fruit` (lemon, strawberry, kiwi, orange, grapefruit), `plan` (`halve`, `triple`, `dome`, `slices`), `line` (the script line whose start the cut follows), `cut` seconds after the line start. `chips`: `{ "word": "^1,?700$", "text": "1,700 C", "line": 1 }` pressed on that spoken word. Numbers on screen are only ones the voice says.

## 4. Gotchas (all hit while making the showcase film)
- `side: THREE.DoubleSide` on a transmission material rendered black in the software browser: use FrontSide and wind the triangles so the normals face out.
- Inner details (walls, seeds, core, light tubes) must be opaque or emissive: the transmission pass only draws opaque objects, so anything transparent inside the glass vanishes.
- Put `#include <tonemapping_fragment>` and `#include <colorspace_fragment>` on their own lines in a ShaderMaterial.
- Glass over dark wood needs an environment with bright panels: build one scene of a dark room plus 4 to 6 emissive planes (colour times 7 to 16) and `PMREMGenerator.fromScene`.
- A wood plane facing the key light shows a white glare at grazing angles: low `envMapIntensity` (0.1), no clearcoat, roughness 0.5.
- Top-down shots in a portrait frame: `camera.up = (1, 0, 0)` turns the table so a long demo runs up the tall frame.
- `PRODUCER_BROWSER_GPU_MODE=hardware` did not change the software renderer when run over ssh; do not count on a GPU.

## 5. Preview and checks
`npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --voice <voice.wav> --frame 4 out.png`; the final with `tick --rerender`; strips every 0.5 s at full size; `ffmpeg -af ebur128=peak=true`; `showspectrumpic`.
