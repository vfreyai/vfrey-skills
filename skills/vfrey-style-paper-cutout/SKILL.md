---
name: vfrey-style-paper-cutout
description: "Use when the chosen video style is Paper cut-out (vfrey-style-paper-cutout), or the person asks for a paper, collage, cut-out, scrapbook, craft, stop-motion, storybook or 'ransom note letters' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: layered cut and torn paper with shadows between layers, parallax, jointed stop-motion puppets, cut-out letter titles, full-frame layout around the caption band, paper transitions and a generated music bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Paper cut-out
  style-summary: Scenes made of layered cut and torn paper, with puppets that move like stop-motion and titles of cut-out letters.
  style-best-for: history, folklore, true stories, explainers, children's topics, culture
  style-poster: paper-cutout.jpg
  style-preview: paper-cutout.mp4
---

<!-- style-bible: v2 -->

# Video style: Paper cut-out

Layered scissor-cut and torn paper in muted vintage colours: every picture is a stack of flat paper polygons with a pale cut edge and a soft shadow on the sheet below, shot with a parallax camera and moved by jointed stop-motion puppets. If a frame has a gradient fill, a smooth tween on a puppet, a perfectly round or perfectly straight edge, or a glossy highlight, it is not this style.

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, HTML + inline SVG + GSAP, engine `vfrey-render`); `scenes/craft.md` still holds for everything not said here. **Start from `starter.html` next to this file (`npx vfrey styles start paper-cutout scenes/<idea>` creates the folder with it as `index.html` and the `papercut.js` it loads, whichever agent folder this skill was installed in; without papercut.js the render stops with `scene.page-error`)** (replace the PLACEHOLDER words, number and colours). `papercut.js` is the toolkit (`helpers.md` lists what is in it); the music script is `make-bed.py` next to this file. **Read `reference.md` (puppets, motion recipes, transitions, shot types) before you write scenes.**

<!-- vfrey-demo-text -->
**Demo text to replace.** The `vfrey-demo` comment at the top of `starter.html` lists the example video's words and numbers: "YOUR TITLE", "A SHORT STORY", "986", "THINGS COUNTED", "THE END". Replace each with words and figures from your script, or remove it (`frames.starter-text` rejects leftovers).

## When to use it, when not

- Use it for history, folklore, true stories with a twist, timelines, and hand-made, irreverent explainers.
- Not for charts and data (use data-story or 2D flat), fine realistic detail, fast kinetic text, smooth acting or lip sync.

## Plan before coding

1. Write 5 or 6 spoken lines (fewer, longer lines are faster, see `voice.md`), a hook in line 0, one beat per picture, a twist in the last line. Cue scenes from `vfrey.line(i)` and `vfrey.timing.words`, never from fixed seconds. Word regexes are anchored (`/^one/i`: "anyone" contains "one").
2. One sheet per beat, one ground colour per sheet, a different transition kind where you can.
3. Pace as `voice.md` says (`lineGap`; `npx vfrey voice sample <voice> --script <file> --no-browser`; size the script by the words a second that sample prints for your voice).

The three rules every vfrey style follows (`frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The signature traits

1. Every shape is a polygon (8 to 14 vertices for scissor cuts, many small steps for torn edges), never a smooth curve or circle primitive.
2. A 5 px pale cut edge (`#f6efdd`) is stroked outside the fill of every cut shape (`paint-order: stroke`).
3. Torn edges show a paper-white fibre polygon 7 px above the coloured one.
4. A soft shadow falls between depth planes.
5. A still paper grain (fractal noise, multiply, 50%) and a brown vignette lie over everything.
6. Muted vintage palette, one ground colour per sheet.
7. Titles are ransom-note chips: one scrap per letter, random colour, font, tilt (+-4.5 degrees) and clipped corners.
8. Labels sit on torn kraft or cream plates tilted 2 to 6 degrees.
9. Puppets are jointed (hip, knee, shoulder, elbow, neck, head), 6 to 8 steps a second, 1 to 2 degrees of jitter.
10. Parallax camera: planes at depths 0.05 to 1.7, 4 to 7% zoom per sheet.
11. The foreground strata (torn ridges, rocks, tufts, a fence) reach the bottom edge under the captions.
12. Sheets change by slide, fold or tear, never fade.
13. The caption is a torn cream strip, slightly rotated, with the spoken word on a brick chip.

## 2. Palette

| Role | Hex | Use | Ratio |
| --- | --- | --- | --- |
| paper / plate | `#f4ecd8`, `#ecdfc0` | plates, cut edge `#f6efdd`, clouds | 5 to 15% |
| sand / ochre / gold | `#dcbf88`, `#c9923d`, `#dcae48` | fields, sun, chips | 5 to 25% |
| brick / rust / terra | `#b2523a`, `#8f402c`, `#c8623f` | hills, accents, spoken word chip | 5 to 30% |
| teal / deep teal | `#5d8a86`, `#3f6664` | water, sky ground | up to 40% in a teal sheet |
| olive / khaki | `#7f8752`, `#b09a5e` | grass, uniforms | 5 to 20% |
| pink / dusk / plum | `#d9a090`, `#c99a98`, `#7d5766` | evening sheets | up to 40% in a dusk sheet |
| ink | `#2d2a26` | text, outlines, pupils | under 6% |
| browns | `#7a5236`, `#4f3626` | strata, props, fence | 10 to 25% in the foreground |

One ground colour per sheet and a new one for each sheet. Use the muted colours above, shade them by 0.72 to 1.35 for rocks and tufts. Never use a gradient (only the vignette), pure black, pure white, a neon, or a saturated primary.

## 3. Shapes and line

- Polygons only. Scissor cut: 8 to 14 vertices, straight sides, jitter 5 to 15% (`blobPts`, `ridge` with step 60 to 100). Torn edge: small steps (jitter 8 to 11) plus the pale fibre polygon 7 px above (`ridge({ torn: true })`).
- Cut edge: `.cut { stroke: #f6efdd; stroke-width: 5; stroke-linejoin: round; paint-order: stroke }`. Plain (no edge) only for far hills, fences and torn strata with their own fibre line.
- Clouds: four scalloped polygons, flat bottom. Sun: three concentric 40-gons. Grass: five leaning blades (34 to 60 px). Rocks: 7-vertex blobs at 16% jitter. Hills: `ridge(svg, { y, amp, step, fill, seed, ph, torn })`.
- Texture and grain recipe (static, drawn once, above all sheets and below the captions; never animate it): `#grain { mix-blend-mode: multiply; opacity: .5 }` and a radial vignette `#2a1608` from 0 to .42 alpha; filters in `helpers.md` and `starter.html`. Filters on animated nodes re-rasterise every frame, so use polygons for shapes.
- Shadows (top-left light): `drop-shadow(0 10px 9px rgba(45,27,12,.38))` on each depth plane's SVG; chip, plate and sheet shadows in `helpers.md`.

## 4. Characters and objects

A puppet is polygons around joint origins (`J`, `Person`; recipe and stock objects in `reference.md`): about 250 units tall at scale 1 (drawn at 1.5 to 1.8), head a quarter of the height, a dot-and-line face (two ink dots, no mouth or a single tick), wide-brimmed hat, shirt block, trousers as two thick polygons, boots.

## 5. Typography

| Role | Font | Size (px at 1080 wide) | Colour |
| --- | --- | --- | --- |
| ransom title | Titan One, Baloo 2, Playfair Display 900 (random per chip) | 140 to 170 (chars * 0.96 * size must be under the box width) | chip paper and ink pairs from the palette, never the same twice in a row |
| ransom label | the same | 52 to 60 | the same |
| number on a plate | Titan One (fallback Baloo 2) | 250 | ink `#2d2a26` on a cream plate |
| captions | Baloo 2 800 (fallback sans-serif) | 74 | ink `#2d2a26` on a torn `#f4ecd8` strip, spoken word `#f4ecd8` on a `#b2523a` chip |

Upper case in ransom text, sentence case in captions; tracking 0; chip rotation +-4.5 degrees, scale 0.9 to 1.1, `y` jitter 7% of size, a 4-point clip polygon with 0 to 5% jitter. Caption strip: in the caption band (`--vf-caption-at`, `--vf-caption-h`), rotation -1 degree, max 4 words; CSS in `helpers.md`.

## 6. Composition

- Nothing important in the caption band (about y 1340 to 1590 in a 9:16 frame); hero zone y 200 to 1300, titles y 150 to 560, puppet feet on the ridge at `CAP_TOP - 110`, strata, rocks, tufts and a fence from the strip to the bottom edge.
- Subjects are large: puppets 1.5 to 1.8 (a third of the frame height), title block 25 to 30%, plates 800 wide.
- Captions always sit on a plate, the torn strip, never over a puppet, a title or a plate. Fill the whole frame: no sheet shows an empty band. Fixed text and HTML layers have no depth and do not move with the camera.
- Depth planes and shot-type thumbnails (TITLE SHEET, MAP BEAT, CROWD / ACTION, NUMBER PLATE, DUSK EXIT) are in `reference.md`.

## 7. Motion

- Stop-motion: puppets step at 6 to 8 fps (`steps(t0, t1, fps, fn)` with `tl.set`), travel uses `ease: "steps(N)"`, N = duration * 8; camera and sheet transitions are smooth.
- Entrance: a pop is two stop frames, not eased; ransom chips pop 0.03 to 0.055 s apart. Subjects are on screen within 0.3 s of a sheet start.
- Camera: `cam(sc, t, dur, A, B, ease, origin)`; 4 to 7% zoom, 70 to 170 px pan per sheet, `sine.inOut`; a hook punch to 1.15 and a new framing per beat are fine, a whip runs smooth with `blur: 0`, and an impact shake (0.25 s at most) steps at the puppet fps. Camera and shots: use the vfrey-motion rig (`vfrey/motion.js`) inside these rules. The last picture holds 1.5 s or more.
- Counters: tween a plain object on a stepped ease, write the text from `vfrey.onFrame`, never from a tween callback. Walk cycle and pose numbers: `reference.md`.
- Forbidden: smooth eased puppet motion, two idle loops running on one joint, a `fromTo` with `autoAlpha: 1` (it shows its element from time 0), spinning or scaling whole sheets continuously, long shaking.

## 8. Transitions

Allowed (0.82 s, started about 0.62 s before the next beat, called after every sheet is built): `slide(i, t, "right" | "left" | "bottom")`, `fold(i, t)`, `tear(i, t)` (details in `reference.md`). Rotate kinds. Forbidden: fades, dissolves, wipes with a perfectly straight edge, zooms through the sheet.

## 9. Sound

Paper sound effects from filtered noise at each sheet change (slide: a soft swoosh; fold: swoosh and thud; tear: about 26 short crackles) and a low thump on key words. Bed: Karplus-Strong plucks over C - Am - F - G at about 104 bpm, warm and playful. Mix: `volume: -17`, `duck: true`, about 17 dB under the voice. vfrey has no built-in music; it mixes a track you give it (`music.md`). `make-bed.py` needs only `python3` (standard library, no downloads) and is deterministic.

1. Make the video once without music, so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` with the accents (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path paper-cutout)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey paper cut-out style)", "volume": -17, "duck": true}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes the bed with no accents; vfrey trims it. Run it again after any script change, because the times move. No `python3` on the machine (`python3 --version` fails): leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (30 to 40 s)

| Time | Beat | Shot type | Content |
| --- | --- | --- | --- |
| 0 to 4 s | hook | TITLE SHEET | ransom title pops chip by chip, puppet walks in |
| 4 to 10 s | place | MAP BEAT | country, region in the accent colour, a pin, mini animals pop on it |
| 10 to 18 s | setup | CROWD / ACTION | the cast acts the premise, a plate with the key numbers |
| 18 to 26 s | complication | CROWD / ACTION | new sheet and ground colour, puppets change pose |
| 26 to 33 s | reveal | NUMBER PLATE | the number on a plate, counted on a stepped ease |
| 33 to 38 s | twist and close | DUSK EXIT | the twist line, puppet walks off, ransom "END"; holds to the end |

## 11. Reference frames

In this style's package folder, not installed into projects: `ref-1.jpg` title sheet, `ref-2.jpg` map beat, `ref-3.jpg` crowd with a prop, `ref-4.jpg` number plate.

## 12. Reference implementation

`starter.html` (three sheets: title, counted number, dusk ending): replace the `INPUTS` words, number and colours, keep the structure. Render a frame: `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`.

## 13. Do, don't and the final checklist

Do:
1. Give each depth plane its own SVG so shadows fall between planes.
2. Step puppets at 6 to 8 fps with seeded jitter; pop things in with two stop frames.
3. Cue scenes from `vfrey.line(i)` and anchored word regexes, never from fixed seconds.

Don't:
1. Use gradients (except the vignette), glossy highlights or perfect circles.
2. Put captions over a puppet, title or plate, or leave an empty band at the bottom.
3. Use fonts other than Titan One, Baloo 2 and Playfair Display.
4. Type invented facts into plates; show only what the script says.
5. Start a puppet off-screen (place it mid-stride).
6. Use `fromTo` with `autoAlpha: 1` for something hidden until its cue, or tween puppets smoothly.

Final checklist, run on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`) plus stills at the beat times (`--frame <t>`): check every signature trait of section 1.

Pitfalls: an unclassed `H("div")` is static, so give positioned children `position: absolute`; `--about` must share a word with the script; start nothing on a default port (use the dashboard-off setting for renders); interleaved idle and pose loops and duplicated `tl.set` on one joint cause flicker; chips wider than their box wrap and overlap (section 5 formula); Kokoro adds about a second at line breaks, so use fewer, shorter lines.
