---
name: vfrey-style-vintage-newspaper
description: "Use when the chosen video style is Vintage newspaper (vfrey-style-vintage-newspaper), or the person asks for an old newspaper, letterpress, engraving, broadsheet, 'extra edition' or 19th-century print look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: a yellowed front page with stamped-in headlines, line-hatch engravings that move inside their frames, one spot red, page turns, a printed caption strip, full-frame layout around the caption band and a generated waltz bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Vintage newspaper
  style-summary: A yellowed old newspaper page where headlines are stamped in and the engraved pictures come alive, story by story.
  style-best-for: strange-but-true history, true crime, science and discovery, news explainers, on-this-day stories
  style-poster: vintage-newspaper.jpg
  style-preview: vintage-newspaper.mp4
---

<!-- style-bible: v2 -->

# Video style: Vintage newspaper

This is an art-direction bible for one look. Start every scene from `starter.html` next to this file (section 12): `npx vfrey styles start vintage-newspaper scenes/<idea>` creates the folder with it as `index.html` and any script it needs, then replace the masthead name and the PLACEHOLDER text and redraw the engravings; keep the page engine. The script, voice and facts are yours; `scenes/craft.md` in the vfrey skill still holds. `helpers.md` holds the toolkit and `make-bed.py` is the sound script. Read `reference.md` (shot types, shot plan, timings, pattern sizes, extra engravings) before you write scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words and numbers are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one. Replace each with words and figures from your script, or remove it. vfrey rejects the scene (`frames.starter-text`) with all leftovers named, so check that list first. The `vfrey-keep` comment names the style's own chrome, which may stay.

## Plan before coding

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look, and the signature traits

A 19th-century broadsheet front page, full bleed in 9:16: a condensed Victorian masthead, press-stamped headlines in capitals with one word in spot red, and an engraving drawn only with line hatching that stays alive inside its frame. Each story beat is one page of the same yellowed paper; the red is printed slightly out of register, and the caption is a printed strip.

1. Aged paper `#e9dbb0` with a brown vignette, a vertical and a horizontal fold crease, speckle and fibres.
2. Playfair Display 900 capitals for masthead and headlines, squeezed to `scaleX(.82)` to read as a condensed face.
3. Exactly one spot colour (red `#c63a22`), printed with a 5 to 6 px offset from the ink.
4. A double-ruled engraving frame, 960 px wide, of hatch patterns, halftone dots and solid ink with a thin paper rim: no outlines-only art, no greys, no gradients except as masks.
5. A masthead (front page) with a dateline and "ONE CENT" ears, or a slim running header; greeked body text in three columns to the bottom edge.
6. A printed-strip caption plate (cream, 5 px ink border, hard offset shadow) with a red "WIRE NEWS" tab.
7. Every headline word lands like a type slug (scale 1.3 to 1, blur 5 to 0 px, a thump of the page), with ink-rough edges.
8. Page changes by page turn, sheet stack or ink flood; never a fade.
9. Always-on motion inside the frame (corona, stars, sparks, flares).

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| paper | `#e9dbb0` (radial `#efe2b8` to `#dcc994`) | page ground |
| plate | `#f1e5bd` | caption strip, labels, stamp backing |
| ink | `#21170f` | all type, hatching, rules (never pure black) |
| spot red | `#c63a22` | one word per headline, halftone glows, stamps, tab |
| dark ground | `#1b120a` | ink-flood layer, dark engraving grounds |
| paper light | `#f6ecc8` | lamp and sun glow stops |

Ratios per frame: paper tones 55 to 65%, ink 25 to 35%, red at most 8% (halftone dots, one headline word, one tab, one stamp). Dark engraving grounds are ink; light marks on them are paper colour. Never use blue, green, grey `#888`, a second spot colour, photographs, or pure white/black. Overlay: `#paperfx` (speckle, fibre and blotch turbulence, `mix-blend-mode: multiply`, opacity .7) and `#yellow` (crease lines `rgba(70,40,5,.16)` / `.12`, radial brown vignette to `rgba(140,80,15,.42)`) above everything but the caption plate.

## 3. Shapes and line

- Rules: page edge 7 px with a 2.5 px companion; engraving frame 6 and 2 px, 9 px apart; column rules 2 px; hairlines 1.6 px.
- Hatch patterns, tone masks and the `hatch` helper (hidden svg, code in `helpers.md`; sizes in `reference.md`).
- Corners: square. Solid forms (rooftops, silhouettes, jars) are ink with a 1.4 to 2.6 px paper rim stroke; mid tones are diagonal hatch (`dA`, cross-hatched with `dB`); light faces are paper with `hB` along one side.
- Light from the upper left; shadow hatch on the lower right of every form; suns and lamps are a paper disc with radial hairlines and a corona. Headlines go through `roughK`, decks and stamps through `rough`; static filters on small areas only.
- Misregistration: the red element is `mix-blend-mode: multiply` and the ink copy is offset 5 px: `text-shadow: 6px 5px 0 rgba(198,58,34,.45)` on headline words. Never duplicate a text node for this (text-overlap check).

## 4. Characters and objects

Everything in an engraving is solids, hatch and halftone in a local 960 x H space: a silhouette in ink or paper with a rim, two hatch patterns on its shadow side, one red halftone cluster at most. Figures are bust-style (oval head r 112 x 150, hair as an ink cap, two dot eyes, a single line mouth, a red halftone cheek, an ink coat with a paper collar); hands are never drawn; crowds are rows of ink heads. Head one fifth of figure height; keep detail low: a form reads by its silhouette at phone size.

Stock engravings in `starter.html`: a sun/lamp with corona over rooftops (`city`), a portrait bust in an oval, a jar on a shelf with a spot-red label, plus `star4`, `spark`, `zig`, `palm`, `greek`, `frameRect`. More in `reference.md`.

## 5. Typography

- Font: Playfair Display only (shipped); local fallback `Georgia, "Times New Roman", serif`. Mono and sans are not used.
- Masthead: 900, 206 px, `scaleX(.8)`, letter-spacing -2 px, a fictional paper name (never a real paper), width at most 15 letters at that size; ears 17 to 22 px 700 caps. Dateline: 700, 24 px, letter-spacing .2em, caps, obviously fictional issue numbers.
- Running header: 900, 50 px, letter-spacing .34em, between double rules (y 26 to 136).
- Headlines: 900 caps, two lines, `scaleX(.82)`, font-size per line (about 0.59 em per capital after the squeeze: 15 letters at 104 px, 9 at 150 px, 960 px wide), `line-height .96`, one word in red.
- Deck: italic 500, 34 px, with a red 800 caps kicker "EXTRA" at 26 px. Labels and tags: 800, 25 px, letter-spacing .16em, caps.
- Caption plate: cream `#f1e5bd`, 972 x 222 px at left 54, top 1436 (CSS in `helpers.md`). Text: `vfrey.captions("#captions", { style: "color", font: '"Playfair Display"', size: 64, color: ink, highlight: red, maxWords: 4, maxChars: 24 })`, `#captions` at top 1462, height 170, weight 800, spoken word red.

## 6. Composition

Captions sit on a plate (the printed strip), never over a subject; vfrey draws them in a band (`--vf-caption-at`) and the large engraving runs behind it.

- Page anatomy (1080 x 1920, identical on every page so captions never move): front page: masthead y 44 to 284, dateline y 284, headline from y 340, engraving y 690 to 1400. Other pages: running header y 26 to 136, headline from y 150 (two lines of 104 to 150 px), engraving y 520 to 1400. Caption strip y 1436 to 1658. Columns y 1688 to 1920.
- Art to the frame edge (no empty ground inside the frame). Frame 960 px centred; columns at x 40, 372, 706 (312 px each). The engraving is 37 to 46% of the frame height; its subject fills 50 to 70% of the frame width. Stacked sheets cast `0 -40px 70px rgba(30,15,0,.55)`.
- Shot types (front page, story page, stamp page, portrait, ink flood, map) are drawn in `reference.md`.

## 7. Motion

- Feel: every headline word lands as a discrete slug; idle loops are slow and sine-eased.
- Easing: headline word `power3.in`; frame reveal `power2.inOut`; stamp `power4.in`; thump `elastic.out(1, .35)`; sparks `back.out(2)`; idle `sine.inOut`. Durations are in `reference.md`.
- Holds: start the headline and the frame reveal with the transition, not after it; a page is never empty.
- Camera (`.cam`, slow): front page starts at scale 1.14 on the masthead and pulls out over 3.6 s; other pages alternate pull-out, push-in and drift; `.thump` moves only in y (it is the impact shake, 0.25 s at most; a whip is a page slam with `blur: 0`). Camera and shots: use the vfrey-motion rig (`vfrey/motion.js`) inside these rules. Ambient motion: `reference.md`.
- Forbidden: both camera and thump on one element, infinite repeats (use `repeat: ceil(D / dur) + 1`), animating big filtered areas, fades between pages, motion that outlasts the page.

## 8. Transitions

Three, each starting 0.8 s before the next line (code in `helpers.md`):
- Page turn: the outgoing page swings on its left edge (`rotationY` 0 to -118, 0.85 s, `power2.in`, stage `perspective: 2600px`) with a shade; the next page eases from scale 1.05 to 1.
- Sheet stack (0.8 s): the next page enters `yPercent 102` to 0 with `rotation 2.6` to 0 (origin 50% 100%, `power3.out`); the old page scales to .955 and darkens.
- Ink flood (1.0 s): two 3840 px tall ragged-edged layers (red leads, black 0.14 s behind) rise `y 0` to -5760 with `power2.inOut`; swap pages at 0.5 s; reset the layers after.

Forbidden: cross-fade, zoom, any wipe that is not ink, a transition over 1.1 s.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (`music.md`). `make-bed.py` writes an A-minor waltz at 84 bpm plus accents synced to the scene (per headline word, page turns, flood, sparks, flash, stamps). Mix: `volume -12`, `duck: true`.

1. Make the video once without music.
2. Write `scenes/<idea>/cues.json` (the format is at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path vintage-newspaper)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey vintage newspaper style)", "volume": -12, "duck": true}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes a bed with no accents. No `python3` on the machine: leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan

38 to 40 s, 7 lines. Pace: as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice); keep the page moving through the gap (Kokoro af_fenrir suits news). The beat table (front page hook, portrait, story pages, map, stamp-page payoff, with the transition into each) is in `reference.md`.

## 11. Reference frames

Look before drawing (not installed into projects): `ref-1.jpg` front page; `ref-2.jpg` story page; `ref-3.jpg` map engraving; `ref-4.jpg` closing page with a sourced figure label.

## 12. Reference implementation

`starter.html` is a working three-page film (front page with sun and rooftops, portrait page, object page with a stamp) with the whole engine and the caption strip. Replace the masthead name and each PLACEHOLDER, redraw `ART[n]` per beat, edit `PAGES`. Keep `data-composition-id="main" data-start="0"` on `#root`. Check a frame with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 3 out.png`.

## 13. Do / Don't, and the final checklist

Do:
1. Do draw every engraving with hatch, halftone and solid ink only, with exactly one spot colour offset 5 px from the ink.
2. Do squeeze headlines to `scaleX(.82)` and fit by font size per line.
3. Do keep the caption strip, masthead zone and columns at the same positions on every page.
4. Do reveal headline and frame as the transition starts.
5. Do put an outer static `<g transform>` and an inner animated `<g>` with `svgOrigin: "0 0"` on every moving group.
6. Do use finite repeats: `Math.ceil(D / dur) + 1`.
7. Do keep a fictional masthead name and obviously fictional issue numbers.
8. Do source every on-screen fact, and mark a speculation with a stamp.
9. Do thump the page on every second headline word and on each stamp.

Don't:
1. Don't use any colour besides ink, paper tones and the one red.
2. Don't use a real newspaper's name, logo or layout.
3. Don't duplicate a text node for the offset print (use `text-shadow` or `drop-shadow`).
4. Don't filter big animated areas; filter headlines and stamps only.
5. Don't put both camera and thump on one element.
6. Don't leave a page empty for a beat.
7. Don't cross-fade between pages.
8. Don't draw a prop across the subject: keep props beside it.
9. Don't use fine comb-like lines for sky effects: thin (2.2 to 3.6 px), 150+ lines, smooth lengths.
10. Don't put art or stamps over the caption strip.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- Yellowed, creased paper; fictional masthead; squeezed capitals with one offset red word; engraving only hatch, halftone and ink; red under 8%?
- Cream caption strip with a red tab in the same place on every page; columns to the bottom edge; something alive in every engraving; only the three transitions; every label sourced, speculation stamped?
- Numbers: every number on screen matches the number the voice says (digits, units, rounding), read against the script?

## Pitfalls

- `data-composition-id="main" data-start="0"` must be on `#root` or vfrey says there is nothing to render.
- `svgOrigin` is in the parent's coordinate space: put position on an outer `<g transform>`.
- Full-frame grain makes the raw render about 24 Mbps (`frames.bitrate`): keep `#paperfx` at .7 or lower.
- A tween's `onUpdate` does not run when the renderer seeks: use `tl.set` per frame or `vfrey.onFrame` for attribute-driven art.
