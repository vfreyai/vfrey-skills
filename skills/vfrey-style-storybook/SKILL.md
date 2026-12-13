---
name: vfrey-style-storybook
description: "Use when the chosen video style is Storybook watercolour (vfrey-style-storybook), or the person asks for a picture-book, hand-painted, watercolour, fable, bedtime-story or fairy-tale look. Teaches how to paint, compose, animate and score that look in a vfrey HTML scene, for any topic: SVG wash and ink filters, paper grain, page-turn transitions, a torn paper caption strip around vfrey's caption band, and a generated lullaby bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Storybook watercolour
  style-summary: A hand-painted picture book with soft watercolour pages that turn, a paper caption strip and a gentle lullaby.
  style-best-for: bedtime stories, fables, kids' education, folk tales, nature, cosy history
  style-poster: storybook.jpg
  style-preview: storybook.mp4
---

<!-- style-bible: v2 -->

# Video style: Storybook watercolour

This is an art-direction bible for one look. Start every scene from `starter.html` next to this file (section 12): `npx vfrey styles start storybook scenes/<idea>` creates the folder with it as `index.html` and any script it needs, then replace the PLACEHOLDER headings, swap the bird for the topic's character and keep the engine. The script, voice and facts are yours. The vfrey skill's `scenes/craft.md` still holds for everything not said here. `helpers.md` holds the drawing library code and `make-bed.py` is the sound script. Read `reference.md` (shot types, shot plan template, motion timings, extra props) before you write the scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words and numbers are the example video's, not yours. The `vfrey-demo` comment in `starter.html` lists every one: "A Title", "A Title and the title", "and the title", "a short subtitle line", "A page title", "plop!", "The moral of the story.", "The moral of", "the story.". Replace each with words and figures from your script, or remove it. vfrey reads the scene before it renders and rejects it (`frames.starter-text`) with all the leftovers named at once, so check this list first.

## Plan before coding

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look, and the signature traits

A hand-painted picture book: each idea is one page in granulated watercolour washes with a slightly misregistered pencil line, inside a rough painted window with a sienna border, on cold-press paper. Pages turn on their left edge, and the words sit on a torn paper strip with washi tape. Calm and warm; nothing is sharp, neon, glossy or perfectly geometric.

1. Paper is never white: `#f6ecd4` with visible grain and short fibres over the whole page.
2. Every shape is a smooth jittery blob (never a perfect circle) filled with a granulated wash with a darker pooled rim.
3. Ink lines are drawn 3 px right and 2 px up from the wash (misregistered pencil), 3.5 to 4.5 px wide, in warm brown `#3b2a22`, never black.
4. A rough painted window (64 px margin), 20 px sienna wash border, thin ink line 26 px outside it, four corner sprigs.
5. Four parallax layers per page: sky, hills, middle with the character, foreground.
6. Sky blooms and clouds; one mood per page (morning, noon, afternoon, dusk, night).
7. The character is built from separate painted parts with a big cream eye, highlighted pupil, rose blush.
8. A hand-lettered italic heading at the top, brushed on left to right.
9. The caption is a torn paper strip (`#fbf3df`) with two translucent washi tapes at opposite corners, y 1318 to 1514, same place on every page.
10. The foreground runs to the bottom edge; flat colour is under 15% of any frame.
11. The page turn about the left edge, with a shade and a cast shadow.
12. Ambient life on every page.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| paper | `#f6ecd4` | page ground, grain base (never white) |
| strip | `#fbf3df` | caption strip |
| ink | `#3b2a22` | pencil lines, lettering |
| ochre | `#e3a84a` | tape, ground, warm washes |
| sun | `#f3c24f` | sun, glints |
| sienna | `#b8643a` | border, tape, cheeks of the earth |
| terracotta | `#d98c5f` | warm accents |
| sage | `#a2b07c` | hills, leaves |
| olive | `#6f8355` | far hills, grass |
| water teal | `#6fb1b3` | water, a sound word (`#2f6f7c` for lettering) |
| rose | `#e8a98f` | blush, flowers |
| dusk plum | `#7a5c86` | night pages |
| indigo (dark character) | `#44415a` with sheen `#9a9fc4` | a dark figure instead of an outline |

Mood skies (stops 0 / .62 / 1): morning `#f6cf8e` to `#fdf1d4`; noon `#f2b27a` to `#fcead0`; overcast `#e8d3c0` to `#faefdb`; dusk `#f5c58a` to `#fcebcc`; night `#7b5a86` to `#f2c8a0` with a cream moon `#fff0cf`. Ratios: warm paper tones 60 to 70%, one hue family per page (greens for land, the page's sky colour), plum only on night pages, teal only for water or a sound word; saturated colour never above 20% of the frame. Never use pure white, black, neon, grey `#888`, or a flat fill without the wash filter.

## 3. Shapes and line

- Shapes: `blob(cx, cy, rx, ry, { n, j, seed })` (n 7 to 10, jitter j .03 to .12) and `cr(points)`.
- Filters (`FILTERS` in `helpers.md`): wash `wc` on a GROUP of big shapes; small wash `wcs` for characters and props; `ink`; `letter`; `round` for captions; blurs `b6`, `b16`, `b34`.
- Ink line: the same path stroked, `translate(3 -2)`, width 3.5 to 4.5 px (2.4 px on pebbles), round caps and joins; a dark character gets a pale sheen stroke `#9a9fc4` at .6 opacity instead of a dark outline.
- Blooms: `b34`-blurred paper-colour ellipses at .3 to .45 opacity. Paper: `makeGrain()` at .9. Window: x 64, y 64, 952 x 1792, radius 22; one filter (`wf`) makes both the mask and the border.
- Light from the sun (upper side); belly and ground rims darker. No hard shadows; contact shadow is a blurred ellipse of ground colour.

## 4. Characters and objects

Build a character as one `<svg>` with each moving part its own `<g id>` so a head turn never re-filters the whole body: tail, legs, body, wing, head (with lower beak or jaw), eye, lid, pupil, brow. Chubby proportions, big cream eye with a highlighted pupil, rose blush, misregistered ink outline (measurements in `reference.md`).

Pivot each part at its joint with `svgOrigin`; `blink(r, t)` scales the lid ellipse 0 to 1 to 0 in .19 s.

Stock props in `starter.html` and `helpers.md`: a bird (`crowSVG`), sun, clouds, hills, ground, foreground tufts and flowers, pebbles, `spark`, motes, distant birds. Contents props (jug, jar) are translucent clay with the liquid clipped to the silhouette. More in `reference.md`.

## 5. Typography

- Font: Playfair Display only (bundled); local fallback `Georgia, "Times New Roman", serif`. Italic 800 for hand-lettered headings, 700 roman for captions.
- Page title: italic 800, 100 to 128 px, `#5a3b2b`, y 132 to 150, `letter` filter; night pages `#fff1d2`. Sound words ("plop!"): italic 800, 62 px, `#2f6f7c`, `letter` filter. First-page title sizes and the fit rule are in `reference.md`.
- Captions: `vfrey.captions("#captions", { style: "color", font: '"Playfair Display"', size: 66, color: "#4a3326", highlight: "#b04a2c", maxWords: 5, maxChars: 30, align: "center" })`, weight 700, `#captions` at left 80, right 80, top 1330, height 176, `justify-content: center !important`, `filter: url(#round)`, word padding 2 / 8 / 6.
- Caption plate: torn paper polygon `#fbf3df`, stroke `#c9a77c`, 1000 x 200 at left 40, top 1318, tape `#e3a84a` top left and `#b8643a` bottom right (code in `helpers.md`). Text never sits on artwork.

## 6. Composition

Captions sit on a plate (the paper strip), never over a subject; vfrey draws them in a band (`--vf-caption-at`) and the large painted page runs behind it.

- Safe area: the window (x 64 to 1016, y 64 to 1856).
- Frame grid: heading band y 100 to 450, subject band y 700 to 1250 (baseline y 1240), caption strip y 1318 to 1518, foreground band y 1520 to 1920. The character is 22 to 28% of the frame height; a hero prop 25 to 40%.
- Layers and parallax factors: sky 0.25, hills 0.55, middle 1, foreground 1.12; zoom the foreground about its own bottom edge (origin y 1850) or it flies off screen.
- Shot types are drawn in `reference.md`.

## 7. Motion

- Feel: calm, smooth, never snappy; one paused GSAP timeline.
- Easing: `power2.inOut` and `sine.inOut` for almost everything, `power2.out` landings, `back.out(2)` small pops, linear only for slow drifts.
- Durations are in `reference.md` (title brush-on is `clip-path: inset(0 100% 0 0)` to `inset(0 -2% 0 0)`).
- Camera: a slow push-in per page (scale 1.2 to 1.35 or 1.42 to 1.75) with the focus point landing at a chosen screen position, parallax by the layer factors; never a pan faster than 40 px a second. The rig adapts: slow pushes, pulls, trucks and a rack focus fit; no whip, shake or punch (calm look); a page may take two framings.
- Ambient motion numbers are in `reference.md`.
- Forbidden: snappy ease-outs on the character, bounces larger than a small pop, infinite repeats (compute finite counts from the page length), `will-change` with zoom (blurry), animated big filters (re-run per frame), text over artwork.

## 8. Transitions

The signature is a PAGE TURN, the only transition: the old page (opaque paper background) rotates `rotationY: 0` to -104 about its left edge (`transform-origin: 0 50%`, parent `perspective: 2800px`, `backface-visibility: hidden`) in 0.8 s `power2.inOut`, starting 0.5 s before the next line, with a `.shade` on the turning page and a `.cast` shadow on the page underneath (code in `helpers.md`). The first page is complete at frame 0 and its title brushes in. Forbidden: dissolves, slides, wipes, zooms between pages.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (`music.md` in the vfrey skill). `make-bed.py` writes a 3/4 lullaby at about 60 bpm. Accents come from cues by spoken word or line (`{"type":"plop","word":"plop"}`): page-turn whisper on every turn, plop or drip, chime for an idea, wing flap, hop, sip, twinkle on glints. Mix: `volume -15`, `duck: false`; vfrey masters to about -14 LUFS.

1. Make the video once without music so `vfrey/timing.json` holds the real word times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path storybook)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey storybook style)", "volume": -15, "duck": false}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes a bed with no cues. No `python3` on the machine: leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan

34 to 40 s, 5 or 6 lines of one or two sentences, paced as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice); put page turns inside the line gaps and keep ambient motion running. The beat table is in `reference.md`.

## 11. Reference frames

Look at these before drawing (package folder, not installed into projects): `ref-1.jpg` opening page; `ref-2.jpg` close-up with a translucent prop; `ref-3.jpg` action page with a sound word; `ref-4.jpg` night closing page (plum mood, moon, cream moral).

## 12. Reference implementation

`starter.html` is a working three-page book (opening, action with a sound word, night closing) with the full engine (`blob`, `cr`, `W`, `I`, grain, window, page builders, the bird rig `crowRig`, `blink`, `flap`, `headTo`, `spark`, `motes`, `camera`, `reveal`, page turns, caption strip). Replace each PLACEHOLDER, redraw the character, edit `buildPage` moods and the page blocks. Keep `data-composition-id` on `#root`. Check a frame with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 3 out.png`.

## 13. Do / Don't, and the final checklist

Do:
1. Do put the wash filter on groups, never on each path.
2. Do offset the ink line by (3, -2) px from the wash.
3. Do use blobs with seeded jitter, never perfect circles.
4. Do paint the foreground to the bottom edge.
5. Do give every page one mood that changes only sky, sun, hills and ground tints.
6. Do keep the caption strip in the same place on every page and never put text on art.
7. Do give every id a per-page prefix.
8. Do compute finite repeat counts from the page length.
9. Do key actions to spoken word times found by text, not by index.
10. Do hold ambient motion through every voice gap and turn the page inside it.

Don't:
1. Don't use white, black, neon or any colour outside the palette.
2. Don't use a crisp vector outline or a flat fill without the wash.
3. Don't use `feMorphology` on small shapes (costly): big washes only.
4. Don't animate filtered elements; animate small parts.
5. Don't zoom the foreground about the wrong origin (use y 1850).
6. Don't cut, fade or slide between pages: page turn only.
7. Don't use `will-change` with zoom.
8. Don't put heading text over the character's head.
9. Don't use a second font.
10. Don't invent facts: a fable or story names its source; science needs a citation.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- Paper: warm with grain and fibres, never white?
- Wash with rims and blooms; offset brown pencil line; painted window with sprigs; four layers, foreground at the bottom edge?
- Character in separate parts; italic heading; torn caption strip, same place, no text on art?
- One sky mood per page, plum night at the end; pages turn on the left edge, nothing else?
- Numbers: every number on screen matches the number the voice says (digits, units, rounding), read against the script?

## Pitfalls

- Filters on animated elements re-run every frame (a 34 s render took about 2.5 minutes).
- Never `will-change` with zoom (blurry).
- vfrey's `frames.text-overlap` warning can fire because hidden pages still hold headings; it is harmless here.
- A tween's `onUpdate` does not run when the renderer seeks: use finite tweens on the paused timeline, and paint attribute-driven art from `vfrey.onFrame`.
