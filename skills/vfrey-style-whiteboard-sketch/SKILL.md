---
name: vfrey-style-whiteboard-sketch
description: "Use when the chosen video style is Whiteboard sketch (vfrey-style-whiteboard-sketch), or the person asks for a whiteboard, marker, hand-drawn, doodle, sketch-note or 'drawn live' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: stroke-by-stroke marker drawing, a single-stroke hand-lettering kit, doodle people and charts, a sticky-note caption plate, page flicks and eraser wipes, and a generated marker-and-marimba bed."
allowed-tools: Bash Read Write
version: 2.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Whiteboard sketch
  style-summary: A marker draws everything live on a whiteboard, with hand lettering, doodles, arrows and eraser wipes.
  style-best-for: study tips, explainers, how-it-works, finance basics, science and health facts, productivity
  style-poster: whiteboard-sketch.jpg
  style-preview: whiteboard-sketch.mp4
---
<!-- style-bible: v2 -->

# Video style: Whiteboard sketch

Start from `starter.html` next to this file (`npx vfrey styles start whiteboard-sketch scenes/<idea>` creates the folder with it as `index.html` and the `sketch.js` it loads; without it the render stops with `scene.page-error`): replace the placeholder art, labels and cues, and render a frame. Code to copy is in `helpers.md`; the drawing kit is `sketch.js`; the sound script is `make-bed.py`. This file teaches a look, never a topic. The scene is HTML + inline SVG + GSAP (engine `vfrey-render`); the script, voice and facts are yours; `scenes/craft.md` in the vfrey skill still holds. Read `reference.md` (shot types, plan, doodle person, props, numbers) before you write scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words and numbers are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one. Replace each with words and figures from your script, or remove it. vfrey rejects the scene (`frames.starter-text`) with all leftovers named, so check that list first.

## Limits: when to use it, when not

- Use it for explanations drawable as a few nouns and a diagram: study tips, how-it-works, money basics, science and health facts, a process.
- Not for moody stories, realistic subjects or fast montage. Not for a script in a language outside the Latin alphabet: the letter table only has `A` to `Z`, `0` to `9` and a few marks (see `helpers.md`), so use another style, or extend the table.

## Plan before coding

1. Split the script into 4 to 6 lines, one scene and one idea per line, and name the one drawable noun per phrase (a person, chart, calendar, book, clock). Plan a big idea in the top zone and a supporting strip in the lower zone.
2. Give each ink colour a job all film: red for the problem, blue for the fix and labels, black for structure.
3. Decide which scene is the chart (axes, one curve, two or three labels) and the last picture (the takeaway in big lettering).
4. Only things you can cite go on screen; a chart has no invented numbers, axes labelled in words.
5. Script pace: 5 lines, 35 seconds, paced as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice). The voice also pauses after each full stop inside a line, so keep a full stop only where a flick or wipe should fall. The voice is the person's setting: suggest a friendly one (`af_heart`), never switch it.

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

Whiteboard only: the sticky-note caption shows the whole spoken word for as long as it is spoken; the pen draws the diagram, never the caption.

## 1. The look, and the signature traits

An off-white board where a marker draws every picture, label and chart, stroke by stroke, with a wobbly human hand and a visible pen. Ideas change by a page flick or an eraser wipe; captions are written by hand on a sticky note. Nothing is typed, nothing is a perfect shape, only three marker colours exist.

1. Off-white board `#f4f2ea` with a soft vignette, faint smudges and ghost writing; never a flat white.
2. Three markers only (black, blue, red), each with a job.
3. Variable-width strokes: thin at both ends, a pressure wobble, round ends.
4. Shapes that do not close or are not square: ovals swept 370 degrees, rectangles with overshooting corners, bowed lines.
5. Hatched fills (a back-and-forth scribble at 13 to 26 px gaps), never a flat fill.
6. Hand lettering: single-stroke capitals, each letter slightly different in size, tilt and baseline.
7. Doodle people with a big round head and few lines; bowed arrows, circled words, red underlines.
8. A visible marker pen.
9. A pale-yellow sticky note with two tape strips carrying hand-written captions, same place all film. The starter sizes each caption from the hand font's measured width so every letter sits inside the note, shows each word whole from the moment it is spoken until the line goes (the note is never lettered stroke by stroke: a half-written word is what the viewer would read, and the pen draws the diagram, not the caption), and stops the render (`caption_outside_note`, `caption_not_script`) when the note would letter something other than the script line.
10. An aluminium frame edge and a marker tray at the bottom.
11. Only page flick and eraser wipe; slow camera push.

## 2. Palette

| Role | Hex | Use |
| --- | --- | --- |
| Board | `#f4f2ea` (vignette `#fbfaf5` centre to `#e6e3d8` edge) | ground |
| Black | `#23232b` | outlines, structure, labels, captions |
| Blue | `#2458d6` | the fix, labels, hatch fills |
| Red | `#d8392b` | emphasis, the problem, underlines |
| Sticky note | `#fff1a8` (fold `#e6d37f`, tape `#cfc9b4`) | caption plate |
| Frame | `#b4b7bf`, tray `#c9ccd3` to `#8d919b`, lip `#6f737d` | aluminium |

- Ratios: board 70 to 85% of a frame; black 8 to 15%; blue 3 to 8%; red 3 to 8%; the note 8 to 10%.
- A brand accent may replace blue or red, never add a fourth marker.
- Never: a fourth ink colour, fills without hatching, gradients inside drawings, drop shadows on drawings (only on the note and flicking page), typed fonts anywhere, photographs.

## 3. Shapes and line

- Stroke widths at 1080x1920: outlines 7 to 9 px; labels `0.085 * letterHeight`; hatch 4.5 to 6 px; underline 7 to 8 px; arrows 6 px; captions `0.1 * h`. Every point list ends in `wob(points, amp)` (width formula in `reference.md`).
- Shapes: `LN` bowed line (0 to 7 px overshoot); `ELL`; `RECT` (3 px corner jitter); `HATCH(polygon, angle 0.5 to 1.2 rad, gap 13 to 26 px)`.
- Edge: one SVG displacement filter on the ink group (`helpers.md`).
- Texture and shadows (only the note, the flicking page and the pen cast any): `reference.md`.

## 4. Characters and objects

A doodle person is a big `ELL` head (about a third of the figure's height) and few lines, clothes hatched in blue or red; hands are rarely drawn. Recipe and stock props: `reference.md`. Shading: hatch only, never a fill; the pen lifts between strokes.

## 5. Typography

There is no font: everything is hand-lettered from the single-stroke glyph table `GL` through `TXT(str, x, y, h, opts)` or `TI(...)`. Capitals, digits and `? . , ' - ! = + % / : ( )` only.
- Hero word: h 70 to 150 px, red or black, red underline. Labels: h 40 to 60 px, blue or black, one to three words. Numbers: h 60 to 150 px.
- Captions: h 78 px (shrunk if a group is wider than 860 px), black, stroke `0.1 h`, at most 3 words and 15 characters on one line, on the sticky note (x 62 to 1022 in vfrey's band; `reference.md`).
- Local fallback: none needed; do not use `<text>`. Unsupported characters (accents, `&`, `@`) are dropped silently: check labels.

## 6. Composition

Captions sit on a plate (the sticky note) in vfrey's band (`--vf-caption-at`); the art stays large and the board runs to the bottom edge.

- Safe area: x 60 to 1020; nothing below y 1720 (the tray starts at 1788; zoom pushes lower art under it).
- Zones (1080x1920): art y 110 to 1290; note y 1305 to 1510; second strip y 1530 to 1720 (timelines, legends, a hero word); tray 1788+. Derive from `vfrey.captionBox`, never typed.
- Subject scale: a person or chart fills one third to one half of the frame height (400 to 900 px); labels sit beside things, never on lines.
- Layers: board at the back; art layers with the OLD one on top (z 50, 40, 30); pen above the art; frame and note outside the camera.
- Shot types (person + prop, chart, two columns, checklist card, hero word) are drawn in `reference.md`.

## 7. Motion

- Feel: hand speed; the primary motion is the marker line, eased `power1.inOut`; no stepping, no bounce.
- Strokes last `length / speed` (1500 to 1800 px/s), clamped 0.05 to 1.3 s, scaled to fill the window exactly. A person takes 0.8 to 1.6 s; a label 0.3 to 0.6 s; a chart 1.5 to 3 s. Emphasis: circle a word, underline in red, an arrow with a label.
- Exits: written things are removed by `fade(g, t, 0.4)` or by the next transition, never a slide.
- Camera: one `#cam` wrapper around art, pen and eraser; origin `540px <noteY>px`; slow scale push to 1.05 or 1.08 (legs in `reference.md`), a hook punch to 1.15, trucks along the board, back to 1.0 at each scene change; a whip runs with `blur: 0`. Camera and shots: use the vfrey-motion rig (`vfrey/motion.js`) inside these rules. The pen glides between strokes.
- Every beat starts when its word is spoken; the next drawing starts within 0.3 s of a line starting; hold the finished drawing until the next transition.
- Forbidden: sliding or popping drawings in whole, scale bounces, rotating drawings, any motion that is not either a drawn stroke or the camera/pen.

## 8. Transitions

Alternate the two; put them in the pause between lines. Never hard-cut.
1. Page flick: the old layer (`drop-shadow(0 34px 38px rgba(0,0,0,.38))`, `transformOrigin 50% 100%`) tweens `y: -2250, rotation: -5` in 0.55 s `power2.in`; start 0.38 s before the next topic's first word.
2. Eraser wipe: the old layer is clipped by a slanted polygon whose edge runs -420 to 1500 over 0.6 to 0.8 s while a felt eraser rides it (code in `helpers.md`).
Forbidden: crossfades, slides, zooms, any cut.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (`music.md`). `make-bed.py` writes a gentle 84 bpm marimba bed plus accents from word times. Mix: volume -12, duck.

1. Make the video once without music.
2. Write `scenes/<idea>/cues.json` (the format is at the top of `make-bed.py`), then: `python3 "$(npx vfrey styles path whiteboard-sketch)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey whiteboard sketch style)", "volume": -12, "duck": true}` and render again with `--rerender`.

No `python3` on the machine: leave `music` out, say so, install nothing.

## 10. Shot plan

32 to 36 s, 5 lines, about 70 words; `lineGap` 0.25 to 0.4 (Kokoro's default pause is about a second, `voice.md` in the vfrey skill). Read word times from `timing.words`, never hard-code. The beat table is in `reference.md`.

## 11. Reference frames

Look at these before drawing (not installed into projects): `ref-1.jpg` desk scene; `ref-2.jpg` checklist card; `ref-3.jpg` chart; `ref-4.jpg` two columns.

## 12. Reference implementation

`starter.html` is a working three-scene board (doodle person at a desk, chart, calendar strip with a hero word, flick, wipe, pen, frame, note, hand-written captions). Replace the placeholder art, cue each scene to the script's lines, then check with `npx vfrey render --scene scenes/<idea> --script scripts/<idea>.json --frame 3 out.png`.

## 13. Do and Don't, and the final checklist

Do:
1. Do draw everything as strokes through `ink`; never use `<text>`.
2. Do keep each colour's job for the whole film.
3. Do hatch fills; never flat-fill.
4. Do seed all randomness (`rnd()`).
5. Do keep art above y 1720, zoom about the note's centre and fill both zones.
6. Do write captions yourself on the note and obey `captions: off`.
7. Do put transitions in the pauses and alternate flick and wipe.
8. Do let the pen lift between strokes and register only art strokes in `PS`.
9. Do start drawing within 0.3 s of a line starting, keep the stroke count under about 700 and hide off-stage layers.

Don't:
1. Don't use a fourth marker colour.
2. Don't call `vfrey.captions` (the font would look typed).
3. Don't hard-cut between scenes.
4. Don't draw perfect circles, rulers or flat fills.
5. Don't put labels over a chart curve (lay boxes out first).
6. Don't use characters the glyph table lacks.
7. Don't pack more than a few strokes into a 1 s window.
8. Don't register caption strokes in `PS`.
9. Don't leave a scene more than a third empty mid-draw.
10. Don't use photographs, gradients inside drawings or shadows on drawings.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- [ ] Off-white board, frame edge and tray; only black, blue and red ink, each with one job; tapered wobbly strokes, hatched fills, hand-drawn capitals.
- [ ] A figure or chart fills a third to half of the frame; pen visible while drawing; nothing below y 1720; both zones filled; sticky note in the same place in every tile.
- [ ] Every number on screen matches the number the voice says (digits, units and rounding); read the contact sheet against the script.

## Pitfalls

- A small dash gap shows a second dash at the path end and dust specks before the stroke: use `len + 10` on, `2 * len + 300` off, as `ink` does.
- Too many strokes in a short window: `build` clamps to 0.035 s a stroke and falls behind; draw hatching last in a window.
- `Math.random()`, wall-clock timers or `<text>` break the render or the look: seeded `rnd()` and stroke paths only.
- Render cost is about 2 minutes for 34 seconds: hide layers that are off stage.
