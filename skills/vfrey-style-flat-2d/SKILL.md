---
name: vfrey-style-flat-2d
description: "Use when the chosen video style is 2D flat (vfrey-style-flat-2d), or the person asks for a flat, vector, cartoon-explainer, infographic or 'clean animated characters and charts' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: palette, code-drawn characters and props, live charts, full-frame layout around the caption band, shape-wipe transitions and a generated music bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: 2D flat
  style-summary: Friendly cartoon people, bold flat colours and charts that grow as the voice explains.
  style-best-for: explainer, personal finance, business, education, how-to
  style-poster: flat-2d.jpg
  style-preview: flat-2d.mp4
---

<!-- style-bible: v2 -->

# Video style: 2D flat

Flat vector illustration with no gradients, blurs or outlines on characters: big simple people, chunky ink-stroked props and charts in solid colours, on a ground that changes each act. If a frame has a gradient, a blur, a thin line or a photo-real detail, it is not this style.

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, HTML + inline SVG + GSAP, engine `vfrey-render`); the script, voice and facts are yours. The vfrey skill's `scenes/craft.md` still holds. **Start from `starter.html` next to this file (`npx vfrey styles start flat-2d scenes/<idea>` creates the folder with it as `index.html`)** and replace the PLACEHOLDER content. Code to copy is in `helpers.md` next to this file; the music script is `make-bed.py` next to this file; `reference.md` next to this file holds the person and prop recipes, textures, ambient motion and shot plan (read it before you write scenes). 

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words and numbers are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: "71%", "OF EARTH", "SHARE OF EARTH'S SURFACE", "WATER", "LAND", "29%", "ROUGH ESTIMATE". Replace each with words and figures from your script, or remove it. vfrey rejects the scene (`frames.starter-text`) before rendering, naming all leftovers.

## When to use it, when not

- Use it for explanations with actors and quantities: money, habits, comparisons, "A versus B", how-tos, anything a chart or a pair of characters can act out.
- Not for moody stories, true crime or atmospheric history (use a darker style), nor for realism (a known face, a real place, a product photo). Nothing to count, compare or act out: pick another style.

## Plan before coding

1. Cast it: one or two characters (one colour each) and one "value" object the topic is about (a coin). Every act shows a character doing something with it, or a chart of it.
2. Split the script into 5 to 8 lines, one idea per line (an act is never several lines: each line changes the picture), and give each a ground colour from the palette so neighbours differ. Pick the chart and payoff acts.
3. Write the numbers down first. Charts and counters are computed in the scene from real inputs (a formula in JS), never typed in or invented, and an assumption (a rate, a date) is shown on screen as a chip.
4. Pace the script as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice) and avoid colons.

The three rules every vfrey style follows (`frames.still` fails an 8-second hold, `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences, and the signature traits

Seven solid colours on a cream floor-and-sky world; characters are rounded blocks with dot eyes and no outline; props wear a thick navy stroke; every act has its own ground colour and ends in a shape wipe.

Signature traits (each checkable on one frame):
1. No gradient, blur or glow; only a 13% black ellipse under feet and a 7% black floor texture.
2. At most seven colours; one ink, navy, for strokes, plate and text.
3. Characters have no outline; props a 6 to 10 px navy stroke with round joins.
4. Faces: two dot eyes (r 8.5), two 35% coral cheeks, one quadratic-curve mouth. No nose, no ears, no eyebrows.
5. A character is about 450 units tall at scale 1, drawn at scale 1.3 to 1.45 (a third of the frame height or more).
6. A new ground colour each act.
7. A huge pale circle behind the hero, two hills or a textured floor, clouds or dots. No patch of 200 px or more is one flat colour.
8. The floor runs to the bottom edge with foreground props at both corners, partly cropped.
9. One navy caption plate (radius 48), same place every act; white words; the spoken word on a gold chip.
10. Charts show gridlines, axis labels and name chips from their first frame; bars have a 4 px stripe pattern.
11. Acts change by a clipped shape growing over the screen (circle, rounded square, rise), never a fade or slide.
12. Baloo 2 weight 800 everywhere; JetBrains Mono 700 only for tiny tags.

## 2. Palette

| Role | Hex | Use / share of frame |
| --- | --- | --- |
| ground A (sky/cream) | `#FFF3DC` | acts 1, 5; up to 60% in a cream act |
| floor / pale spotlight | `#F6DFB4` | floor, big circle; 15 to 30% |
| ink | `#16213E` | strokes, plate, text on light, "night" act ground; 5 to 12% (a navy act up to 60%) |
| character 1 | `#18B7A4` shirt, `#0C7A70` stripe and hills | hero, teal ground; 8 to 20% |
| character 2 | `#FF6A4D` shirt, `#C9442C` stripe | pal, coral ground; 8 to 20% |
| value colour | `#FFC233` face, `#E39B12` edge | only the object the topic is about; at most 12% |
| skin | `#8D5A3B`, `#F1B58A` | faces and hands; under 3% |
| white | `#FFFFFF` | clouds, caption words, shoe soles; under 8% |

Swap the hues for the topic or `brand.json`, keep the roles (one ink, one floor, one colour per character, one value colour). Never use a colour for two different meanings in one act, a gradient, a black that is not the ink, or a second yellow. Alpha is allowed only for the shadow (13%), floor texture (7%), dots (35% white), cheeks (35%).

## 3. Shapes and line

Rounded rectangles everywhere, props stroked 6 to 10 px navy with round joins, no light direction, a flat ellipse as the only shadow. A prop gets a darker second tone of its own colour for its edge or underside (`#E39B12` under `#FFC233`), never a gradient. Corner radii, stroke widths, shadow and texture recipes are in `reference.md`.

## 4. Characters and objects

A person is built from primitives, feet at (0,0), 450 tall (head circle r 66). The body is `person()` in `helpers.md`; dimensions and the stock props (coin, sack, jar, hourglass, scale, tree, clock, stacked bars, cloud, badge) are in `reference.md`. Hands are plain circles; fingers never. Hair is one path and one tone; glasses are two stroked circles. Characters act by tweening a `pose` object (`aL`, `aR` arm angle, `hop`, `smile`).

## 5. Typography

| Role | Font | Size (px at 1080 wide) | Colour |
| --- | --- | --- | --- |
| captions | Baloo 2 800 (fallback `"Arial Black", sans-serif`) | 74, never changes | white on the ink plate, active word `#16213E` on a `#FFC233` chip |
| chip headline / assumption | Baloo 2 800 | 50 on an ink plate `780x92` (radius 46) | cream |
| payoff number | Baloo 2 800 | 280 to 340 | ink on a value or cream disc |
| bar value | Baloo 2 800 | 84 | ink |
| name chip | Baloo 2 800 | 40 on an ink pill `250x64` | cream |
| axis ticks, disclaimers | JetBrains Mono 700 | 28 to 34 | white at 70% or cream |

Sentence case in captions, UPPER CASE in chips and tags, tracking 0 (mono tags 0.04em), line height 1. `text-anchor` is set in CSS classes (`svg text { text-anchor: middle } svg text.st { text-anchor: start }`), never as an attribute.
Caption plate: `top: var(--vf-caption-at)`, `height: var(--vf-caption-h)`, side inset 36 px, radius 48, ink fill, words centred, 3 words at most, 2 lines at most, shown only while words are on screen.

## 6. Composition

- Props at 1.2, badges 300 to 380 across; a figure's feet sit on the floor line. Top 10% is sky shapes only; nothing that matters below the plate's top edge.
- Grid: hero zone y 300 to 1290, plate band y 1322 to 1536, floor y 1540 to 1920; subjects centre on x = 360 and x = 720.
- The background drifts 20 to 30 px against the camera. No perspective.
- Captions always sit on the plate, never over a character, a prop or a chart.

## 7. Motion

- Feel: smooth, springy, 30 fps, never stepped. Everything is a pop, a hop or a wipe.
- Easing: entrances `back.out(1.8)` (pops) or `back.out(1.3)` (slides), 500 to 700 ms; value changes `power2.out` 1.4 to 1.6 s; camera `power1.inOut`; landings `bounce.out` 220 to 450 ms; wipes `power2.inOut` 600 ms.
- Entrances begin 0.2 s before their spoken word (find the word by text, never by index). The subject is on screen within 0.3 s of an act starting. The payoff holds 1.5 s or more; the last picture holds to the end.
- Camera: a CSS transform on `.cam` (slow push 1.0 to 1.1 over the act, a punch to 1.15 to 1.25 on a hook or reveal, a 10 to 24 px pan, the background drifting the other way). A new framing per beat is fine, and so is a whip and a short impact shake (0.25 s at most); the rig's whip runs with `blur: 0` here.
- Camera and shots: use the vfrey-motion rig (`vfrey/motion.js`) inside these rules.
- Forbidden: stepped or limited-frame animation, motion blur, rotation of whole scenes, anything that eases `linear` except the clock.

## 8. Transitions

Allowed (all 600 ms, `power2.inOut`, starting 0.45 s before the next act's first word so it ends as the word begins):
1. circle from a point: `circle(0px at x y)` to `circle(2300px at x y)`.
2. rounded square: `inset(50% round 50%)` to `inset(0%)`.
3. rise: `inset(100% 0 0 0 round 80px)` to `inset(0%)`.
Each seam has two full-frame layers, a coloured rim and the next act; tween `clipPath` on the rim, then on the act 0.1 s later. Rotate the kinds. Forbidden: fades, slides, cuts, `polygon()` clip paths between degenerate point sets (they render nothing), a badge left half-cropped at the end of a wipe.

## 9. Sound

Bed: 96 bpm, about 17 dB under the voice (`volume: -17`, `duck: true`). Accents (cues.json): `whoosh` on every wipe, `ting` when an object lands, `pop` for a badge, `thud` for a stamp, `glide` as a bar grows, `chime` at the payoff.

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). `make-bed.py` needs only `python3` (standard library, no downloads) and writes the same file for the same input.

1. Make the video once without music so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` with the accents (format at the top of `make-bed.py`; times are words or lines), then: `python3 "$(npx vfrey styles path flat-2d)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey 2D flat style)", "volume": -17, "duck": true}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` (no accents). Run it again after any script change. No `python3` on the machine (`python3 --version` fails): leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (30 to 40 s)

In `reference.md`.

## 11. Reference frames

Package folder only, not installed: look at them before drawing.
- `ref-1.jpg` hook; `ref-2.jpg` mechanism act on navy (tree with gold fruit); `ref-3.jpg` chart on cream (gridlines, striped bars, name pills); `ref-4.jpg` compare act on gold (balance scale).

## 12. Reference implementation

`starter.html` has three acts (hook, two-bar chart, payoff). Topic-specific parts are the `INPUTS` object and the `at(word, share)` cue calls: replace them, keep the structure. Render with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`.

## 13. Do, don't and the final checklist

Do:
1. Compute every number on screen from inputs in the scene; show an assumption as a chip.
2. Anchor entrances to spoken words found by text; pop in with `back.out`, land with `bounce.out`; repaint ambient art in `vfrey.onFrame`.
3. Draw figures large, feet on the floor line; change the ground colour every act.

Don't:
1. Use gradients, drop shadows, blur or glow.
2. Outline characters.
3. Use more than seven colours or a second yellow.
4. Put captions over a character, prop or chart.
5. Use fades, slides or hard cuts between acts.
6. Draw faces with noses, ears or eyebrows.
7. Leave a 200 px patch of one flat colour.
8. Tween `polygon()` clip paths between degenerate point sets.
9. Type invented numbers into a chart.
10. Hold a badge half-cropped at the end of a wipe.
11. Set `captions.style` in the script to anything but `box` (it overrides the scene's).

Final checklist, run on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`; a sample can land inside a wipe, so also check stills at the beat times with `--frame <t>`):
- No gradient, blur or glow; at most seven colours; navy is the only ink.
- Characters outline-free, props with a thick navy stroke; faces are dots, cheeks and one curve.
- Figures a third of the frame height or more; neighbouring tiles differ in ground colour.
- Spotlight, hills or floor, clouds or dots: no big flat patch; floor and props reach the bottom edge.
- Same plate, same place and size in every tile, none over art.
- Charts show gridlines, labels and name chips from their first frame, numbers computed.
- Wipes are circle, square or rise only; text is Baloo 2 (mono only for tiny tags).

Pitfalls from real runs (text over clipped layers, `tl.from` offsets, `--frame` stills of attribute-driven art) are in `reference.md`.
