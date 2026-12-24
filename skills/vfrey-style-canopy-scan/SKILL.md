---
name: vfrey-style-canopy-scan
description: "Use when the chosen video style is Canopy Scan (vfrey-style-canopy-scan), or the person asks for a lidar point cloud, a laser scan stripping a jungle canopy, hidden ruins revealed from above, archaeology or terrain-mapping by laser, cyan and yellow dots on dark green. Not for flat topics with no place or structure to reveal."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Canopy Scan
  style-summary: A laser scan strips the jungle canopy into glowing points and exposes hidden ruins.
  style-best-for: archaeology, terrain, remote sensing
  style-poster: canopy-scan.jpg
  style-preview: canopy-scan.mp4
---
<!-- style-bible: v2 -->

# Video style: Canopy Scan

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html` plus a bundled three.js script `scene3d.js`, engine `vfrey-render`). Script, voice and facts are yours; the look, the scan mechanics and the sound come from here. Setup and bundling are in `helpers.md`. The starter's words and numbers (Guatemala, 2,144, 61,480, ...) are demo text to replace.

Needs three.js and esbuild installed once (network; ask first) and a GPU. Script pace: Kokoro `af_heart`, `lineGap` 0.8, 2.6 words a second on that voice. Eight lines of 7 to 14 words give 36 to 40 s and eight shots. Line 1 is the hook: the scan line must already be crossing frame in the first 2 s. The `vfrey tick` subject check needs a subject word (jungle, lidar, maya) in the script.

## Plan before coding
1. One shot per line, each with its own window of world and its subject plainly on screen on the first voiced word.
2. Numerals on screen only where the voice says them (the HUD shows the spoken figure whole on its word, no count-up).
3. A true, sourced story. A model of a site is a model: say so in the notes.
4. Every frame is a pure function of `t` (`vfrey.onFrame`); seeded noise only, no `Math.random`.

## 1. The look in three sentences, and the signature traits
A point cloud of hundreds of thousands of discs glows on a near-black teal ground. A bright scan line sweeps across; behind it the green canopy layer has dissolved into rising rays and white points, and the bare-earth model stands in cyan dots with yellow buildings. Cameras rest, the line and the points move.

Signature traits (each checkable on one frame):
1. Real point cloud: each point is a soft disc (opaque depth pass) plus an additive gaussian halo, 0.3 to 1.0 m per point in world size, 300k+ points per window.
2. Two layers: canopy (greens `#1E4F26 #38943A #A8E24A`, crowns as domes) over ground (cyan ramp `#0F7885 #29BDD1`).
3. Structures in yellow (`#DBBD33 #FFDB42`), earthworks in lime (`#75CC4D #ABEB54`), by a height ramp and warm/cool hillshade.
4. A hard bright scan band (flash `vec3(0.25,0.9,0.8)`, up to 2.1x size) with a vertical additive curtain and a fan of 56 lines from the sensor.
5. The canopy dissolves in about 1.1 s: points rise, shrink, turn white, and streak up as rays.
6. Ground and buildings appear only after the line passes (size from 0.4 to 1).
7. Edge boost on building rims (1.7x) so tiers and walls read from above.
8. Labels: dark pills, 3 px `#7AD85A` outline, 56 css px (37 at 720), yellow stem and ring pinned to the 3D point.
9. HUD box (number `#F2D23A`, 700, up to 130 css px, unit `#F2F6F0`) top centre, showing the spoken figure whole on its word.
10. Caption plate `#0A2A26`, Google Sans Flex 80 css px (53 at 720), spoken word `#F2D23A`.
11. Dark teal background `#0C2A26` to `#06110F` with a 0.62 vignette; no bloom pass, no grain.
12. Hard cuts between resting cameras; the scan moves, the camera drifts under 2 percent.

## 2. Palette
| Role | Hex | Use |
|---|---|---|
| Ground cyan | `#0F7885 #29BDD1 #73E0E8` | bare earth by height |
| Canopy greens | `#124F22 #38943A #A8E24A` | the layer to strip |
| Structures | `#DBBD33 #FFDB42 #FFEE6B` | buildings, houses, temples |
| Earthworks | `#75CC4D #ABEB54` | causeways, ramparts, terraces |
| Scan flash | `#40E6CC` to white | the band and dissolved points |
| Accent / numbers | `#F2D23A` | HUD number, caption highlight, label stem |
| Pill | fill `rgba(8,34,30,0.9)`, outline `#7AD85A` | labels and HUD |
| Background | `#0C2A26` centre, `#06110F` edge | |
Ratios: yellow at most 20 percent of lit points, flash white under 5 percent of frame. Never use red, orange, pink, a white background, a grid floor or a drawn wireframe.

## 3. Shapes and line
- Points only. Discs, never squares. Opaque pass (depth-writing) then additive halo (`gl_PointSize`, capped at 8 to 9 px).
- Shading: `col = mix(col*vec3(0.16,0.52,0.72), col*1.12, pow(shade,1.35)) * (0.82+0.36*seed)`; hillshade from the terrain normal.
- Structures: boxes sampled on top and side faces with spacing 0.7 to 1.2 m; stepped pyramids with a three-step stair rising from each ledge; temple room plus roof comb; platforms 4 to 9 m. Houses: walls plus a narrower ridge box for a gable roof, a lantern or chimney on some, a lean-to annex on some, a well in the patio (spacing 0.5 to 0.56 m). Region survey: a winding river that dims the ground, a paddy field grid, roads of building points joining the sites, a moat ring round the large sites.
- Lines: scan fan (56 lines, 0.35 alpha), ray streaks (every 13th canopy point, alpha 0.7), ring `#E8D04A` 4 px, stem 4 px.
- Light: none (points are self-lit). Depth by fog `uFog = (dist*0.55, dist*2.3, k)`.

## 4. Characters and objects
No characters. Objects: the survey plane (white low-poly built from dots, 2.6 scale, wobble 0.07 rad), the sensor cone, and a model city: Great Plaza 110x70 m, Temple I (9 tiers, 46 m base, 3.6 m rise, 1.6 m inset), Temple II (7 tiers), North Acropolis (5 temples), Central Acropolis, ballcourt, E-group, four causeways 14 to 16 m wide and 2.4 to 2.6 m high, house groups of four mounds around a patio on a 36 m grid, a hill fort (28-segment rampart r 96, ditch r 111, terraces, summit temple). All in `world.js` (`structures`, `houseGroups`, `FORT`).

## 5. Typography
Google Sans Flex only. Captions 80 css px at 1080 (53 at 720, at least 48), one line, `maxWords 4`, `maxChars 19`, plate `#0A2A26`. Labels 56 px 600 (37 at 720, at least 34), clamped inside 44 px margins and skipped if the pin is above y 200 or below y 1240. HUD number 112 to 130 px 700, unit 58 px 600, 2 sizes per box.

## 6. Composition
Caption band at the bottom (`--vf-caption-at`); HUD box at top 150 px; labels float over the cloud, never over the band. Subject 40 to 70 percent of frame height.
Shot types:
```
TOP (hook, houses)      OBLIQUE (reveal, palace)   RAKING (causeway)     SCHEMATIC (plane, region)
+------+               +------+                    +------+              +------+
|dots  |               | /\   |                    |rays  |              | HUD  |
| [] []|  el 89        |/__\  |  el 25-34          |  ||  |  el 7        | plane|
+cap---+               +cap---+                    +cap---+              +cap---+
```
Also RING (fort, el 27, az -90) and CITY (radial scan, el 38, dist 1250).

## 7. Motion
Smooth, every frame a function of t. Scan `dur` 3 to 3.8 s, `smoothstep` start. Canopy dissolve 1.1 s; HUD figure in 0.3 s (fade and rise, no count-up); label in 0.25 s; camera creep 1.8 percent over the shot; city ring pulses every 1.6 s. The camera never zooms back and forth (zoom reversals 0). Dead run under 1.4 s, no end hold.

## 8. Transitions
Hard cut on the line start (shot starts 0.3 s before voice). Allowed: hard cut; the scan band itself wiping the next window (mode 1 strips, mode 2 radial). Forbidden: dissolves, zooms, whip pans, fades between shots.

## 9. Sound
Low fifth drone (A1/E2 with slow swells), an air layer (filtered noise), sparse high glass notes, and per-event cues from `make-cues.js`: `sweep` (resonant noise glide plus thin tone plus 15 Hz ticks per scan), `ping` (label and HUD), `ticks` (counter), `hum` (plane), `cut`, `ring` (city pulse). 32 kHz stereo; mix -15 volume under the voice; no duck. Run per `helpers.md`; check `-14 LUFS`, peak at or under -1 dBTP.

## 10. Shot plan template (36 to 40 s, 8 lines)
| Line | Shot | Cam | Scan | On screen |
|---|---|---|---|---|
| 1 hook | TOP, core window | el 89, dist 1380 | line 140 deg, 3.5 s | canopy stripped to a plaza and pyramids |
| 2 | SCHEMATIC plane | az 90 el 27 | line, swath 34 m | plane, year HUD, hidden temple label |
| 3 | SCHEMATIC region | el 60 dist 25000 | 6 strips | survey block figure |
| 4 | OBLIQUE reveal | el 34 then 25 | line, 3 s | three labels on the spoken words |
| 5 | TOP then OBLIQUE | el 89 then 30 | line | HUD figure, house mounds, palace |
| 6 | RAKING causeway | el 7 | line | two labels, rays over horizon |
| 7 | RING fort | el 36 then 27 | line | rampart, ditch |
| 8 | CITY | el 38 | radial | estimate HUD, ring pulses |

## 11. Reference frames
- `ref-1.jpg` top-down hook: the scan band, canopy on one side, plaza and houses on the other.
- `ref-2.jpg` oblique reveal: stepped pyramid with stair, label pill, stem.
- `ref-3.jpg` raking causeway: yellow road, cyan ground, rays above the horizon, label.
- `ref-4.jpg` fort: terraced rampart rings in lime, ditch in cyan, summit temple.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation
`starter.html` + `scene-starter.js` + `world.js` + `schedule.js` + `cfg.json` (see `helpers.md`). Replace the script and `cfg.json` shots; keep the windows you use. Proof: a 4-line Angkor clip made from the starter reads as the same style.

## 13. Do / Don't and checklist
Do:
1. Use real points with depth, not a flat dot texture.
2. Strip the canopy with a moving line; show rays and white points while it dissolves.
3. Show structures from three angles across the film (top, oblique, raking).
4. Keep the camera resting; let points move.
5. Put each number on screen on the word that says it.
6. Keep labels at 37 px or more (720) and captions at 53 px.
7. Model proportions (a pyramid 9 tiers high, a causeway 14 to 16 m wide).
8. Keep schematic items (plane, survey block) honest in the notes.
9. Source every number; keep the credit string in the script.
10. Check the stair and tier edges read from above (edge boost).
Don't:
1. No grid floor, wireframe or HUD clutter.
2. No orange, red, pink; no bloom blur over the whole frame.
3. No constant zoom, no whip pans.
4. No labels over the caption band or off the pin.
5. No `Math.random`, no accumulated state.
6. No fake place names for a model city.
7. No dead frames: the line or the points must move every second.
8. No more than 3 words highlighted in a caption.
9. No white flash over 5 percent of frame.
10. No claim beyond the source (extrapolated numbers are called estimates).
Checklist on a 12-frame sheet: traits 1 to 12 above, one by one; labels not clipped; caption one line; scan visible in 8 of 12 frames; LUFS -14, peak at or under -1 dBTP.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start canopy-scan scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- The only numeral on a frame is the one that line says.
- Frame 0 already shows a whole word and a picture of the first noun: nothing is still entering.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path canopy-scan)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey canopy-scan style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
