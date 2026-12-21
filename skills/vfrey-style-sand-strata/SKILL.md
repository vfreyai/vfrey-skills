---
name: vfrey-style-sand-strata
description: "Use when the chosen video style is Sand Strata (vfrey-style-sand-strata), or the person asks for an oddly satisfying video, kinetic sand, a knife slicing a layered block, ASMR cutting, a cross-section told layer by layer, or a fact story about layers (rock strata, ice cores, tree rings, sediment, a cake, a timeline) where each slice reveals the next idea. Teaches a look, not a topic."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Sand Strata
  style-summary: A steel scraper slices a block of canyon-coloured kinetic sand layer by layer.
  style-best-for: layers, cross-sections, geology
  style-poster: sand-strata.jpg
  style-preview: sand-strata.mp4
---
<!-- style-bible: v2 -->

# Video style: Sand Strata

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html` plus a bundled three.js script `scene3d.js`, engine `vfrey-render`). The script, voice and facts are yours; the picture is one block of sand whose slices carry the story.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words are the showcase film's: the stamps "layers", "1669", "oldest", "sand", "mud", "lime", "nearly 40", "1,800 m", "270 million years", "1.8 billion years", "5 to 6 million years ago", "back in time" in `cfg.json`. Replace every stamp (`line`, `word` regex on the spoken word, `lines` as `[text, size]`, `y` 0 to 1 up the face). One stamp text per number the voice says; no digit the voice does not say.

Like the real 3D style, this one needs three.js and esbuild installed into the project once (network; ask the person first) and a GPU (Apple Silicon is proven; never the cloud render). Setup and bundle are in `helpers.md`.

Script pace: Kokoro `af_heart`, `lineGap` 0.8, 2.6 words a second on that voice. Nine lines of 6 to 13 words give 36 to 38 s and nine cuts. A 4-line clip needs about 12 s (cut one is the hook).

## Plan before coding

1. One slice per line. The cut for line N starts about 1.9 s before the line, so the slice falls as the line begins and its new face is on screen for the whole line.
2. The only numerals on a frame are the ones the voice says, pressed into the face on that word (`frames.numbers`). Words (sand, mud, lime, oldest) are pressed on theirs.
3. Frame 0 already shows the knife in the block and the first slice standing; nothing is still entering.
4. Facts from the primary source, re-checked; a layered block is a model: say in the notes what a band stands for.

## 1. The look in three sentences, and the signature traits

A block of canyon-coloured kinetic sand, nine bands deep, stands on a taupe board on a dark slate table, lit by one strong warm key light from the left with clear soft shadows and a cool low fill. A steel scraper with a teal handle drops through it at a steady pace, pushes the slice over, and lifts away; the slice tips, thuds, throws grains and crumbs, and slumps. The cut face stays crisp and striped, and the word or number of the line is pressed into it like a stamp in damp sand.

Signature traits (each checkable on one frame):
1. Nine saturated bands (`#E8D5A8` cream top to `#43304A` deep violet bottom), wavy boundaries (0.04 amplitude), a 1.4 percent soft edge and a 9 percent darker line on each boundary. The top (+y) face of every slab uses the same palette darkened to a warm brown (x0.62, 0.44, 0.32), so the cream band reads only on the cut face.
2. Visible crumb-scale grain on every face (2 to 3 px blotches, a few bright glints) and a rough, chipped edge on every cut face.
3. A polished steel blade 3.9 wide, 2.2 tall, metalness 1 with a studio environment, plus a sharp additive streak texture that scrolls with the blade height and time (the moving reflection), a teal rounded handle, wider than the block.
4. The block is cut into 0.34-thick slices; the cut face and the fallen slice show the same stripes in the same order.
5. Slices fall forward onto a shingled pile of earlier slices, the pile growing a stair of stripes toward the viewer.
6. Pressed text: Baloo 2 800, pale powder letters `#FFF0D2` with a dark `#1c0f0c` rim and an upper-left crescent, readable on every band, set into the standing cut face; its height on the face varies line to line.
7. Grains (instanced, seeded) and crumbs (little boxes) burst on every cut, impact and slump, and rest on the board.
8. Taupe board `#6C655E`, dark slate table `#2B303D` and background `#262A36`, a clay bowl with terracotta sand and a teal heap at the bottom corners under the captions.
9. Hard cuts between five resting cameras (WIDE, MACRO of the edge entering, SIDE of the fall, FACE close-up with its label, TOP-down of the fanned slices); the sand and the knife move, the camera never travels.
10. Captions: a cream plate `#FFF8EE` behind the whole line, Baloo 2 800 at 92 css px (about 61 px at 720), dark text `#2B2233`, spoken word in teal `#2F6F73`.
11. Sound: soft hiss and crackle per cut, a thump and crunch on landing, a muffled thump per stamp, a warm pad under it.
12. No page chrome, no HUD, no grain overlay, no bloom.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Bands top to bottom | `#E8D5A8 #D39A3E #B4522E #8E3B2E #DDB67E #2F8079 #6A3F57 #C8703A #43304A` | the nine layers (weights 0.9, 0.8, 1.1, 0.9, 0.8, 1.0, 0.9, 0.9, 1.2) |
| Table / background | `#2B303D` / `#262A36` | the backdrop, vignette `rgba(8,8,16,0.38)` |
| Board | `#6C655E` | 5.6 x 9.6 rounded slab with a faint grain bump |
| Blade | `#f4f7fb`, metalness 1, roughness 0.08, own PMREM env (bright horizon band, dark ground, soft white and dark columns), envMapIntensity 2.4 | the knife |
| Handle | `#1F5C63` | one accent; the spoken caption word is `#2F6F73` |
| Caption plate / ink | `#FFF8EE` / `#2B2233` | captions |
| Stamp | letters `#FFF0D2`, rim `#1c0f0c` (15 px stroke), crescent `#7a5236` | pressed text |
| Props | bowl `#A8846A`, heap `#B4522E`, heap 2 `#2F8079` | the area under the captions |

Ratios: sand bands 40 to 60 percent of the frame, board 15 to 25, dark table 10 to 25, steel at most 25 in a macro. Never use pure black, neon or candy pastels, and no second accent colour.

## 3. Shapes and line

- No outlines: the 3D lighting does the work. Slices are boxes with 26 x 17 x n segments so they can crumble.
- Material: `MeshStandardMaterial`, roughness 1, a per-face painted canvas map (1024 x 640 per front face, 768 x 480 per back face, 240 px a unit on the sides), a shared tiled 256 px grain bump (`repeat 3,2`, `bumpScale` 2.2 to 2.6).
- Light: one `DirectionalLight` `#FFE0B8` 3.9 from (-7, 8.5, 4.5) with a 2048 PCFSoft shadow map (radius 3.5, bias -0.0004), a `HemisphereLight` `#C9D2E8`/`#3A3330` 0.32, a `RoomEnvironment` at 0.3. Tone mapping Neutral, exposure 1.0. The contrast (key 3.9 against a 0.32 fill) is the point: a flat pale render is the failure.
- Edge: vertices within 0.1 of an edge are pulled in 0.02 to 0.05 with noise (a chipped, crumbly edge); cut faces get 0.016 of z noise.
- Seam: the block is pre-split into slice meshes whose faces touch; the blade (0.044 thick) sits in the seam, so no gap is drawn.

## 4. Characters and objects

There are no figures. The objects:
- Block: width 3.0, height 1.9, slices 0.34 thick, a remainder 2.3 long. Strata: `y` compared with boundary `i` plus `wave(i, x, z)`; paint with `paintFace` so a slice's back face and the next slice's front face use the same `z` and match.
- Knife: `ExtrudeGeometry` of a tapered profile (0.044 thick, 0.32 bevel to a 0.008 edge) extruded 3.9, a `RoundedBoxGeometry` handle 2.5 x 0.34 x 0.36, a thin spine bar.
- Pressed stamp: a transparent plane just in front of the standing face (`z` 0.006), texture painted by `paintStamp` (mask, upper-left dark crescent, lower-right lit lip). Opacity 0 to 1 in 0.22 s with a scale from 1.05.
- Grains: `InstancedMesh` icosahedron radius 0.012 to 0.024; crumbs: `InstancedMesh` boxes 0.035 to 0.085; both with seeded closed-form paths (one bounce, then a short roll).
- Props: a lathe bowl with a flattened half-sphere of sand, a lilac heap.

## 5. Typography

| Role | Spec |
|---|---|
| Caption | Baloo 2 800, `size: 92` in `vfrey.captions` (about 61 px at 720), `plate: "line"`, `maxWords: 3`, `maxChars: 15`, one line only |
| Pressed number or word | Baloo 2 800, 190 px of a 1024 px texture times the item's size (0.8 to 1.7), width limited to 82 percent of the face, stretched 1.15 vertically to cancel the view foreshortening |
| Stamp lines | at most two lines, 0.8 to 1.7 relative size; a number 1.2 to 1.7, its unit 0.8 to 1.0 |

At 720 x 1280 a pressed line is at least 50 px tall. No other text on screen.

## 6. Composition

- Safe area and caption band as the product skill says (bottom captions centred at 70 percent). The hero (standing face with its stamp) sits at 20 to 55 percent of the height, the shingled pile at 50 to 70, the bowl and heap and grains under the plate.
- Five held cameras (`fov 28`, never moving; a 1.2 percent creep per shot, a 3 percent pull over the last): WIDE az 12 el 36 dist 16.2 (opening shot only); MACRO az 55 el 34 dist 9.4 aimed at the cut line on the top surface, the blade edge sinking in at a diagonal; SIDE az 80 el 27 dist 11.5 on the lean and fall; FACE az 5 el 20 dist 12.6 on the standing face and its label (FACE2 az -22 el 24 when a hold lasts over 1.7 s); TOP az 0 el 75 dist 15.5 on the fanned slices (cycle indices 2, 3, 5 and 6, where the label comes after the shot). Stamps are hidden during MACRO, SIDE and TOP (foreshortened text is never shown) and fade in when FACE starts.
- Cut rhythm per line (cut on the beat): MACRO from the cut start (or 1 s after the previous label, never later than 0.7 s before the blade reaches the bottom), SIDE from the blade bottom, TOP for 0.85 s after landing on some cycles, FACE from 0.4 to 0.9 s after landing until the next cycle.
- Shot types:
```
 wide (hook)        face (FACE)        side (SIDE)
 [ top of block ]  [ top of block ]   [ top of block ]
 [knife in block]  [ STAMP on face ]  [ STAMP on face ]
 [ slice falling]  [ pile stair   ]   [ pile stair   ]
 [ caption plate ] [ caption plate ]  [ caption plate ]
 [ bowl    heap  ] [ bowl         ]   [      heap    ]
```
- Depth: block and pile mid, board edge near, table far, a soft key shadow on the board.

## 7. Motion

- The knife moves at a constant 2.7 units a second for the whole descent (linear, never eased), blade entry at 0.7 s before the bottom, then a 0.3 s push (a 14 degree lean, smoothstep), then it lifts in 1.0 s (smoothstep) out of the frame and glides to the next plane out of sight.
- The slice pivots on its bottom front edge: `alpha = 3 g / (H^2 + t^2) * (H/2 sin th - t/2 cos th)`, `g` 30, semi-implicit Euler at 1/480 s, release at 14 degrees with 0.7 rad/s, rest at 90 degrees minus 2 to 20 degrees (it leans on the pile), restitution 0.2, baked per slice as a table.
- Landing: a 0.45 s damped wobble of the far end (`exp(-7s) sin(30s)`), 70 grains and 12 crumbs thrown, then at +1.0 s a 2.8 s slump (thickness to 45 percent, length +14 percent, noise humps) with a second spill.
- Between cuts: a trickle of 2 to 4 grains every 0.21 s down the fresh face and off the pile, so the sand is never still.
- The camera is locked; a 1.2 percent creep over 4.5 s and a 3 percent pull over the last shot.
- Forbidden: `Date.now`, `requestAnimationFrame`, `Math.random`, a travelling camera, a knife that eases or stalls in the sand, text that is not pressed, a number the voice does not say.

## 8. Transitions

1. Hard cuts between the five cameras on the beats of the cycle (blade enters, blade reaches the bottom, slice lands, label read), instant.
2. A second face angle (FACE2) when a hold lasts over 1.7 s, so the picture keeps changing.
Forbidden: crossfades, wipes, flashes, any 2D transition.

## 9. Sound

Pure python, `make-bed.py` (standard library only): a warm C major 9, A minor 9, F major 7, G6 pad (8 s a chord, very quiet), a sparse high music-box plink every 2.4 to 4.8 s, and the cut sounds from `cues.json`: `scrape` (band-passed hiss 1.3 to 5.2 kHz plus grain crackle, steady, for the 0.7 s the blade is in the sand), `tk` (the edge meets the board), `rub` (the push), `thud` (falling-sine thump 130 to 42 Hz, band noise 350 to 3600 Hz, six crumb clusters, a patter of grains), `slump` (quiet hiss), `lift`, `press` (a muffled 150 to 80 Hz thump and a breath of dust). Mix gains 0.2, 0.16, 0.45, 0.13, 0.09, 0.3 against the pad at 0.018. Integrated -14 LUFS, true peak about -1.3 dBTP after AAC.

1. Make the video once so `vfrey/timing.json` has the voice times (for a still preview: `render --scene ... --voice <voice.wav> --frame 1 x.png` writes them).
2. `node make-cues.js timing.json cfg.json > scenes/<idea>/cues.json` (it reads the same `schedule.js` the scene draws with).
3. `python3 make-bed.py --timing timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
4. In the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey sand-strata style)", "volume": -15, "duck": false}` and render again with `--rerender`.

## 10. Shot plan template (36 to 38 s, one slice per line)

| Line | Cut | Stamp (on the new face, a different height each line) | Cameras |
|---|---|---|---|
| 1 hook | in the sand at frame 0, falls at 1 s | the line's key word | WIDE, FACE, FACE2 |
| 2 | slice 2 | a number or name on its spoken word (`y` 0.66), a second word low (`y` 0.17) | MACRO, SIDE, FACE |
| 3 | slice 3 | up to three words, each on its band, on their words | MACRO, SIDE, TOP, FACE |
| 4 | slice 4 | a count, large (`y` 0.5) | MACRO, SIDE, TOP, FACE |
| 5 | slice 5 | a measure with a ruler bar (`ruler: true`, `y` 0.52) | MACRO, SIDE, FACE |
| 6 | slice 6 | a figure for the top band (`y` 0.66, never on the pale cream or ochre band) | MACRO, SIDE, TOP, FACE |
| 7 | slice 7 | a figure for the bottom band (`y` 0.3) | MACRO, SIDE, TOP, FACE |
| 8 | slice 8 | the surprising figure (`y` 0.62) | MACRO, SIDE, FACE |
| 9 payoff | slice 9 | the closing words (`y` 0.42), held to the last frame | MACRO, SIDE, FACE, slow 3 percent pull |

## 11. Reference frames

In this style's package folder, not installed into projects: `ref-1.jpg` (SIDE: the slice leaning, steel blade, fallen slices showing stripes), `ref-2.jpg` (FACE close-up with a number pressed on the bands), `ref-3.jpg` (TOP: the fanned stairs of slices and a ruler label), `ref-4.jpg` (FACE with a two-line label, the pile many slices deep). Copy from them: the saturated band colours, the dark table, the contrast between lit face and shadow, the grain and the stamp's readability.

## 12. Reference implementation

`starter.html` plus `scene-starter.js` (with `schedule.js` and `cfg.json`) is the film's own scene made configurable: `cfg.json` holds the cut count and the stamps. Copy `starter.html` to `scenes/<idea>/index.html`, the three scripts and `cfg.json` to `src/<idea>/` (the scene is `scene.js`), bundle as `helpers.md` says, and change `cfg.json`, the script and the cameras. It was proven on another topic (a 12 s ice-core clip, grade maxxed).

## 13. Do / Don't, and the final checklist

Do:
1. Do drive the knife linearly at a steady speed through the sand.
2. Do cut one slice per line and put the line's key word or number on the new face.
3. Do keep every stripe aligned: paint faces from one strata function of `x, y, z`.
4. Do let grains and crumbs fly on entry, landing and slump, seeded.
5. Do hold the camera still between hard cuts.
6. Do keep captions to one line on a cream plate, 48 px or more at 720.
7. Do keep the area under the captions filled with props, board and grains.
8. Do say in the notes what a band stands for (the block is a model).
9. Do bake the fall as a table and read it by time, never step live.
10. Do generate the sound from the same schedule as the picture.

Don't:
1. Don't ease the knife or slow it in the sand.
2. Don't let a slice float, clip the knife or stack in the air.
3. Don't use a smooth plastic surface: the grain must show.
4. Don't use candy pastels, a pale flat render, a second accent or a glow.
5. Don't press a digit the voice never says.
6. Don't add text outside the plate and the stamps.
7. Don't travel the camera, shake it or zoom in more than 3 percent.
8. Don't leave the sand still for more than 1.5 s.
9. Don't let a stamp sit under the caption plate.
10. Don't send it to a cloud render or a machine with no GPU.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i videos/<file>.mp4 -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- [ ] Nine saturated bands with wavy edges and visible grain on every face; a dark, contrasty frame, not a pale one.
- [ ] The knife in at least a third of the tiles, polished steel with a sharp bright streak.
- [ ] A new slice on the pile every few tiles, the pile a stair of stripes.
- [ ] A pressed word or number on the standing face in most tiles, readable, above the plate.
- [ ] Cream plate, one line, in the same place in every tile.
- [ ] Bowl, board or grains under the plate in every tile.
- [ ] At least four of the five camera setups appear, the picture differs in every tile, and the camera angle changes only at cuts.
- [ ] Every digit on screen is a number the voice says.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start sand-strata scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path sand-strata)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
