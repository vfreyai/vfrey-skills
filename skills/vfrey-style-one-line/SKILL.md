---
name: vfrey-style-one-line
description: "Use when the chosen video style is One-line minimal (vfrey-style-one-line), or the person asks for a single-line, continuous-line, minimal, quiet, gallery-print or 'one pen stroke' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: one unbroken ink line on warm paper that draws an object then travels on to become the next, a single accent dot at its tip, full-frame layout around the caption band, the connector line as the only transition and a generated music bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: One-line minimal
  style-summary: One unbroken ink line draws each idea in turn on warm paper, then flows on into the next. Calm and hypnotic.
  style-best-for: psychology, self-improvement, philosophy, wellness, productivity, ideas and feelings
  style-poster: one-line.jpg
  style-preview: one-line.mp4
---

<!-- style-bible: v2 -->

# Video style: One Line

Start every scene from `starter.html` next to this file (section 12): `npx vfrey styles start one-line scenes/<idea>` creates the folder with it as `index.html` and any script it needs, then replace the PLACEHOLDER labels, redraw or reorder the objects in the single path, keep the engine (path, tip schedule, camera keys, plate, marginalia). `scenes/craft.md` in the vfrey skill still holds. `helpers.md` next to this file has the page shell, geometry helpers, tip schedule and camera; `make-bed.py` is the sound script; `reference.md` holds the stock props, shot-type drawings, motion durations and the shot plan: read it before you write scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: replace each with your script's words and figures, or remove it; vfrey rejects the scene (`frames.starter-text`) with all leftovers named.

## Plan before coding

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences

One unbroken ink line, 5 px wide, never lifting, draws a scribble, then a head, then a clock, then a list, flowing from each object into the next; a single vermilion dot rides its tip. It is drawn on warm paper with a soft centre light and fine grain, and a camera glides after the tip through a tall world, ending in a long pull-back that shows the whole journey as one line. Emptiness is the design: calm, almost no colour, a few italic words.

Signature traits (each checkable on a frame):
1. Warm cream paper `#F3ECDF` with a soft lighter centre and darker warm edges, plus grain.
2. One ink colour `#1C1A17`, one stroke width (5 px on screen at any zoom).
3. The line is continuous: every object is joined to the previous one by a connector; the old drawing stays on the page.
4. A vermilion dot (r 15 px on screen) sits at the tip with a pulsing halo at .22 opacity.
5. Objects are simple, bold, outline-only silhouettes: no fills, no shading.
6. The art sits at about screen y 650, large and centred, with empty paper around it.
7. A printed-matter frame: an inner border at inset 46 px, a hairline rail with a tick per figure and a vermilion progress dot at y 1646, and an italic figure note at y 236.
8. Captions on a flat paper plate with two 2 px ink hairlines at y 1318 to 1550, serif, the spoken word in vermilion.
9. Italic serif labels in world space (a year, one word) appear beside the art, never more than a handful.
10. Slow camera lean toward the tip, a 20% zoom dip while travelling between objects, a 0.8% breathing zoom; scribbles tremble until the idea resolves.
11. The end: camera pulls back to about 0.2 zoom, the rail fades, a big italic end title appears.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| paper | `#F3ECDF` | ground, caption plate |
| paper light | `rgba(255,252,244,.75)` | radial light at 50% / 38%, ellipse 85% x 70% |
| edge | `rgba(120,95,55,.16)` | warm vignette towards the edges |
| ink | `#1C1A17` | the line, text, hairlines, rail ticks |
| accent | `#D8472B` | the tip dot, halo, progress dot |
| accent text | `#C23A1E` | highlighted caption word |

Ratios: paper at least 96% of the frame, ink at most 3%, vermilion at most 1% (one dot, one progress dot, one highlighted word). Grain: multiply layer at opacity .5 (filter in the `helpers.md` shell). Never use a second colour, gradients inside the drawing, a fill, white `#fff`, black `#000`, or a drop shadow.

## 3. Shapes and line

- Stroke: 5 px at every zoom (`vector-effect: non-scaling-stroke`), round caps and joins, ink `#1C1A17`. Hairlines: 2 px at .32 to .55 opacity (frame border at inset 46, caption plate rules, rail).
- The line is ONE polyline of points resampled to even 4 px steps by arc length; the drawn path is points 0 to `floor(tip)` plus the interpolated tip.
- Shapes are smooth curves (Catmull-Rom for organic outlines, arcs for circles) and straight segments; sharp corners only where the object has them (a list, a pen).
- Edge treatment: none; no roughness filter, no wobble except the scribble's tremble.
- Light: none; the centre light is a symmetrical glow. No shadows.
- Connectors are cubic curves leaving downward and arriving along the next object's entry direction: `connect(next, dirIn, k = .42)`.

## 4. Characters and objects

An object is drawn in one pass of the pen: it starts where the connector arrived and ends where the next connector must leave (top to bottom). Proportions (head 640 px tall, clock radius 300, list rows) are in `reference.md`. Figures have no eyes unless the story needs one (a single dot is the pupil); hands are not drawn. Detail comes from where the line goes, not from extra strokes. Helpers: `addLine / addBez / addCR / addArc / addWave / connect` and `mark` (in `helpers.md`).

## 5. Typography

- Font: Playfair Display (shipped); local fallback `Georgia, "Times New Roman", serif`.
- World labels: italic 400, 58 to 64 px, ink, fade in over 0.6 s on their word, beside the art.
- Opening title: italic 400, 120 px, the script's title centred near the top (y 230), on screen from frame 1 and fading as the scribble ends: a page with only the pen line is under 3% filled and `frames.opening` refuses it.
- Figure note: italic 400, 44 px, centred at y 236 (inside the platform safe area: TikTok, Reels and Shorts cover the bottom 20%), roman numeral and the beat's words from the script: `II, the clue`; crossfades per beat. Write it from the script's own words: a paraphrase in a margin fails `frames.safe-area`.
- End title: italic 400, 150 px, line-height 1, centred at y 1120 (above the caption plate), lower-case sentence from the script.
- Captions: serif 500, 70 px, ink, `maxWords: 3`, spoken word in `#C23A1E`, `style: "color"`, centred; set the same style in the script JSON `captions` (it overrides the scene call).
- Caption plate: paper `#F3ECDF`, left/right 70 px, top 1318 px, height 232 px, 2 px `rgba(28,26,23,.55)` top and bottom borders; shown only while words show. Never put art or the tip there.

## 6. Composition

Captions sit on a plate, never over a subject; vfrey draws them in a band (`--vf-caption-at`) and the paper ground runs to the bottom edge of the frame around it.

- Safe area: art inside x 120 to 960, y 150 to 1250 (centre y 650); marginalia y 1646 to 1750.
- World objects are about 1300 px apart vertically so neighbours stay off-screen; the camera maps the focus point to screen (540, 650).
- The current object fills 55 to 75% of the width; at the pull-back the whole journey is about 20% zoom.
- Layers: paper and grain, the world (line, dot, labels), frame and rail, caption plate. No depth cues beyond zoom dips and the lean.
- Empty paper is at least 60% of every frame until the pull-back.
- Shot types are drawn in `reference.md`.

## 7. Motion

- Smooth continuous drawing; the tip moves along index positions with eased speed. Easing: drawing segments `sine` in-out, connectors and camera `cubic` in-out, labels and figure notes `power2.out`. Durations are in `reference.md`.
- The title holds the opening until the scribble ends, then the first figure note fades in; the last frame holds the end title.
- Camera: hold on an object; glide between objects with a zoom dip of 20% (`1 - .2 sin(pi u)`); lean 16% toward the tip while drawing; breathing `1 + .008 sin(.7 t)`; final pull-back to z 0.2 to 0.22 centred on the world.
- The rig's shots, whip, shake and orbit are off here: the tip-led camera above is the camera.
- Secondary: scribble tremble `j * sin(t * 11 + i * .41)` with `j = 2.6 * (1 - calm)`, halo pulse `1 + .18 sin(4.2 t)`, progress dot along the rail. Nothing else moves.
- Forbidden: dasharray drawing (use index-based drawing), per-element tweens that fight the proxy, fades between objects, rotations of the camera, any second line, any glow. Everything is drawn from one `render(t)` called from a GSAP proxy tween with modifiers (never `onUpdate`).

## 8. Transitions

There are no cuts and no wipes: the connector line IS the transition, with the camera gliding and dipping in zoom (about 0.45 to 1.3 s, ending as the next object begins). The old object stays on the page. The only other change is the end card: the rail fades over 0.6 s and the title fades in over 1.2 s from `pullS + 1.1`. Forbidden: dissolves, slides, flashes, any scene swap.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). `make-bed.py` next to this file writes the bed (pad chords, bell plucks as each object arrives, pen scratch, a rising arpeggio while the tangle unties). Mix: `volume -16`, `duck: true`. Standard library only.

1. Make the video once without music so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path one-line)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey one line style)", "volume": -16, "duck": true}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing`. No `python3` on the machine: leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (35 to 40 s, 5 lines)

Pace: as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice); the line keeps drawing through the pause. Facts on screen are only ones you can cite, as the voice says them.

The five-beat table (hook, three beats, payoff) is in `reference.md`.

## 11. Reference frames

Saved in this style's package folder, not installed into projects (the recipe in your project is `starter.html`): look at them before drawing.
- `ref-1.jpg`: the connector leaving the first object.
- `ref-2.jpg`: a travel move, the caption plate.
- `ref-3.jpg`: the tangle with a year label.
- `ref-4.jpg`: the pull-back, rail, figure note, end title.

## 12. Reference implementation

`starter.html` is a working four-object film with the whole engine (resampled path, `tipAt`, camera keys, `travelDip`, labels, rail, caption plate, end card). Redraw the objects, keep `mark` names in step with the `segs` and `keys` tables. Keep `data-composition-id` on `#root`. Check a frame with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 3 out.png`. A `tick` needs `--scene scenes/<idea>` or it renders the plain default template.

## 13. Do / Don't, and the final checklist

Do:
1. Do build one array of points, resample it to even 4 px steps, and join every object to the next with a connector.
2. Do keep the stroke at 5 px with `vector-effect: non-scaling-stroke` and the tip dot at r 15 px on screen (`15 / zoom`).
3. Do key the beats to words with a regex on `vfrey.timing.words`, never to fixed seconds.
4. Do keep the caption plate at the same place on every frame, and end with a long pull-back and an italic end title.

Don't:
1. Don't lift the pen: no second path, no cut between objects.
2. Don't fill shapes or add shading, glow or shadows.
3. Don't add a second colour or a second line weight.
4. Don't draw with dasharray (it ignores zoom with `non-scaling-stroke`).
5. Don't use `onUpdate` for the draw loop: use a proxy tween with modifiers (and `vfrey.onFrame` if you add another loop).
6. Don't put the tip or art inside the caption band.
7. Don't use more than a handful of world labels.
8. Don't use fine details: they vanish at the pull-back.
9. Don't cut, wipe or fade between objects.
10. Don't merge lines to avoid the voice pause.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- Cream paper with soft centre light and grain; one ink colour, 5 px, continuous across tiles; a vermilion dot at the tip in every tile?
- Simple outline objects, no fills, joined by connectors; at least 60% empty paper outside the pull-back; tip near y 650?
- Frame border, rail with tick and dot, italic figure note; only a handful of italic labels?
- Caption plate in the same place, hairlines, serif words, one vermilion word?
- End: pull-back shows the whole journey and the end title sits where the rail was?
- Numbers: every number on screen matches the number the voice says (digits, units, rounding), read against the script?

## Pitfalls

- `frames.opening` refuses an opening under 3% filled: the pen line alone on paper is about 1%.
