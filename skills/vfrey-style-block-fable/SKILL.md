---
name: vfrey-style-block-fable
description: "Use when the chosen video style is Block Fable (vfrey-style-block-fable), or the person asks for an absurd fable told in a sunny toy town built of rounded blocks, a 'in this town...' explainer, keywords that turn into gold 3D blocks and drop into the street, a lighthearted facts or numbers short with a real-physics pile-up, or a scale comparison (how big is X, how much does Y weigh). Teaches how to build, light, stage, move and sound that look; the facts, the fable and the script are the person's."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Block Fable
  style-summary: A toy town of blocks where each key word falls as a gold 3D block and piles up.
  style-best-for: big numbers, what-if fables
  style-poster: block-fable.jpg
  style-preview: block-fable.mp4
---
<!-- style-bible: v2 -->

<!-- vfrey style bible v2: look, palette, shapes, characters, type, composition, motion, transitions, sound, shot plan, refs, starter, do/dont -->
# Video style: Block Fable

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html` plus a bundled `scene3d.js`, one WebGL canvas in 1080x1920, engine `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds the rules for every scene.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words belong to the example film: `src/cfg.js` (the nine keyword blocks, the giant cube, the shot list, the sound cues) and `scenes/.../index.html` has none. Replace the events and shots with your own and keep every number the voice does not say off the screen. Props timed to the film's script (bus, trucks, wire cube, baker, rust barrels, hall mayor, the 22.5 m cube) are switched off with `props` and `giant: null`.

<!-- vfrey-keep -->
**Keep as is.** The town kit, the people, the gold block and its fall, the dust and sparkles, the sun and sky, the red karaoke captions and the sound bed. They are the style.

Script pace: the film uses `kokoro:bm_fable` at speed 1.1 and `lineGap` 0.7: nine lines of 8 to 13 words make 38 s. A 3-line clip of 7 s works too (the starter proof). A dry, deadpan voice suits the fable.

## Plan before coding

1. **Write it as a fable.** Open with "In this town," and close by repeating it with the punchline. One absurd premise, three to five true facts that build to a picture (a size, a weight, a temperature, how much fits where).
2. **One gold block per keyword**, at most two per line; the word that is a number or a noun you can see. The block carries the same words the voice says (never an unspoken number, never a unit the voice leaves out).
3. **The camera stays with the street.** One framing per line (2.5 to 4 s), a hard cut on each, a slow eased drift inside it.
4. **Facts are checked.** Fetch each number from a named source and say it in the credit line. The film's: World Gold Council (all above-ground gold fits a cube about 22.5 m a side) and the Royal Society of Chemistry (gold melts at 1064.18 C, density 19.3 g/cm3, does not corrode).

## 1. The look in three sentences, and the signature traits

A sunny town of rounded, bevelled blocks in warm cream, terracotta and teal under a soft blue sky with block clouds, lit by one low sun with crisp soft shadows. Citizens are made from capsules and rounded boxes with painted faces and absurd hats. Spoken keywords become shiny gold blocks with engraved text that fall from above, burst into dust and sparkles, and pile up in the street under real physics; captions are white with a dark outline and a red spoken word.

Signature traits (each checkable on one frame):
1. Every building, prop and block is a box with a visible bevel (radius 0.04 to 0.12 m); no hard 90 degree edges, no flat poly shading.
2. Sky blue background `#BBDDF3` with fog `#CFE4F2`, a sky-dome gradient and a few flat block clouds; never a night, never grey.
3. One sun from the upper left behind the viewer (`SUNDIR` -0.55, 0.62, 0.42), 4096 shadow map re-fitted to the camera, warm `#FFE4B8`, hemisphere fill 0.75.
4. Cobbled street in lilac grey `#80788F` with 0.4 m stones, raised cream pavements, a cream centre line.
5. Houses of two to four storeys in cream `#F6E7C6`, sand `#EBD2A2` and coral `#EE8664`, stepped terracotta or teal roofs, teal shutters, window boxes with fruit.
6. People are capsule limbs, a round head with painted eyes and a small smile, a rounded torso, one hat (top hat, chef, cap, straw), 1.8 m tall.
7. Gold blocks: metalness 0.62, roughness 0.34, gradient face `#FFE680` to `#FFC62E`, an inset border `#D78F0B` and a highlight line, engraved text `#6E3F00`.
8. Each gold block starts as a cream block with the same text, turns gold in mid-air on the spoken word, and lands with dust, flying gold crumbs and star glints.
9. A pile: earlier blocks stay in the street, stacked by real physics, for the rest of the film.
10. Captions: Baloo 2 white `#FFFFFF`, stroke `#1B1620`, the spoken word red `#FF2B2B`, bottom, three words at most.
11. A light vignette (`rgba(20,30,60,0.22)` at the edge) and nothing else on the glass: no grain, no bloom.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Sky | `#BBDDF3` `#86BDEA` | background, dome, hills haze |
| Cream | `#F6E7C6` `#EBD2A2` | house walls, pavements, unspoken blocks |
| Terracotta / coral | `#D2663D` `#EE8664` `#B8553B` | roofs, awnings, oven |
| Teal | `#2F9490` `#1F6A6E` | shutters, hall roof, sash, trucks |
| Plum / mustard | `#7C4C70` `#EDB93C` | accent roofs, ribbons |
| Street | `#80788F` `#B2A9B4` | cobbles, stone |
| Leaf | `#4C9C4B` `#7DBB50` `#2F7F47` | trees, hedges, hills |
| Gold | `#FFC83A` `#FFE680` `#D78F0B` `#6E3F00` | blocks, coins, crumbs, text |
| Iron / rust | `#6C6872` `#B8562B` | barrels, gate (iron turns to rust) |
| Caption | `#FFFFFF` `#FF2B2B` `#1B1620` | text, spoken word, stroke |

Ratios: gold at most 25 % of a frame until the pile builds (the climax may reach 45 %), red only in captions and roofs under 8 %. Never use black shadows (shadows are sky-tinted), neon, a night sky, or flat unlit colour.

## 3. Shapes and line

- The `Kit` class merges boxes (`k.box(x, y, z, w, h, d, color, bevel)`, a `RoundedBoxGeometry` with 3 segments) into one vertex-coloured mesh per building with a fake ambient occlusion (darker near the ground and under eaves). Bevel 0.05 on trim, 0.1 on walls, 0.9 on the 22.5 m cube.
- Painted details on blocks use canvas textures (faces, windows), never image files; one outline weight, inset borders.
- Light: one directional sun 3.4, castShadow, PCF soft, `shadow.radius` 3, `normalBias` 0.05; fill hemisphere 0.75; environment `RoomEnvironment` at 0.35. `NeutralToneMapping`, exposure 1.0.
- Gold: `MeshStandardMaterial` metalness 0.62, roughness 0.34, envMapIntensity 1.7 (without the environment map gold goes brown).
- Fog 90 to 520 m keeps the far hills soft.

## 4. Characters and objects

Built in `people.js`: `makePerson(seed, { hat, mustache, sash, apron, shirt, pants, stripe, scale, hairStyle })` returns a group with `arms[0..1]`, `legs` and `body` you pose. Proportions: 1.8 m, head radius 0.24 (about a 1:5 head), capsule limbs 0.07 radius, a rounded torso, painted eyes and a smile on the head front, no nose, no fingers.

```js
const baker = person(3002, { hat: "chef", apron: true, shirt: "#FFFFFF", pants: "#4E617D", mustache: true }, (t, p) => { p.g.position.set(x, 0, z); idlePose(p, t, 2); });
walkPose(p, distance * 3.4, 1);                       // stride phase from distance walked
```
Props in `world.js` (all merged Kits): `house`, `tree`, `lamp`, `bench`, `planter`, `hedge`, `stall` (striped awning), `vehicleBus`, `vehicleTruck`, a fountain, a town hall with balcony and clock tower, a brick oven. People react to a landing within 7 m with a hop and both arms up (0.55 s).

## 5. Typography

- Captions: Baloo 2, `size: 92` css px at 1080 (61 px at 720), weight 700, `maxWords: 3`, `maxChars: 16`, white `#FFFFFF`, spoken word `#FF2B2B`, stroke `#1B1620`; `vfrey.captions("#captions", { style: "color", ... })`. Never wrap.
- Block text: Baloo 2 800 engraved in `#6E3F00` on gold, `#6B5E55` on cream; one line of 6 to 8 characters, or two lines (the number big, the unit at 0.42 scale). At least 34 px at 720 on screen.
- One family; at most two sizes on a block; no mono; no title card.

## 6. Composition

Design frame 1080x1920 css. Cameras sit at human height (1.3 to 2.4 m) for street shots and 10 to 90 m for the plaza. The caption band is the lower third: keep street, cobbles, crumbs or a pavement there, never an empty sky. A block must sit above the caption band (y 500 to 1250 at 1920) with the camera facing its engraved side (`yaw = atan2(camX - x, camZ - z)`).

```
person-eye          street-high           plaza-wide
 [house]              [hall far]            [giant cube]
  block + queue       block pile            [town below]
 ---- caption ----   ---- caption ----     ---- caption ----
  cobbles              cobbles               street + pile
```
Shot types (names are in `cams.js`): `booth` (queue and counter, 50 degree lens), `cubeWide` and `cubeClose` (one block and a person for scale), `streetHigh` (10 m up, the whole street), `busMed` (5 m up, vehicle and pile), `bakery` and `oven` (a prop with a block beside it), `hall` (low angle on the balcony), `plazaWide`/`plazaLand` (36 to 58 m up for the giant cube), `plazaMargin` (3 m, ground level), `finalWide` (pull back to 40 m).

## 7. Motion

- Feel: smooth 30 fps; the camera is a slow ease (`sm(0,1,u)`) from `p` to `p2` over the whole shot, 0.6 to 1.8 m of travel, no zoom reversals (fov constant).
- A block: spawns at `spawnY` 11 to 17 m 0.5 s before its word, falls under gravity -30 (Rapier), turns cream to gold on the word (overlay fades over 0.45 s), lands with 10 dust puffs (sprites, 0.7 to 1.0 s), 9 gold crumbs, star glints at 0.05 to 0.4 s and then a glint every 1.15 s while it rests.
- Block physics: cuboid collider, restitution 0.3, friction 0.85, ccd on; labelled blocks are locked to yaw (`setEnabledRotations(false, true, false, true)`) so the text always faces the camera. Unlabelled rain cubes tumble. Everything baked at 1/60 s with `bakeWorld` and read by `poseAt` (vfrey-physics skill); the landing frame is the first fast fall that suddenly slows, and it drives the sound.
- The giant cube is scripted (not simulated): a fall at gravity 34, a squash of 3 %, three bounces decaying `exp(-7a)`, and a camera shake 0.35 m for 0.4 s.
- People walk back and forth on seeded paths, 1.0 to 1.5 m/s; a queue steps forward 1.5 m. One prop does a slow act each beat (baker slides the ingot into the oven, rust spreads iron to rust over 1.6 s).
- vfrey-motion: one cut per line, never a constant zoom, the subject moves and the camera mostly rests; vfrey-physics: bake once, no `Math.random` at draw time.
- Forbidden: constant zoom, shake except at the cube landing, fade-only entries, count-up numerals, camera inside a block or house.

## 8. Transitions

1. The default: a hard cut on the line start (or 0.2 to 0.45 s before the keyword) to a new framing.
2. The block hand-off: a block lands in the last frame of a shot and is already in the pile of the next (same world, no cross-fade).
3. The end: a slow pull-up from street level to 40 m showing the whole town and the pile.
Forbidden: crossfades, wipes, whip pans, page curls, zoom-through.

## 9. Sound

A friendly marimba bed in C, G, Am, F at 100 bpm with a soft bass, a shaker and a few birds; every keyword gets a bright chime, every landing a soft wooden thud sized by the block (a boom for the giant cube), plus coin jingles, a bus rumble, a hiss, fire crackle and water. The landing times come from the same physics bake as the picture.

```
node src/make-cues.mjs scenes/<idea>/vfrey/timing.json music/cues.json      # run in the project (needs @dimforge/rapier3d-compat)
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues music/cues.json --out music/<name>-bed.wav
```
Script field: `"music": {"file": "music/<name>-bed.wav", "source": "generated:make-bed.py (vfrey block-fable style)", "volume": -15, "duck": false, "start": 0}`. Render once without music to get the timing, run the two commands, render again with `--rerender`. Target -14 LUFS, true peak at most -1 dBTP (vfrey normalises); check with `ffmpeg -af ebur128=peak=true`. In the film the bed sits under 1.5 kHz with chimes between 1 and 5 kHz and the voice carries 150 Hz to 8 kHz; look at a `showspectrumpic`.

## 10. Shot plan template (30 to 40 s, one shot per line)

| Shot | Line | Length | Picture |
|---|---|---|---|
| booth | "In this town, X" | 3.5 s | the premise at a counter, a queue, the first gold block |
| scale | the number | 4.5 s | one block next to a person, the wire outline, the unit |
| the street | the consequence | 4 s | high street, blocks rain and pile, a vehicle stops |
| the property | one fact | 4 s | a prop that shows it (iron going rusty), a block |
| the limit | the second fact | 5 s | a baker or machine fails, the number block |
| the escalation | "so ... sends for all" | 5 s | the hall balcony, trucks on the avenue |
| the giant | the size | 6 s | the giant cube falls into the plaza, shake |
| the fit | "with room to spare" | 4 s | wide top view, a block at the margin, the whole town |
| the punchline | "In this town, ..." | 3 s | pull-up over the pile |

## 11. Reference frames

- `ref-1.jpg` (0.8 s, the booth): copy the low street-level lens, the queue and counter, cream house, cobbles under the caption.
- `ref-2.jpg` (7 s, 19 tonnes): copy a gold block with engraved number and unit, one dark-trimmed person for scale, sparkles.
- `ref-3.jpg` (10.8 s, the pile): copy the street from above with blocks piled by physics, dust, crumbs, a bus stopped behind.
- `ref-4.jpg` (29 s, the giant cube): copy the plaza from above, a 22.5 m cube over a town of tiny citizens, glints, red spoken word.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` is the page shell (fonts, vignette, red karaoke captions); the skill folder holds `cfg.js` (the only file to edit), `events.js`, `cams.js`, `scene.js`, `world.js`, `people.js`, `blocks.js`, `physics.js`, `physics-bake.js`, `kit.js`, `make-cues.mjs`. Bundle with esbuild (helpers.md section 1) to `scenes/<idea>/scene3d.js`, rename `starter.html` to `index.html`, then `vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 1 out.png` and `vfrey tick --now --rerender ...`. The proof in `starter-proof.mp4` swaps `cfg.js` (`cfg-proof.js`) and the script for a honey clip (3 lines, 7 s).

```js
// cfg.js
events: [{ id: "gold", line: 0, re: "^gold$", text: [["GOLD", 1]], size: [3.4, 1.7, 1.7], x: 1.7, z: 14.0, spawnY: 17 }, ...],
shots:  [{ cam: "booth", at: { abs: 0 } }, { cam: "streetHigh", at: { line: 1, off: -0.25 } }, ...],
giant: null,  rain: false,  props: { bus: false, ... },
```
Block positions must sit in front of the camera of the shot that shows them (see the table of cameras in `cams.js`; add a camera there when you need a new angle). The scene is a pure function of time (`vfrey.onFrame`): no `Date.now`, no unseeded `Math.random`, no requestAnimationFrame.

## 13. Do / Don't, and the final checklist

Do:
1. Do bevel everything; a sharp box reads as a different style.
2. Do keep one block per spoken keyword and say every number on it aloud.
3. Do turn the block gold on the word, not before (cream overlay fades 0.45 s).
4. Do face labelled blocks to the shot camera and lock their rotation to yaw.
5. Do bake physics once and let the landing frame drive dust, crumbs, glints and the thud.
6. Do keep cobbles, pavement or crumbs under the caption band in every frame.
7. Do keep citizens 1.8 m and tell scale with them (one next to the one-metre cube).
8. Do cut on the line start and keep each framing 2.5 to 4 s.
9. Do put a source and the date in the credit line for each number.
10. Do render on the mini one at a time and review every 0.5 s.

Don't:
1. Don't use pixelated textures, a grass-and-dirt cube or any named game's blocks, characters or names.
2. Don't put a number on a block that the voice never says.
3. Don't zoom constantly or shake except at the giant landing.
4. Don't place a camera inside a house, fountain, hedge or block.
5. Don't let dust spheres reach the lens (use sprites, 0.4 to 0.8 opacity).
6. Don't use a night sky, fog thicker than 90 m start, or black shadows.
7. Don't let labelled blocks tumble (text lands upside down).
8. Don't leave the area under the captions as bare empty ground for more than 1.5 s.
9. Don't let a block text drop below 34 px at 720 or cut at the frame edge.
10. Don't invent facts; the fable is absurd, the numbers are not.

Final checklist on the contact sheet:
- [ ] sunny sky, one soft sun, soft sky-tinted shadows
- [ ] every building and block is bevelled, no hard edges
- [ ] lilac cobbles, cream pavements, terracotta and teal roofs
- [ ] citizens are capsule people with hats, not pixel avatars
- [ ] gold blocks with engraved text, facing the camera, text complete
- [ ] dust, crumbs and glints at each landing; the pile builds
- [ ] captions white with dark stroke, spoken word red, at the bottom
- [ ] street or crumbs under every caption
- [ ] no empty beat; a camera change at every line start
- [ ] -14 LUFS, true peak at most -1 dBTP

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start block-fable scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Frame 0 already shows a whole word and a picture of the first noun: nothing is still entering.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path block-fable)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
