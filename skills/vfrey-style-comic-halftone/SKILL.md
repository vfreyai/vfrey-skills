---
name: vfrey-style-comic-halftone
description: "Use when the chosen video style is Comic halftone (vfrey-style-comic-halftone), or the person asks for a comic book, pop art, halftone, speed-lines or 'panels that smash in' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: ink-outlined panels, halftone dots, off-register print colour, speed lines, impact bursts, hand-lettered sound effects, full-frame layout around the caption band and a generated punchy music bed."
allowed-tools: Bash Read Write
version: 2.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Comic halftone
  style-summary: A comic page that comes alive, with bold ink outlines, dotted shading, panels that smash in and loud sound-effect lettering.
  style-best-for: animal facts, science and how-it-works, sports and action, gaming, product demos, trivia
  style-poster: comic-halftone.jpg
  style-preview: comic-halftone.mp4
---
<!-- style-bible: v2 -->

# Video style: Comic halftone

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, HTML + inline SVG + GSAP, `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds. Start from `starter.html` next to this file (`npx vfrey styles start comic-halftone scenes/<idea>` creates the folder with it as `index.html` and the `comic.js` it loads; without comic.js the render stops with `scene.page-error`): replace the hero, labels, numbers and cues. `helpers.md` has the page and choreography; the music script is `make-bed.py`; `reference.md` holds the recipes (read it before you write scenes). Characters are original: never a known comic character, logo or trade dress.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words and numbers are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: "PLACEHOLDER LABEL!", "50", "ZIP!", "KRAK!", "1,000", "TIMES PLACEHOLDER". Replace each with words and figures from your script, or remove it. vfrey rejects the scene (`frames.starter-text`) before rendering, naming all leftovers.

## Limits: when to use it, when not

- Use it for subjects with a punchline or a force: animal facts, how something works, a record, a sports moment, trivia, a busted myth.
- Not for solemn, sad or moody subjects, long detailed explanations (panels carry a few words each) or realism. Dense tables and fine charts do not survive the dots; a gauge, a counter or a bar does.

## Plan before coding

1. Pick the hero (one original character or object) and the thing it acts on. Plan one hero beat (the strike, the reveal, the number) for the slow-motion freeze.
2. Split the script into 5 to 8 pages, one per line (a page never spans several lines). A page is one or two big panels above the caption plate and one to three smaller below it, each its own ground colour. Plan at least one gauge, counter or trace for a number.
3. Per page: a sound word (`ZIP!`, `KRAK!`: short, invented, capitals) and at most two label boxes of 4 words.
4. Numbers and claims: only what you can cite; a diagram that is not data is labelled an illustration or carries no figures.
5. Script pace: 6 lines for 35 seconds, as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice); sound effects fill the gaps. The voice is the person's setting: suggest a voice, never switch it.

The three rules every vfrey style follows (`frames.still` fails an 8-second hold, `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences, and the signature traits

A comic-book page that moves: inked outlines, off-register colour, halftone shading, pages shoved out by slamming panels, lettered sound effects and bursts on every beat, one slow-motion freeze. Cream paper, loud print inks only.

Signature traits (each checkable on a frame):
1. Cream `#F4E7C5` margins (36 px) around slanted panels with 13 px ink borders and 11 to 13 px hard shadows.
2. Every object: colour fill shifted (5, 4) off register under a 7 px un-shifted ink outline.
3. Halftone dots (9 to 26 px pitch, rotated 15 to 45 degrees) for every gradient and shade; no smooth gradients.
4. A different dot-gradient ground colour per page.
5. A jagged burst (yellow with a red inner burst) carrying a number or word.
6. Sound-effect lettering in three layers (ink extrusion, colour fill with stroke, white dots), skewed -7 degrees, each letter rotated and offset.
7. Radial speed lines, tapered ink triangles on yellow or red.
8. A yellow red-dotted caption plate rotated -0.5 degrees, fixed all film.
9. Label boxes angled -2 to -4 degrees.
10. A gauge, counter or trace for a number, ending with a 1.8 degree jitter.
11. A white flash and a decaying shake on every impact; a 2 to 3 frame smear on fast limbs.
12. Paper grain over everything (multiply, opacity .25) plus a 9 px ink dot grid at .06.

## 2. Palette

| Role | Hex | Use |
| --- | --- | --- |
| Ink | `#16111C` | outlines, shadows, small dots, text on yellow |
| Paper | `#F4E7C5` (grain tile `#F7EBCB`) | page margins |
| Red | `#E8272F` | bursts, impact grounds, highlight chip |
| Yellow | `#FFD11A` | caption plate, labels, bursts |
| Cyan | `#18B2E8` | sky and water grounds |
| Blue | `#1658C6` | dot gradients, shadows on cyan |
| Navy | `#0F2F7C` | night and gauge grounds |
| Magenta | `#E8368F` | a ground, SFX fill |
| Orange | `#FF8A1F` | limbs, ground dots |
| White | `#FFFBEF` | highlights, gauge faces |
| Hero accent | one hue (e.g. green `#2FBF62`, dots `#127A3E`) | the hero only |

- Ratios: paper margins 6 to 10%; one ground colour per panel; ink 15 to 25%; red plus yellow 25 to 45%; the hero accent only on the hero.
- A brand colour replaces yellow or red, never the ink.
- Never: smooth gradients, drop shadows other than the hard offset, pure black `#000`, more than one hero accent, a pastel or desaturated colour.

## 3. Shapes and line

- Strokes at 1080x1920: object outline 7 px (8 to 10 px on a hero); panel border 13 px; hard shadow offsets 11 to 13 px; `LN` lines are `w + 7` ink under `w` colour; box border 7 px, shadow 9 x 11 px.
- Panels slanted (one polygon edge off by 1.5 to 7%); boxes square; characters of rounded rects (`RR`) and ellipses (`E`), round joins and caps.
- Print effect: `P(d, fill, {sw, off:[5,4], shade, sr})` draws the fill shifted `off`, an optional halftone clipped to the shape, then the ink outline.
- Flat inks; shadows are always hard ink offsets.

## 4. Characters and objects

How a hero is constructed (original, never a known character):
- Shading: `shade: "dkH"` (hero dots) clipped to the lower part; never a gradient.
- Body, eyes, limbs and smear, the minimal recipe and the stock props are in `reference.md`.

## 5. Typography

- Sound effects and big numbers: Titan One, 150 to 230 px for a hero SFX, 60 to 120 px for a number in a burst; fill red, yellow or cyan with a stroke `0.17 * size` ink (paint-order stroke), extrusion stroke `0.3 * size`; skewX -7, rotation -10 to 10.
- Labels: Baloo 2 800, uppercase, `letter-spacing: 1px`, 46 to 62 px in boxes, 30 to 40 px tags, 24 px sub-lines.
- Captions: `vfrey.captions("#captions", { style: "box", size: 66, color: INK, highlight: RED, highlightText: "#FFFBEF", font: '"Baloo 2"', maxWords: 3 })`, uppercase, centred on the plate.
- Caption plate: yellow `#FFD11A`, 9 px ink border, 13 px hard shadow, red dots at 22 px with a yellow fade, at `--vf-safe-left` / `--vf-caption-at` / `--vf-caption-h`, max 2 lines, the spoken word on a red chip.
- Fallback `"Arial Black"`, `Impact`. Set SVG `font-family` through CSS classes (`text.bl`).

## 6. Composition

Captions sit on a plate, never over a subject; vfrey draws them in a band (`--vf-caption-at`) and the art runs large, to the bottom edge of the frame around it.

- Paper margin 36 px; keep text out of the top 200 units.
- Grid (1080x1920): row A y 64 to 1290, caption plate y 1322 to 1528, row B y 1564 to 1882 (`ROW_A` and `ROW_B` in `comic.js` follow the caption band).
- Hero 40 to 70% of panel width, 35 to 55% of its height; a hero wider than the panel is cropped by its edge rather than shrunk.
- Layers back to front: ground and dots, ground strip, hero, speed lines, burst and lettering, labels, panel border. No perspective.

Shot types and the shot plan are in `reference.md`.

## 7. Motion

- Snappy and punchy; everything is a pure function of time through one ticker (`vfrey.onFrame`).
- Panels slam in from off-screen with `back.out`, the old page shoved out the opposite way; gauges end on a number you can cite. Timings are in `reference.md`, code in `helpers.md`.
- Impacts: a white flash (`set` opacity then `to` 0 in 0.2 s; never `fromTo` on a shared overlay), decaying alternating x/y shake on the panel's `sk-` group (7 to 9 keyframes, 0.5 s), a hit-stop shove of the hero (-60 px in 0.14 s, back in 0.7 s), a 0.25 s hit-stop.
- Camera and shots: use the vfrey-motion rig (`vfrey/motion.js`) inside these rules (its whip runs with `blur: 0`; the impact shake is the `sk-` shake above).
- Cue everything from `vfrey.timing.words` (found by text with `anchors`) or line starts, never hard-coded seconds.
- Forbidden: fades and dissolves, smooth easing on hits (use `back.out`, `expo.out`, `elastic.out`), gradients, a page that does not slam, a flash through `fromTo`.

## 8. Transitions

1. Conveyor slam (the only page transition): new panels enter from alternating sides (l / r / t / b) while the old page is shoved out the opposite way; 0.28 to 0.36 s, starting 0.1 s before the page's word.
2. White flash on impacts (opacity .9 to 1, back to 0 in 0.2 s `power2.out`).
3. In-page changes: a burst scales over the panel from the impact point.
Never fade, never crossfade, never a page flip.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). The bed is pure-Python synthesis at 126 bpm, accents on word times, mixed hotter because vfrey ducks the bed under the voice. `make-bed.py` needs only `python3` and `ffmpeg`.

1. Make the video once without music so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` (the format is at the top of `make-bed.py`), then: `python3 "$(npx vfrey styles path comic-halftone)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.mp3`
3. Add to the script: `"music": {"file": "music/<idea>-bed.mp3", "source": "generated:make-bed.py (vfrey comic halftone style)", "volume": -14, "duck": true}` and render again with `--rerender`.

No `python3` on the machine: leave `music` out, say so, install nothing.

## 10. Shot plan template (32 to 36 s, 5 to 8 pages)

`reference.md` holds the six-beat table (hook, fact, wind-up, hit, numbers, payoff). `lineGap` 0.25 to 0.4.

## 11. Reference frames

Saved in the package folder, not installed: look at them before drawing.
- `ref-1.jpg`: opening hero page (off-register hero, red burst with a number, label box, pink SFX).
- `ref-2.jpg`: impact page (radial lines on a yellow burst, cream SFX, limb smear).
- `ref-3.jpg`: the freeze ("KRAK!" breaking the panel edge, "SLOW-MO" tag).
- `ref-4.jpg`: number page (dot ground, cream stopwatch, angled label box).

## 12. Reference implementation

`starter.html` (with `comic.js`) is a working two-page film. Replace `hero()` and the placeholders, cue each page to a script line, then check with `npx vfrey render --scene scenes/<idea> --script scripts/<idea>.json --frame 3 out.png`.

## 13. Do and Don't, and the final checklist

Do:
1. Do print every object with `P` and use halftone dots for every shade and gradient.
2. Do slam pages in from alternating sides and shove the old page out.
3. Do flash, shake and hit-stop on impacts, with the flash via `set` and `to`.
4. Do split `sk-<panel>` (shake) from `in-<panel>` (push).
5. Do keep text in row B out of the top 200 units.
6. Do end a gauge with a 1.8 degree jitter and cite every number.
7. Do cue from word times found by text.
8. Do keep paper grain at .25 or lower.

Don't:
1. Don't use smooth gradients or soft shadows.
2. Don't fade between pages.
3. Don't use a known comic character, logo or trade dress.
4. Don't add a third font.
5. Don't put a transform attribute on a group GSAP animates (wrap it).
6. Don't use `fromTo` on a shared overlay such as the flash.
7. Don't leave a panel without ground, dots and a subject.
8. Don't shrink a hero wider than its panel; crop it.
9. Don't invent numbers; label non-data diagrams as illustrations.
10. Don't use pastel or desaturated colours.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- [ ] Cream margins and slanted ink-bordered panels with hard shadows in every tile; every object inked with the fill off register.
- [ ] Halftone dots on every shade; no smooth gradient anywhere; a different ground colour on successive pages.
- [ ] A jagged burst with a number, an SFX in layered lettering, a radial speed-line fan.
- [ ] The yellow caption plate in the same place.
- [ ] A gauge, counter or trace for the key number.
- [ ] Original hero, accent colour only on it; nothing in the top 200 units.
- [ ] Paper grain visible, file under about 12 Mbps (no `frames.bitrate` warning).
- [ ] Every number on screen matches the number the voice says (digits, units and rounding); read the contact sheet against the script.

## Pitfalls

- Never put a `transform` attribute on a group GSAP animates; wrap it in a parent `<g>` that carries the position.
- Paper grain at opacity 0.4 made a 53 MB, 12.6 Mbps file and a `frames.bitrate` warning. Keep the grain at about 0.25 or lower and the dot grid at 0.06.
- Stills before the first full render use estimated word times: re-check after the voice exists.
- Low disk fails the render with "Low disk space" part way: free space and run again.
