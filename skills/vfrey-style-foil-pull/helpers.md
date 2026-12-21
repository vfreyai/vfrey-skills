# Foil Pull: setup and helpers

## 1. Install once (network; ask the person first)
```
npm install three@0.187
npm install --save-dev esbuild
```
Runs in software WebGL (SwiftShader) or on a GPU. A 38 s film at 1080 x 1920 rendered in about 3 minutes on an Apple M-series mini. Never the cloud render.

## 2. Copy and bundle
```
mkdir -p scenes/<idea> src/<idea>
cp starter.html scenes/<idea>/index.html
cp scene-starter.js src/<idea>/scene.js
cp art.js schedule.js src/<idea>/
npx esbuild src/<idea>/scene.js --bundle --minify --format=iife --outfile=scenes/<idea>/scene3d.js --log-level=warning
```
Bundle after every edit. `schedule.js` reads `vfrey.timing`, so every cut, flip and stat follows the real voice. The scene folder also needs the usual `vfrey/` support folder: run `npx vfrey scene init scenes/<idea> --script scripts/<idea>.json` first, then overwrite `index.html` and add `scene3d.js`.

## 3. Content you change (nothing else)
- `art.js`: `PACK` (the four printed words on the foil pack and card backs), `DECK` (three keys of `MIN`, in order common, rare, ultra rare), `MIN` (one entry per card: `name`, `formula` parts, `art` = `crystals` | `oval` | `round`, `rarity` 1/3/5 and its word, `hard` 0..10 pips, `dens` 0..5 bar, `ri` 1.0..2.6 bar, and the card's own palette), `ROWS` (the three stat labels and units).
- `schedule.js`: `CFG`, the words the voice says that fire the picture: the three card names, the three spoken hardness numbers, the density and index numbers, and the stat words.
- Script shape (the schedule keys to line numbers): line 1 tear and slide, 2 card one and its stat, 3 card two and "so it scratches <card one>", 4 the last card turns, 5 the reveal and its first stat, 6 its second stat, 7 its third stat and the compare chip, 8 a prop for the twist (the starter shows a lattice and a pencil), 9 the close.

## 4. Sound
```
node make-cues.js scenes/<idea>/vfrey/timing.json > scenes/<idea>/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
```
Render once, run both, then tick again with `--rerender`.

## 5. Gotchas (all hit while making the showcase film)
- Hero cards ran under the caption plate at first: keep the card bottom above y 1190 of 1920 (the cameras `HEROA..C` and `ROWS` already do).
- A close-up of the stat rows must still show the whole card, header included: `ROWS` sits about 8.4 units from the card (target y 2.05), not 6.9.
- Cards poking through the pack: sheet z raised, card spacing 0.022. Keep the empty pack out of the hero shots (it slides to x +3.7, z -3.2 after line 1).
- Holographic film that washes out the gem: modulate the rainbow by the art's luminance, desaturate 15 %, sparkle threshold 0.9935.
- Put `#include <tonemapping_fragment>` and `#include <colorspace_fragment>` on their own lines in a ShaderMaterial. Use FrontSide and wind triangles outward.
- Draft ticks wrap captions at 480p (layout is in css px at 1080); judge captions on the full-size render.
