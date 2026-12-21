---
name: vfrey-style-gravity-well
description: "Use when the chosen video style is Gravity Well (vfrey-style-gravity-well), or the person asks for a black hole, gravity, time dilation, a space science what-if, an astronaut near a singularity, or a clock that runs slow. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: a ray-traced WebGL hole with a lensed gold disc and photon ring, a cream-outlined sticker astronaut seen from three sides, a brass analog dial with two hands that drifts apart while a readout shows only the numbers the voice says, rocks that spiral in, Baloo 2 captions with a heavy ink stroke and a generated ticking sound bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Gravity Well
  style-summary: A ray-traced black hole, a sticker astronaut and a brass dial whose hands drift apart.
  style-best-for: space science, time, gravity
  style-poster: gravity-well.jpg
  style-preview: gravity-well.mp4
---
<!-- style-bible: v2 -->

# Video style: Gravity Well

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, one WebGL canvas under layered SVG shots, GSAP, engine `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds. Start from `starter.html` next to this file (`npx vfrey styles start gravity-well scenes/<idea>` creates the folder with it as `index.html`, plus `bh.js`, `astro.js`, `schedule.js` and `debris.js`): a hole in eight framings, a sticker astronaut front, side and back, a brass dial with two hands and two separate readouts (YOU and OUTSIDE), rocks spiralling in, light rays that curve back. Change the `CFG` line, keep the structure. More code (the ray law, the dial, the Rapier debris bake, the near rocks, the light rays) is in `helpers.md`; the music script is `make-bed.py` and the cue writer `make-cues.js`, both next to this file. Use it for space science what-ifs, relativity, clocks and time.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's: the `CFG` block (stage texts "1 h", "2 h", "10 h", "100 h", the keyed gold words) and the line indices in it. Put your own numbers and units in `CFG.stages` (the text is `<number> <unit>`, shown the moment the voice says it; the first stage is what YOU keeps showing, every later one is what OUTSIDE moves to) and your own gold words in `CFG.keys`. Never show infinity: near a hole the factor is large and finite, pick a real figure and say it.

Script pace: size the script from a voice sample (`lineGap`; the film uses `kokoro:bm_george` with `lineGap` 1.1, 2.6 words a second on that voice). Eight lines of 8 to 11 words give 32 to 36 s and all eight shots; 4 to 7 lines pick a subset of the shots (`GW_schedule.PLANS`). One shot per line.

## Plan before coding

The rules every vfrey style follows (`frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the picture on every script line and finish the change before the line ends.** A new framing per line is the cut; the dial, the astronaut and the rocks carry the rest.
2. **The only numerals on a frame are the ones the voice says**, in the two readouts, on their word, with no "?" or "..." placeholders (the readouts simply do not exist before the first number is spoken). The gradual part is the hands and the gauge arc. `frames.numbers` judges a counter by the value it settles on.
3. Frame 0 already shows the hole, the astronaut and the dial; nothing is still entering. No page chrome: no corner "WHAT IF" label, no episode pill, no REC dot.
4. Compute the facts from a formula (here `sqrt(1 - rs/r)`, always finite outside the edge) and say them true; check every sentence the same way.

## 1. The look in three sentences, and the signature traits

A real light-bending black hole fills the frame: a black shadow, a thin white photon ring, a gold disc that arcs over and under it, all warm brown instead of space blue. In front of it hover flat, cream-outlined sticker astronauts and tumbling rocks, and one brass analog dial whose two hands run at different speeds. The camera is calm, the picture is warm and graphic, and the only thing that counts up is the clock.

Signature traits (each checkable on one frame):
1. A black shadow disc (pure `#000`) with a thin cream photon ring hugging it, 2 to 4 px core, and a second ring-shaped echo of the disc under it (the lensed far side).
2. A gold disc `#4d170a #e06624 #ffc45c #fff5db` drawn from finely streaked strands, brighter on the left (the approaching side), tilted 0.15 to 0.3 rad.
3. A warm brown-violet sky `#07050a` with sparse stars bent around the hole, never blue or teal; a faint band `#26130d` of nebula.
4. A sticker astronaut with a 6 px ink outline `#2a1a14` and a cream die-cut halo `#f4ead8` 7 px wide with a soft drop shadow, a jetpack with a flame pointing toward the hole.
5. The astronaut warms from cream to orange-red as the clock slows (`heat`), and is shown from front, side and back.
6. A brass analog dial (bezel `#ffe3a1 #d9993b #7a4a1e`) with a short ink YOU hand and a long coral OUTSIDE hand, a coral smear behind the fast one.
7. Two readouts side by side under the dial, each a dark window with a chip sitting on its top edge: "YOU" (cream) over a number that stays at 1 h, "OUTSIDE" (coral) over a number that climbs (2 h, 10 h, 100 h), coral JetBrains Mono numerals at 57 px or more.
8. A coral gauge arc around the dial that fills on a log scale as the clock slows.
9. Rocks and ice (`#6a4a42`, `#d8c4a6`) spiralling into the hole in the disc plane, in front of and behind it, plus three big dark foreground rocks with a gold rim light under the captions.
10. Captions in Baloo 2 800, 74 css px at 1080 (49 px at 720), white for the spoken word, `#d9ccb8` for the rest, gold `#f0b660` keyed words, a 12 px ink stroke.
11. Calm cut-based camera: one hook push, a cut on each line, one pull-out at the end.
12. One vignette and a dither; no film grain, no scanlines.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Ground | `#07050a` | page background, sky, vignette base |
| Void | `#000000` | the shadow of the hole, nothing else |
| Disc ramp | `#4d170a` `#e06624` `#ffc45c` `#fff5db` | outer brown, orange, gold, hot white (Doppler pushes toward white on the left) |
| Sky band | `#26130d`, `#120913` (nebula violet) | a soft band across the frame, at most 25 % of it |
| Ink | `#2a1a14` | every outline, hand, chip border, dial outline |
| Cream | `#f4ead8` | sticker halo, YOU chip, spoken caption base |
| Coral | `#ef4d37` | OUTSIDE hand, chip, gauge arc, helmet visor accents |
| Readout | `#241619` window, `#ff7a54` numerals, `#d9993b` frame | the two number windows |
| Gold | `#f0b660` keyed caption word, `#ffb43b` while spoken, `#ffcf7a` rim light | accents |
| Suit | `#fff1d4 #efdcbd #9b7a74` cool, `#ffd7a0 #ff9a5a #8a2a1c` hot | astronaut shading by `heat` |
| Rocks | `#6a4a42` rock, `#d8c4a6` ice, `#161018 #241823 #33232a` near rocks | debris |

Ratios: the black shadow and its ring take 20 to 55 % of the frame, gold at most 25 %, coral at most 8 % (dial and chips only). Never use blue, teal, magenta or pure white fills, an amber monospace HUD, or a second glow colour: those are real-3d's and neon's. The only glows are the disc bloom and the light rays.

## 3. Shapes and line

- Outline: 6 px ink on every sticker part and rock at the 720 design size (about 9 px at 1080), `stroke-linejoin: round`. Limbs are a polyline stroked twice: ink 30 wide, suit 18 wide.
- Sticker halo: SVG filter `sticker` on the astronaut group: `feMorphology dilate 7` flooded `#f4ead8`, a second dilate 9 offset 5 px down flooded `#07050a` at 0.55 for the shadow, merged under the source.
- Corners: dial chips `rx 16`, readout window `rx 18`, rocks are 6 to 9 point blobs smoothed with quadratic curves (roughness 0.38).
- Light: one light, the hole. Every sticker gradient turns toward it (`light` -1 to 1); rocks carry a `#ffcf7a` flat facet on the side facing the hole.
- Edge treatment: no blur on stickers; only the hole shader blooms (`bloom 0.8`). A soft warm round glow (r 120) behind a redshifted astronaut near the edge is allowed once, in the "can't escape" shot.
- Texture: strand noise in the disc shader, nothing else; flat fills elsewhere with one lighter inner shape on rocks.

## 4. Characters and objects

The astronaut: head-to-body about 1 : 2.7, a round helmet with a coral-orange visor (`#ef4d37` to `#ff9a5a`) and two small ear nubs, a torso box with a chest panel (three lights `#ef4d37 #f4c14d #f4ead8`), a belt, a jetpack with two nozzles, mitten hands, boots. Front, side and back are three bone sets in `astro.js` (see `helpers.md` section 3); a side view is never a mirrored front.

```js
const a = Astro.create("side", { id: "aB" });
parent.appendChild(a.g);
a.set({ t, heat: 0.3, light: 0.6, arms: [[30, 52], [-24, 44]], legs: [[16, 22], [-10, 30]], flame: 0.7, flameAng: -38, rot: 6 });
```

Stock props (all in the starter or `helpers.md`): the brass dial (bezel, face, 60 ticks, two hands, smear, gauge arc, chips, readout), the rock and ice chunks, the near foreground rocks, the curving light rays with dots, the sticker filter, the debris stream. Another character (a probe, a ship) follows the same recipe: bones, a double stroke, one gradient that turns toward the hole.

## 5. Typography

- Captions: Baloo 2 800 (local fallback Titan One), `vfrey.captions("#captions", { style: "plain", size: 74, maxWords: 4, maxChars: 20, align: "center" })`, 74 css px at 1080 = 49 px at 720 (minimum 48). Unspoken `#d9ccb8`, spoken `#ffffff` lifted 3 px, keyed words `#f0b660` then `#ffb43b`. A 12 px ink stroke `#1b100f` with `paint-order: stroke fill` and a 5 px ink drop shadow. One line per group, no wrapping.
- Labels: Baloo 2 800 at 44 px in dial space (35 px on screen at scale 0.8, minimum 34), caps, tracking .02em, ink on cream or coral, each chip sitting on the top edge of its own number window.
- Numbers: JetBrains Mono 500, 72 px in dial space (58 px on screen at scale 0.8, minimum 56), letter-spacing -0.06em so "100 h" fits, `#ff7a54`.
- Never a fourth font; mono only for the readout.

## 6. Composition

Design frame 720x1280. Safe area: top 133, right rail from x 626, caption band y 813 to 979, bottom 20 % from y 1024. The hole is the hero: 28 to 55 % of the frame width, centre y 262 to 610. The astronaut is 15 to 40 % of the frame height. The dial sits in the top-left corner (centre 216,236, scale 0.8; the two readouts under it then span x 16 to 416) or large in the middle (centre 360,520, scale 1.0) once per film. The lower third always carries scene content: three foreground rocks at y 1060 to 1262.

Layers by depth (rig `data-depth`): back rocks 0.8 under a shadow mask, hole canvas 0.9, mid shot 1.0, front rocks 1.18, near rocks 1.5. Named shot types:

```
A hook        B far hole        C approach        D dial large
 [dial] (astro)    (astro)  [dial]    [dial] (astro)   (hole)
   ( HOLE )          ( hole )          ( HOLE )          [DIAL] (astro)
   rocks   caption   rocks   caption   rocks   caption   rocks   caption

E back view      F hot front       G redshift        H pull-out
 [dial] (back)   [dial]            [dial] .rays.     [dial] (tiny)
  ( HOLE )        ( HOLE ) (astro)   ( HOLE )          ( HOLE small )
   rocks caption   rocks   caption   rocks  caption     rocks  caption
```

## 7. Motion

- Feel: smooth, never stepped. Everything is eased by `sine` in and out (`0.5 - 0.5 cos(pi p)`), entrances by `out4` (`1 - (1-p)^4`).
- Shot entrance: the astronaut rises 36 px into place over 0.45 s, the dial drops 34 px in 0.38 s, both easing out. Captions unmask from a 5 px blur in 0.25 s.
- Hole: radius drifts 5 to 20 % over each shot (A 184 to 204 px, C 140 to 180, E 236 to 276, F 292 to 322, G 338 to 356) and pulls out in H (356 to 190 over the shot, started 0.9 s in); the tilt stays within 0.15 to 0.3 rad.
- Camera: a hook push of 7 % over 2.6 s from frame 0, a hard cut on each line (shot starts at line start minus 0.2 s), a payoff pull to 0.96 over the last shot, no other move. Never a constant zoom in and out.
- Dial: YOU turns at `1/7` turn a second always (your clock ticks normally); the OUTSIDE hand turns at `1/7` times the square root of the ratio, so even 100 times stays readable at 30 fps (the number carries the true factor). The readouts drop in over 0.3 s on the first number; OUTSIDE's number slides up 0.22 s on each new one.
- Ambient: rocks spiral on the baked orbit (speed `sqrt(3.9 / r)` shadow radii a second), near rocks spin 2 to 4 degrees a second and bob 6 px, the disc turns at `uSpin 2.4`.
- Forbidden: fade-only entries, a camera that breathes in and out, count-ups, screen shake, glitch.

## 8. Transitions

1. Cut on the first word of the next line (shot start = line start minus 0.2 s), with a whoosh. Used for every shot change.
2. The hook push (`rig.push(0, { zoom: 1.07, dur: 2.6 })`) and the payoff pull (`rig.pull(lastShotStart, { zoom: 0.96 })`).
3. Within a shot, the readout window slide (0.22 s) and the dial drop-in (0.38 s).
Forbidden: crossfades, wipes, zoom punches, whip pans, a pull within 4 s of the push.

## 9. Sound

Slow, low, sinking: an A drone (A1, A2, E3, A3, pairs detuned) that slides down a whole tone over the film, a wind layer of band-limited noise, a glassy high shimmer, a small room reverb. The dial is the beat: a soft tick every quarter turn of the OUTSIDE hand (faster as the ratio climbs, 0.7 gain above ratio 3), a quiet tock for YOU, a whoosh on every cut, a bell ding on each readout number (E5 76, G5 79, C6 84 in order), a gong on the last and biggest number, a riser up to it, a drop on it, a boom on the "can't escape" shot, a bloom chord 1.5 s before the end. Mix: bed at -15 dB under the voice, voice about 10 dB over it, no ducking. Target -14 LUFS integrated, true peak -1.4 dBTP (limit -1).

```
node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<name>-bed.wav
```
`timing.json` exists after the first `vfrey tick --skip-render`. Make the bed after the voice is timed and before the render.

## 10. Shot plan template (30 to 40 s, one shot per line)

| Shot | Line | Length | Picture | Readouts (YOU / OUTSIDE) |
|---|---|---|---|---|
| A hook | the what-if question | 3.9 s | hole 184 to 204 px, astronaut front, dial top-left | none yet |
| B far | the baseline, 1 for 1 | 4.6 s | small far hole at right, astronaut side at left, dial at right | 1 h / 1 h |
| C approach | move closer | 4.5 s | hole growing, astronaut side flipped drifting in | 1 h / 1 h, hands drift |
| D dial | the first real number | 5.0 s | dial large in the middle, small astronaut at right, hole high at left | 1 h / 2 h |
| E closer | closer still, the bigger number | 5.2 s | back view, bigger hole, flames toward it | 1 h / 10 h |
| F hover | a hair above the edge, the biggest number | 6.4 s | hot orange astronaut front over a huge hole | 1 h / 100 h |
| G edge | the physical limit, light cannot leave | 3.9 s | three curving rays, a dim redshifted astronaut | 1 h / 100 h |
| H payoff | the one-line ending | 2.5 s | whole hole, pull-out, hands still turning | 1 h / 100 h |

With fewer than 8 lines the schedule picks the best subset (4: A D F H, 5: A B D F H, 6: A B D E F H, 7: A B C D E F H).

## 11. Reference frames

- `ref-1.jpg` (hook, 1.5 s): copy the shadow and photon ring, the gold disc tilted over and under it, the cream-outlined astronaut at the right, the dial at top left (no readouts yet), and the foreground rocks under the caption.
- `ref-2.jpg` (dial shot, 15.6 s): copy the big dial in the middle, the two readouts under it (YOU 1 h, OUTSIDE 2 h, each label on its own number), the small astronaut at the right, the hole pushed to the top left.
- `ref-3.jpg` (hover, 27.4 s): copy the hot orange astronaut over a large hole, the gold disc as bright bands behind him, the readouts YOU 1 h and OUTSIDE 100 h, the caption over the lit rocks.
- `ref-4.jpg` (edge, 31.0 s): copy the three light rays curving back, the dim redshifted astronaut with a soft warm glow, the huge shadow, both readouts still on screen, the near rocks and the "not even light" caption.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` renders with `vfrey render --scene <folder> --frame 2 out.png` and, with a script of 4 to 8 lines, `vfrey tick`. It is the film's own scene made generic: `GW_schedule.build(vfrey.timing, CFG)` makes one shot per line and fixes every cut, dial angle and readout change from the spoken times, `BH.create` draws the hole, `Astro.create` draws the three astronaut views, `debris.js` keeps the Rapier-free rock stream (swap in the baked version from `helpers.md`), the rig gives the hook push, the cuts and the pull. Start from it: change `CFG`, change the script, keep the structure. A proof clip rendered from the starter on a different topic ("a million times heavier hole", 4 lines) is in the style's examples.

## 13. Do / Don't, and the final checklist

Do:
1. Do trace the hole in a shader; the lensed disc over and under the shadow is the look.
2. Do use the dial as the only counter and show only numbers the voice says.
3. Do draw the astronaut from the side and back as well as the front, with real elbows and knees.
4. Do point flames toward the hole and warm the suit with `heat`.
5. Do keep 3 foreground rocks in the lower 20 % of every shot.
6. Do cut on every line and rest the camera in between.
7. Do keep labels at 34 px or more and captions at 48 px or more at 720x1280.
8. Do move the dial out of the way of the astronaut in each shot (check the chips against the helmet).
9. Do compute facts from a formula and say them true; mention tidal danger when the hole is stellar-mass.
10. Do grow the hole in the shader, not by scaling the canvas.

Don't:
1. Don't add a corner label, an episode pill, a REC dot or any page chrome.
2. Don't normalise the ray velocity each step (the shadow comes out far too big).
3. Don't use blue, teal or an amber mono HUD (that is real-3d).
4. Don't count numbers up or show a numeral the voice does not say.
5. Don't show infinity or any placeholder; near a hole the factor is big and finite.
6. Don't zoom in and out constantly; the subject moves, the camera rests.
7. Don't mirror a front view for the side view.
8. Don't wrap a caption group over two lines or put text under the caption band.
9. Don't leave the area under the captions empty.
10. Don't use ghost karaoke words (a 30 % copy of the next words).
11. Don't fade a thing in from nothing; it rises, drops or cuts in.

Final checklist on the 12-frame contact sheet (one line per trait):
- [ ] black shadow with a thin cream photon ring and a lensed echo under it
- [ ] gold streaked disc over and under, brighter on the left
- [ ] warm brown sky, no blue or teal anywhere
- [ ] sticker astronaut with ink outline and cream halo, a different view in at least 3 shots
- [ ] flames point toward the hole; the suit warms as the readout climbs
- [ ] brass dial with two hands that visibly drift apart, coral gauge arc, hands drawn with thumb and coral cuff
- [ ] two readouts, each label on its own number, 57 px numerals; YOU stays 1 h, OUTSIDE climbs; no "?", "..." or infinity
- [ ] rocks in front of and behind the hole, three big rocks at the bottom
- [ ] captions Baloo 2, one line, gold keyed words, at least 48 px
- [ ] no chip or label overlaps the astronaut's head
- [ ] no corner label, pill or REC dot
- [ ] last frame still moving (the pull-out), end hold 0 s

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path gravity-well)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey gravity-well style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
