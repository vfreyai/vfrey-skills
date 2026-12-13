---
name: vfrey-style-data-story
description: "Use when the chosen video style is Data story (vfrey-style-data-story), or the person asks for a data-journalism, infographic, 'the world in numbers' or 'charts and maps that build' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: warm paper ground, one red accent, dot-matrix maps and charts, dots that regroup into bars, big mono counters, leader-line labels, a scoreboard, full-frame layout around the caption band and a generated data-desk bed."
allowed-tools: Bash Read Write
version: 2.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Data story
  style-summary: Animated maps and charts like a newspaper data desk, with counting numbers and dots that regroup into bars.
  style-best-for: geography, economics, population, science facts, history by the numbers, comparisons
  style-poster: data-story.jpg
  style-preview: data-story.mp4
---
<!-- style-bible: v2 -->

# Video style: Data story

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, HTML + canvas + GSAP, `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds. Start from `starter.html` next to this file (`npx vfrey styles start data-story scenes/<idea>` creates the folder with it as `index.html` and the `datadesk.js` and `land.js` it loads; without them the render stops with `scene.page-error`): replace its placeholders and cues. Code to copy is in `helpers.md` and `datadesk.js`; the music script is `make-bed.py`; `reference.md` next to this file holds dimensions, recipes, shot types and the shot plan (read it before writing scenes).

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words and numbers are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: "THE WORLD IN NUMBERS", "KICKER", "TOPIC", "PLACEHOLDER TAG", "small note", "1 DOT = 1 UNIT OF PLACEHOLDER, POSITIONS SCHEMATIC", "LABEL OF THE BAR", "100", "42", "42%". Replace each with your script's words and figures, or remove it. vfrey rejects the scene (`frames.starter-text`) before rendering, naming all leftovers. The `vfrey-keep` comment names the style's chrome, which may stay: "TOTAL", "INSIDE", "SHARE".

## Limits: when to use it, when not

- Use it for "here is the scale of a thing": shares, counts, rankings, before and after.
- Not for stories with no numbers, moods, characters or how-tos. One figure has nothing to regroup: pick another style.

## Plan before coding

1. Write the numbers down first, in a table: value, source (publisher, table, year), rounded or not. Only numbers you can name a source for go on screen or in the voice. Drop a claim you cannot source.
2. Compute, never type: every number the scene shows (counters, bar lengths, dot counts, percentages) is calculated in the scene from those inputs. A figure you derive (a share, a total) is derived in code, and rounded the way its source rounds.
3. Mark what is not exact. A map drawn from simplified outlines, or dots placed in plausible spots, is schematic: say so on screen (a legend such as `1 DOT = <unit>, POSITIONS SCHEMATIC`) so the picture never implies precision it lacks. Print sources in the footer.
4. Split the script into 3 or 4 chapters (one per line), each a camera move, a build or a morph of the same dots. Lines after the last chapter still need motion (the starter keeps the globe turning): a picture that holds still 8 s under the voice fails `frames.still`. Pick the hook, the count, the comparison and the catch.
5. Script pace: 4 to 6 lines for about 37 seconds, as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice), and use gaps for morphs; the caption plate fades out in silences longer than about 0.45 s. The voice is the person's setting: suggest, never switch.

The three rules every vfrey style follows (`frames.still` fails an 8-second hold, `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences, and the signature traits

A warm paper ground, ink text and one red accent, with dot-matrix pictures that never cut: the same dots form a map, regroup into a bar, then into rows. Big monospaced counters, thin rules and labels joined to the picture by leader lines make it read like a newspaper data desk. Every number is sourced and printed in a footer.

Signature traits (each checkable on a frame):
1. Paper ground `#F2EEE4`, never white, never a gradient.
2. Exactly one accent, vermilion `#E4432D`, for the thing being counted; the rest is ink or grey.
3. A hero picture of dots (a graticule globe or a unit-dot grid).
4. A top rail: mono kicker, four-segment progress rail, two-line bold headline, 4 px ink rule.
5. JetBrains Mono 500 for every counter, label and annotation.
6. A tag on a thin ink leader line to an anchor dot, 7 px red left border.
7. A caption plate: solid ink, paper text, current word light red, same box all film.
8. A scoreboard of three cells with 5 px ink top rules, grey dashes until each number is spoken.
9. A source footer bottom left in small mono.
10. A legend line saying what one dot is and that positions are schematic.
11. Dots that regroup into bars and rows with a flowing, staggered swarm (never a block slide).
12. No cuts: one picture persists and changes role.

## 2. Palette

| Role | Hex | Use |
| --- | --- | --- |
| Paper (ground) | `#F2EEE4` | background, tags |
| Ink | `#15171C` | headline, rules, leaders, plate |
| Accent | `#E4432D` | counted dots, circle, key numbers, tag border |
| Accent tint | `#EE9F89` | lit land inside the circle |
| Accent light | `#FF7358` | spoken word on the plate |
| Mute | `#6B6556` | labels, sub-notes, footer |
| Rule | `#CFC8B6` | rail track, graticule `#D3CCB9` |
| Sphere | `#E7E1D1` | globe disc |
| Dot grey | `#A9A392` | land dots; area dots `#C9C2B0` |
| Dark dot | `#23262D` | "everyone else" dots |

- Ratios: paper 55 to 70%; ink under 15%; accent under 8%; grey dots 10 to 25%.
- A brand accent replaces the red.
- Never: a second accent, a gradient ground, pure white or black, shadows, 3D bars, pie charts, drop shadows on dots.

## 3. Shapes and line

- Strokes at 1080x1920: leader lines 3 px ink; accent circle 6 px (3.5 px on a small globe); headline rule 4 px; scoreboard top rule 5 px; rail 8 px; more in `reference.md`.
- Square corners everywhere; dots are circles; the legend marker is a 22 px circle.
- Unit dots r 18 (bars, pitch 46) or 6 to 14 on the globe, each with a paper ring `max(2, 0.2 r)`.
- Crisp canvas vectors, no blur, texture, light or shadow; the globe is lit only by the tint inside the circle.
- The dot-matrix world recipe (hand-simplified polygons, `DD.geoDots`, orthographic projection, land-dot size, lit-land buckets) is in `reference.md`.

## 4. Characters and objects

There are no characters; the cast is dots, rules, tags and counters. Unit dot: a circle r 18, one dot a round unit (1, 10, 100 million) printed in the legend. A solid bar `DD.bar(ctx, x, baseY, w, value, perPx, col)` is allowed when dots are not people. Dimensions of the bar of dots, tag, hero tag and counter cell, and the stock objects, are in `reference.md`.

## 5. Typography

- Headline: Google Sans Flex 700, 47 px, line-height 1.1, `text-wrap: balance`, ink, two lines max, `vfrey.script.title`, y 206 to 310.
- Kicker and topic: JetBrains Mono 500, 28 px, tracked .08em, caps; rail labels 22 px, mute.
- Labels: mono 500, 28 to 34 px, tracked .05em, caps; hero tags 56 to 58 px; counters 84 px with -0.04em tracking; footer 23 px, max 610 px wide.
- Nothing under 28 px except the footer (23). Mono stays at weight 500 (faux bold smears). Local fallbacks: `Liberation Sans`, `Liberation Mono`.
- Caption plate: ink rectangle x 40 to 1040, y 1336 to 1528, paper text 62 px Google Sans Flex 700, centred, max 4 words and 25 characters per group, the spoken word `#FF7358`; fades out in silences longer than 0.45 s.

## 6. Composition

Captions sit on a plate, never over a subject; vfrey draws them in a band (`--vf-caption-at`, `--vf-caption-h`) and the dot picture runs large, to the bottom edge of the frame around it.

- Safe area x 60 to 1020; the frame grid is in `reference.md`.
- The globe or chart is 70 to 100% of the hero width (R 430 to 640 px); a shrunken corner globe R 160.
- Layers: sphere and graticule; land dots; circle and fills; unit dots; leader lines; labels (DOM) on top. Depth: only dot size on the globe.
- Shot types (GLOBE + CIRCLE, ZOOM + LEADER, DOTS ON MAP, BAR OF DOTS, ROWS) are in `reference.md`.

## 7. Motion

- Smooth and continuous; every beat has a camera move, a build or a morph; nothing idles.
- Easing is in `reference.md`: `power2.inOut` or `power3.inOut` for spins and camera, `none` for pours.
- Counters start 0.05 s before the number is spoken; dot regroups start 0.25 s before the sentence they belong to.
- Camera: spin (`lon0`), push-in (`R`), shrink-to-corner; leave 20 px between the lowest chart row and a small globe. The rail fills with time; a slow `lon0` drift of 2 to 4 degrees while holding.
- Durations and the regroup recipe are in `reference.md`.
- Camera and shots: the vfrey-motion rig (`vfrey/motion.js`) fits inside these rules as pushes, pulls and trucks on the globe and charts; its cuts, whip and shake are off here.
- Forbidden: cuts, fades between pictures, bounce or elastic easing, shaking, spinning faster than 40 degrees per second, 3D tilts, particle sparkle.

## 8. Transitions

There are no cuts. The allowed transitions:
1. Role change (default): the same dots move to the next layout (`S.L` 1 to 2 to 3), 1.2 to 1.7 s.
2. Camera morph: spin, push-in or shrink-to-corner while labels fade out (0.3 s) and in.
3. Fill and unfill: a circle's tint fills land dots over 1.6 s; a ghost dashed circle (`setLineDash [16, 12]`, mute) marks the old value.
Forbidden: fades to another picture, wipes, slides, zoom blurs, a page flip.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). The bed: 96 bpm sine pad and a soft arpeggio, accents at cues; volume -14, duck on. `make-bed.py` next to this file writes it with `python3` and `ffmpeg` only.

1. Make the video once without music so `vfrey/timing.json` holds the voice times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then: `python3 "$(npx vfrey styles path data-story)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey data story style, ffmpeg)", "volume": -14, "duck": true}` and render again with `--rerender`.

No `python3` on the machine: leave `music` out, say so, install nothing.

## 10. Shot plan template (32 to 38 s)

The chapter table is in `reference.md`. 4 to 6 lines; `lineGap` 0.25 to 0.4.

## 11. Reference frames

Saved in the package folder, not installed.
- `ref-1.jpg`: opening globe (rail, headline, red circle, empty scoreboard dashes).
- `ref-2.jpg`: zoom with a radius label (tint fill, radius line with tag).
- `ref-3.jpg`: unit dots on the map (paper rings, legend, counters filling).
- `ref-4.jpg`: dots regrouped into a bar (4 x 20 grid, corner globe).

## 12. Reference implementation

`starter.html` is a working scene. Replace `INPUTS` (value and source for every number), kicker, topic, tag text, labels, the circle's `CENTRE` and radius, and cue each chapter to a script line or word (`lineAt(i)`, or `at("word")` from `helpers.md`). Check with `npx vfrey render --scene scenes/<idea> --script scripts/<idea>.json --frame 6 out.png`.

## 13. Do and Don't, and the final checklist

Do:
1. Do list every number with its source before coding, and compute displayed values in the scene.
2. Do keep mono at weight 500 and every label at 28 px or more, with 20 px between a label and its big value.
3. Do centre wide labels on their anchor (`translate(-50%,0)`).
4. Do retime words to the true speech segments if the voice is off (see pitfalls).
5. Do use a timeline-level `onUpdate` plus `vfrey.onFrame`.

Don't:
1. Don't use a second accent, gradients, shadows or 3D.
2. Don't colour land dots as if they were data (they show where land is).
3. Don't cut between pictures.
4. Don't type a number the scene can compute.
5. Don't claim precision a simplified outline does not have.
6. Don't use pie charts or 3D bars.
7. Don't put text under 28 px (except the footer at 23).
8. Don't use faux-bold mono.
9. Don't let a label hang off the frame edge.
10. Don't use a clock tween's `onUpdate`.
11. Don't leave a beat with no motion.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- [ ] Paper ground and exactly one accent colour in every tile; rail, two-line headline and 4 px rule.
- [ ] A dot picture fills 70 to 100% of the hero width; the same dots appear in successive tiles in new roles (no cuts).
- [ ] A leader-line tag with a red left border; legend and source footer.
- [ ] Caption plate in the same box, ink with paper text, current word light red; scoreboard fills in as numbers are spoken.
- [ ] Every printed number is true, sourced and rounded as the source rounds, and matches the number the voice says.

## Pitfalls

- A label block above a dot chart needs its full height (about 110 px) clear of the first dot row; the renderer does not flag it.
- Call `draw` from `vfrey.onFrame` as well as the timeline's `onUpdate`, not from a clock tween (it paints stale state when seeking).
- A `captions.style` in the script beats the scene's: set both to `color`.
- Timing drift of captions or counters: recipe in `reference.md`.
- Dots on a map show where land is, not people or density: do not colour them as data.
