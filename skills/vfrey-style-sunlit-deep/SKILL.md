---
name: vfrey-style-sunlit-deep
description: "Use when the chosen video style is Sunlit Deep (vfrey-style-sunlit-deep), or the person asks for an underwater film, sunbeams under the ocean, a whale or sea-creature story, a nature documentary at sea, or sound waves shown as thin rings. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: a turquoise-to-abyss water shader with sunshafts and caustics, illustrated creatures built on one bending spine, thin wavy song rings that carry one label, a drawn-on tune glyph, a calm cut-based camera, Playfair italic captions and a generated deep-water sound bed with whale-call accents."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Sunlit Deep
  style-summary: Sunbeams fall through turquoise water onto an illustrated whale, with song rings.
  style-best-for: ocean life, sound, slow science
  style-poster: sunlit-deep.jpg
  style-preview: sunlit-deep.mp4
---
<!-- style-bible: v2 -->

# Video style: Sunlit Deep

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, one WebGL water canvas under layered SVG shots, GSAP, engine `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds. Start from `starter.html` next to this file (`npx vfrey styles start sunlit-deep scenes/<idea>` creates the folder with it as `index.html`, plus `schedule.js`, `whale.js` and `bubbles.js`, whichever agent folder this skill was installed in): a humpback singer under sunshafts, a choir, a rocky shelf, a gold wave front crossing three whales, open sea, a head filling the frame, a last pull-out. Replace the four labels, keep the structure. More code (a second creature, a school, kelp, a coral reef, a seabed, the Rapier bubble bake) is in `helpers.md`; the music script is `make-bed.py` and the cue writer `make-cues.js`, both next to this file. Use it for nature storytelling, animals, the sea, sound and signals.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: "RING LABEL", "FRONT LABEL", "PLACE ONE", "PLACE TWO". They are the four strings in the `TXT` constant. Replace each with a word or figure from your script (the ring label is a numeral and unit the line says, "25 m"; the front label and the two places belong to shot D and may be empty strings when the film has no D shot), or remove it. vfrey rejects the scene (`frames.starter-text`) before rendering, naming all leftovers. The `vfrey-keep` comment names the style's own chrome that may stay: none, this style has no fixed labels.

Script pace: size the script from a voice sample, as `voice.md` in the vfrey skill says (`lineGap`; the film uses `kokoro:bm_george` with `lineGap` 1.2, 2.5 words a second on that voice). Seven lines of 9 to 13 words give 32 to 36 s and all seven shots; fewer lines pick fewer shots (4 lines: A B C G).

## Plan before coding

The three rules every vfrey style follows (`frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second beat (a new ring, a glyph, a fish school crossing).
2. The only numeral on a frame is the one that line says. The ring label carries it; never a count-up.
3. Frame 0 already shows a whole word and the picture of the first noun: the singer is in frame, a ring is already open, nothing is still entering.

## 1. The look in three sentences, and the signature traits

Sunlight falls through turquoise water in soft shafts, and the water darkens to an ink-blue abyss from top to bottom over the length of the film. One large, hand-illustrated creature swims slowly across the frame and sings: thin, slightly wavy circles leave its head and fade as they widen, and each ring is the visible sound. Everything is quiet, large and unhurried: cuts rather than camera tricks, one idea per line of script, captions in a serif italic at the bottom.

Signature traits (each checkable on one frame):
1. A turquoise top (`#7fe3e8` at the surface) to near-black bottom (`#06121e`), a vertical gradient that gets darker as the film runs.
2. Sunshafts fanning from a point above the frame, soft, 3 overlapping frequencies, brightest at the top and gone by 60 % of the height.
3. Surface caustics (a bright cellular net) only in the top third, fading out by 34 % of the height and by the end of the film.
4. A hero creature 700 to 860 px long (65 to 80 % of the 1080 width), side-on, shaded in bands that follow its bend, with a pale underside and white long flippers.
5. Two or more fogged, blurred sister creatures behind it in the blue, darker and smaller (170 to 330 px), never sharp.
6. Thin wavy rings, 2.2 to 3.2 px core with a 9 px glow, cool white-cyan `#d8fbff` for the first idea and gold `#ffd9a0` for the second; they fade with radius and wobble about 1 %.
7. One monospaced label (54 px in the scene, 36 px at 720 wide, JetBrains Mono) riding one ring on a white dot, once or twice a film, no boxes.
8. A short bright tune glyph (a smooth wave, 3.4 px) that draws on above the singer's head with each ring.
9. Marine snow (tiny pale dots, 22 to 26 per shot) rising slowly in the near plane, and a very thin bottom strip line that ripples when a ring is sung.
10. Captions in Playfair Display italic, ivory `#eaf4f7`, 74 px, words arriving out of a 5 px blur, with a soft cyan glow on the spoken word.
11. A film grain (soft-light, 32 %) and a vignette (`rgba(2,10,18,0.55)` at the corners) over everything.
12. Shots change by cut; the camera rests, leans 1 to 3 %, and makes one push (hook) and one pull (payoff).

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Surface water | `#7fe3e8` | top of the shader gradient, caustic and ray tint `#c7faff`, `#73e0f2` |
| Upper mid | `#2e8fa6` | water at 25 % down |
| Deep mid | `#1a5c78` | water at 55 % down |
| Abyss (ground) | `#06121e` | bottom of the gradient, page background, the caption band tint `rgba(3,14,24,0.62)` |
| Late-film water | `#268fa8` `#125473` `#09304a` `#030a13` | the same four stops once the film has run its length (depth 0.9 blends toward these) |
| Fog colour | `#0c3a52` (`#06202f` in the last shot) | what far creatures fade to |
| Whale back to belly | `#2f4757` `#3d5565` `#58717f` `#7c95a4` `#a8bcc8` `#d3e2e9` `#e4eef2` `#cfdee6` `#a3bac6` | the creature ramp, dorsal to ventral |
| Song ring, cool | `#d8fbff` | first idea, the choir |
| Song ring, gold | `#ffd9a0` | the new idea, the spread, the listening |
| Label and tune head | `#f2fdff`, `#ffffff` | mono label, glyph head dot |
| Caption | `#eaf4f7`, glow `rgba(190,244,255,0.5)` | Playfair italic |
| Strip line | `#9fc7d2` cool, `#ffd9a0` gold | the thin bottom line |
| Seabed | top `#1c5a6c`, body `#0d3342`, deep `#041621`, rim `#4a9aaa`, glint `#c8faff` | rock shelf; the lit variant top `#27768a`, body `#124b57`, deep `#05222b`, rim `#6fc7c0`, glint `#ffe9b8` |
| Kelp | `#12586a` `#17667a` `#0a3e4d` `#0b4656` | far to near |
| Coral accents | `#d9a24f` `#2fa39a` `#e07a4f` `#7bc6a4` | at most one reef per film, under 5 % of the frame |

Ratios: blues (any water, creature, fog) 90 % or more of the frame; gold rings, gold strip and coral together at most 6 %; white (labels, glyph, bubble highlights, flippers) at most 5 %. Never use: black or white flat fills, red or magenta, a UI blue, pure white captions, drop-shadow boxes, neon glow as decoration (the only glow is the 9 px ring halo and the caption bloom).

## 3. Shapes and line

- Rings: closed 64-point paths, radius wobble `r * (1 + 0.009 sin(5 theta + 1.1 t + ph) + 0.005 sin(9 theta - 0.9 t + 2 ph))`; core stroke 2.2 to 3.2 px (4.2 to 4.6 px for the front or the giant arcs), glow stroke 9 px at 24 % opacity, round joins. Opacity `(1 - p)^1.25 * min(1, 7p + 0.15)` where p runs 0 to 1 over the ring's life (the gold front uses a flat 1 until 78 %).
- Tune glyph: 7 to 8 points through a Catmull-Rom curve, width `size`, height `0.42 size`; 3.4 px bright line over a 2 px 28 % base and a 9 px 16 % glow; a 6 px white head dot rides the drawing end.
- Water texture: three sine families of rays (`34`, `77`, `13` per radian, powers 6, 9, 3), caustics from two voronoi edge layers (`pow(1 - smoothstep(0, 0.24, edge), 2)`), a static dither of 1.6/255, grain canvas 270x480 drawn once, soft-light 32 %.
- Edge treatment: no outlines on the creature (the shading is the edge); a 1 to 2 px highlight stroke along the dorsal line only. Far creatures get a CSS blur: 2.6 px at depth 0.5, 1.1 px at depth 0.78.
- Light: from the top (the shader's source `uSrc` moves per shot between 0.34 and 0.64 of the width). Shadows are never drawn as shapes; the lower body is darker by the ramp and by `fog`.
- Seabed: a smooth Catmull-Rom ridge closed to the bottom, a three-stop vertical gradient, a 4 px rim line at 70 %, 3 to 8 ellipse boulders each with a 3 px highlight arc, 16 faint caustic specks that drift.

## 4. Characters and objects

The creature is built from one spine (`whale.js`, `SD_whale.make(parent, opts)`). Length `L` in px; thickness table peaks at 0.32 L (about 0.206 L at the deepest, a 1:4.8 body); the head is the first 21 % (mouth line from 0 to 0.21 L, eye at 0.22 L), the peduncle thins to 0.026 L, each fluke reaches 0.126 L back and 0.19 L to the side. The body is 24 colour bands between cross-section lines (3 for a silhouette), so the shading bends with the spine; 15 ventral pleats, a dorsal hump at 0.665 L, 14 head knobs, a few barnacle dots, an eye (a 9 px grey-blue ring `#41596a`, a 5.6 px pupil `#07131b`, a 1.7 px glint `#e8fbff` at 1000 px scale) and a 3.4 px mouth line `#27414f` follow the same spine. The near flipper is long (0.39 L), pale `#dfeaf0` with a scalloped leading edge, and swings 7 degrees around `finAngle` (default 52 degrees from the body).

```js
const w = SD_whale.make(g, { L: 830, detail: 2, fog: 0, freq: 0.46, phase: 0, amp: 0.05, id: "A1" });
w.update(t, { bend: 1, finAngle: 0 });   // pure function of t; bend 0 holds the pose
const mouth = w.local("mouth"), head = w.local("head"), blow = w.local("blow"), eye = w.local("eye");
```

`detail` 2 is the hero (full shading, pleats, flippers), 1 the mid creature (simple bands, fog 0.4 to 0.55), 0 a silhouette for the far water (fog 0.66 to 0.9, blurred group). Tail beat `freq` 0.3 to 0.5 Hz, `amp` 0.05 of L. Place each one with `translate rotate scale(flip 1)`, rotation within -13 to 8 degrees, drift `vx` 1.2 to 3 px a second.

Stock props (all in the starter or `helpers.md`): marine snow dots, a fish school (a 42 px fish path, 26 to 64 fish, steered along a sine path), a kelp stand (5 to 7 blades, 8 segments, wave 34 px), a rock shelf, a coral reef (recursive 3-level branches), breath bubbles (rising circle with highlight arc), the song ring, the tune glyph. Another creature (a ray, a sea turtle, a squid) follows the same recipe: a spine, a thickness table, a colour ramp, a few parts hung from `local()` points.

## 5. Typography

- Captions: `Playfair Display` italic 500 (bundled, `vfrey/fonts/fonts.css`; fallback Georgia italic), 74 px, tracking 0.005 em, ivory `#eaf4f7`, spoken word 100 % with a `0 0 30px rgba(190,244,255,0.5)` glow, unspoken 80 %. Plain style, max 3 words and 20 characters a group (one line), centred in the caption band (`--vf-caption-at`, about y 1380 to 1480 of 1920). Words arrive from `blur(5px)` to 0 in 0.3 s `power2.out` on their start time. One or two lines, never more.
- Labels: `JetBrains Mono` 500, 54 px, `#f2fdff`, tracking 0.04 em, lower case with a unit ("20 min"), or caps for places at 32 px, opacity 0.92. A 7 px white dot sits on the ring where the label hangs.
- No headline, no title card, no numeral outside the label.

## 6. Composition

- Safe area: keep the creature's eye and mouth between y 480 and 1300 and x 120 and 960; captions own y 1380 to 1480; the strip line sits at y 1742 from x 100 to 980.
- Subject scale: hero 65 to 80 % of width in shots A, B, C, G; three equal mid creatures (L 380) in D; a head filling the frame (L 1520, head at the left edge) in F.
- Depth: layers `data-depth` 0.5 (far, blurred silhouettes), 0.78 (mid), 1 (hero and rings), 1.35 or 1.4 (snow, bubbles, kelp near). The camera moves each layer by its depth.
- Lower third: never empty; a seabed, kelp, or a far creature and a school fill y 1450 to 1900 under the caption band tint.
- Grid: the hero on the lower-middle third line, the tune glyph on the upper-right third, the ring centred on the mouth.

Named shot types (the starter has all seven):
```
A hook        B choir          C tune           D crossing        E open sea       F listening      G payoff
 . . .         . .   ~          ~      shelf     ~  ( ) 2yr        ( giant arc      ______           . .
  ~~~~        ~~ <==S  .         ~~  ( )        <==S  <==S  <==S    <==S ::: fish    ( head >  ) in   ~ <==S  ( )
 <=====S( )   <====S   ( )    <=====S ( )      ground+coral       far whales      fish far           . .  bubbles
 caption      caption          kelp caption     caption            caption          caption            caption
```
(S is the singer's head, ( ) a ring, ~ a tune glyph, ::: a fish school.)

## 7. Motion

- Smooth, never stepped. Everything is a pure function of t (the engine seeks); no `Date.now`, no `Math.random` (use the seeded `rng`), no rAF.
- Creature: sinus tail beat 0.3 to 0.5 Hz, bend 5 % of L, flippers 7 degrees, whole body drifts 1.2 to 3 px a second; a far creature drifts the other way at the same speed.
- Rings: duration 2.2 to 4.6 s, grow with the same ease the opacity falls; first ring of a shot is emitted on the first word of that line (or 0.4 s before the numeral for the labelled ring); a second ring follows 0.28 to 0.35 s later at 78 % of the radius and 70 % opacity. Rhythm per shot: A every 1.6 s, B 2.5 s, C 1.7 s, D 1.35 s after the front, E 2 s, F 1.8 s inward, G 2 s with a bigger last ring at `end - 1.35`.
- Glyph: draws on over 1.5 s (`power3.out`), stays 3.4 s, fades out in the last 1.1 s.
- Caption words: blur 5 px to 0 in 0.3 s, `power2.out`; labels fade in 0.5 s `power4.out` from 14 px below.
- Ambient: snow rises 8 to 30 px a second with a 14 px side sway, schools cross at 70 to 120 px a second, kelp waves 34 px at 0.8 rad a second, bubbles rise at about 2.6 units (260 px) a second and swell 10 % as they climb, caustic specks pulse at 1.1 rad a second.
- Camera (`vfrey-motion`): one 8 % hook push over 2.6 s from frame 0, a cut to each next framing with a 0 to 12 % sideways lean and a 0 to 4 % zoom, one pull to 0.96 on the payoff from 0.9 s into G. Camera moving 11 % of the film; no push and pull within 4 s.
- Forbidden: constant zoom or pump, parallax on every word, a creature that stops dead, bounce, glow pulses, spinning anything, a count-up, a transition other than the cut.

## 8. Transitions

Only the cut, between framings, on a line start minus 0.25 s: `rig.cut(t, { x, y, zoom })` with the shot's `visibility` toggled by `tl.set`. Because the water shader keeps running under every shot (its source point moves 0.1 to 0.3 of the width per shot), the cut reads as a new place in the same sea, not a slide change. Allowed extras, once per film: the hook push and the payoff pull. Forbidden: wipes, flashes, fades to black, zoom-throughs, a lens whip.

## 9. Sound

The bed is made by `make-bed.py` (standard library only, no download), the cues by `make-cues.js`; both read the same schedule as the picture so every sound lands on a ring.
- Bed: a slow D suspended drone (D2, A2, E3, A3, each pair slightly detuned, a swell every 8 s), a low ocean hum from two low-passed noises (160 Hz and 520 Hz, the second as a 12 s tide), and a soft bell note every 4.4 to 6.8 s from a D major pentatonic (62 to 74 MIDI) in a short room (five delays).
- Accents: `song` (cool ring), a low glide 92 to 150 Hz over 2.6 s with vibrato; `tune` (gold ring), 118 to 196 Hz over 2.2 s with a faint octave shimmer; `listen` (a ring running inward), 100 to 164 Hz that swells in instead of dying away; `bloom` (the last ring), 88 to 132 Hz over 4.2 s under a five-bell D chord; `bubble`, a short rising blip 380 to 1300 Hz, one every 0.9 s in the first shot only.
- Mix: the script sets `"music": { "file": "music/<idea>-bed.wav", "source": "generated:make-bed.py", "volume": -15, "duck": false }`. The voice sits about 10 dB above the bed. vfrey normalises the film to -14 LUFS with a true peak at or under -1 dBTP.
- Run: render once, read `scenes/<idea>/vfrey/timing.json`, then
```
node make-cues.js scenes/<idea>/vfrey/timing.json > scenes/<idea>/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
```
and tick again with `--rerender`. Without timing: `python3 make-bed.py --duration 36 --out music/bed.wav`.

## 10. Shot plan template (30 to 40 s, seven lines)

| Shot | Line | Length | Picture | Rings and glyph |
|---|---|---|---|---|
| A hook | 1: the surprising fact with one number | 3.5 to 4.7 s | hero singer, 4 to 6 silhouettes, push 8 % | cool ring each 1.6 s, label ring from the numeral, glyph |
| B choir | 2: it is shared | 4.5 to 6 s | three singers in three sizes, far whales, school | the same cool ring and glyph in all three at once |
| C tune | 3: a new thing starts here | 4 to 5 s | hero over a rock shelf and kelp | gold rings, gold glyph, the strip turns gold |
| D crossing | 4: it spreads, with a time | 5 to 6 s | three mid creatures, two seabeds, coral, place names | one big gold front reaching the third creature on the numeral, then each takes it up |
| E open sea | 5: the distance | 4 to 5 s | open water, a bait school crossing, far creatures | gold arcs far larger than the frame |
| F listening | 6: how it travels | 5 to 6 s | a head filling the frame, bubbles from the floor | gold rings run inward, then one answers outward |
| G payoff | 7: the one-line ending | 2.5 to 3.5 s | hero, mid creature, silhouettes, bubbles, slow pull | gold rings, a larger last ring |

## 11. Reference frames

Each is 540x960 and in this folder (kept out of installed project copies like the poster).
- `ref-1.jpg` (hook, 3.0 s): the whole look in one frame; copy the shaft and caustic top, the hero at L 830 with the ring and the cool glyph above, the label on the ring, the bubble column from the blowhole, the far silhouettes at depth 0.5.
- `ref-2.jpg` (choir, 7.2 s): copy three singers in three sizes and fogs, the same ring and glyph repeated, the school in the lower left.
- `ref-3.jpg` (crossing, 16.0 s): copy the gold front ring with a flat opacity, its label on a white dot, the seabed with a coral reef at the right, the three equal creatures.
- `ref-4.jpg` (listening, 27.0 s): copy the head at the frame edge, a ring running inward to the ear, the second far creature, rising bubbles over the caption band.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` renders with `vfrey render --scene <folder> --frame 2 out.png` and, with a script of 4 to 30 lines, `vfrey tick`. It is the film's own scene made generic: the line count picks the shots (A hook, B choir, C tune, D crossing, E sea, F listening, G payoff), `SD_schedule.plan(vfrey.timing)` fixes every ring from the spoken times, `bubbles.js` keeps the Rapier-free seek-safe bubble rise (swap in `helpers.md` for the baked physics version), `whale.js` draws the creature. Start from it: change `TXT`, change the script, keep the structure. To add a creature other than the whale, copy `whale.js` and change the thickness table, the colour ramp and the parts.

## 13. Do and don't, and the final checklist

Do:
1. Do open on a creature in frame with a ring already travelling on frame 0.
2. Do run the surface at the top and let the whole film sink: the shader's `depth` grows to 0.9 by the last frame.
3. Do change the picture each line: a new creature set, a new ring colour, a new shelf.
4. Do make far creatures darker, smaller, fogged and blurred, never sharp.
5. Do keep the lower third alive with a seabed, kelp or far creature under the caption band.
6. Do place the numeral on the ring that is sung just before the word says it.
7. Do use cool for what is known and gold for what spreads; keep the same ring and glyph for the same signal.
8. Do cut between framings and rest the camera inside each.
9. Do fire a call at every ring from the same schedule (`make-cues.js`).
10. Do check a contact sheet at 0.5 s steps for rings that vanish, labels that cross the head and captions that wrap onto a reef.

Don't:
1. Don't put the creature on a flat blue; the shader and shafts are the ground.
2. Don't draw hard black outlines, cartoon eyes, a smile or fins that flap.
3. Don't add a title card, a logo, a counter, a progress bar or a second label font.
4. Don't pump the camera: no push and pull within 4 s, no zoom above 15 % a second.
5. Don't fade in elements from nothing; rings start at a radius and shots cut.
6. Don't use red, magenta, purple or neon colours.
7. Don't let captions pass three lines or cover the eye, mouth or label.
8. Don't hold a framing that does not change for 1.5 s: add a ring, a glyph, a school.
9. Don't scatter more than 26 snow dots or 20 bubbles per shot; keep 60 % or more of the frame calm water.
10. Don't use `Date.now`, `Math.random`, `requestAnimationFrame` or CSS keyframes in the scene.
11. Don't use any paid voice; the free local voice is `kokoro:bm_george` (or supertonic).

Final checklist on a 12-frame contact sheet (one line per signature trait):
- [ ] Gradient: turquoise top to abyss bottom, darker in the second half of the film.
- [ ] Shafts and caustics: shafts visible in every shot, caustics only in the top third.
- [ ] Hero: one creature 65 to 80 % of the width, shaded in bands, pale belly, white flippers.
- [ ] Depth: at least two fogged and blurred far creatures in every shot but the close-up.
- [ ] Rings: thin, wavy, fading, cool for the idea and gold for the spread, on every spoken line.
- [ ] Label: one mono label on one ring, on its numeral, no box.
- [ ] Glyph: a short bright tune above the singer on the ring lines.
- [ ] Snow, strip and grain: snow dots, the thin bottom line, grain and vignette present.
- [ ] Captions: Playfair italic ivory, 4 words at most, one or two lines, clear of the creature.
- [ ] Camera: cuts only, plus one hook push and one payoff pull.
- [ ] Lower third: a seabed, kelp or far creature in every shot.
- [ ] Motion report: grade mid or maxxed, no dead run over 1.5 s.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path sunlit-deep)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
