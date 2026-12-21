# Canopy Scan: setup and helpers

## 1. Install once (network; ask the person first)
```
npm install three@0.187
npm install --save-dev esbuild
```
A GPU (or fast WebGL) is needed: about 1m45 for a 39 s film at 1080x1920 on an Apple Silicon Mac mini. Never the cloud render.

## 2. Copy and bundle
```
mkdir -p scenes/<idea> src/<idea>
cp starter.html scenes/<idea>/index.html
cp scene-starter.js src/<idea>/scene.js
cp world.js schedule.js cfg.json src/<idea>/
npx esbuild src/<idea>/scene.js --bundle --format=iife --outfile=scenes/<idea>/scene3d.js --log-level=warning
```
Bundle after every edit. `scene.js` imports `./world.js`, `./schedule.js`, `./cfg.json` and reads `vfrey.timing`, so scans, labels and counters follow the real voice.

## 3. Config (`cfg.json`)
- `windows`: named patches of world, each with its own points (`cx cz w d`, ground spacing `gs`, `canopyCell`, `crownPts`, metre sizes `groundM canopyM`). Windows used: core (hook), plane, region, reveal, houses, causeway, fort, city. Only the active one is drawn.
- `shots`: one per script line (`line`), with `win`, `scan` (`mode` 0 line `ang`, 1 flight strips `n sx0 sw sz0 L`, 2 radial; `dur`, `band`), `sensorAlt`, `cams` (`az el dist tx ty tz fov`, `t` = seconds from shot start, hard cut between entries, optional `shift`), optional `labels` (`text`, `pos [x z height]` or `snapHouse`, `word` regex or `after`, `lead` px), optional `hud` (`text unit word size count dur`).
- A shot starts 0.3 s before the voice line, so the picture moves before the words.

## 4. Schedule (`schedule.js`)
`build(timing, cfg)` returns shots with `t0 t1 tScanEnd`, label and HUD show times. `coordOf` is the scan coordinate: line, strip or radius. The same function is used by the scene and by `make-cues.js`.

## 5. Sound
```
node make-cues.js scenes/<idea>/vfrey/timing.json src/<idea>/cfg.json > cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues cues.json --out music/bed.wav
```
Add to the script JSON: `"music": { "file": "music/bed.wav", "source": "generated:make-bed.py (vfrey canopy-scan style)", "volume": -15, "duck": false }`. Expect about -14 LUFS and -1.2 dBTP.

## 6. Render
`vfrey tick --now --about <subject> --script scripts/<idea>.json --scene scenes/<idea> --rerender` (the script must mention the subject word). A still: `vfrey render --scene ... --engine vfrey-render --script ... --voice voice.wav --frame T out.png`.
