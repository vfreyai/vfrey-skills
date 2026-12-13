---
name: vfrey-style-terminal
description: "Use when the chosen video style is Terminal / ASCII (vfrey-style-terminal), or the person asks for a hacker-terminal, ASCII, retro CRT, command-line or green-screen look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: one canvas of monospace cells, typed commands, block-letter numbers, tmux-style panes, CRT glow and scanlines, a voice pane at vfrey's caption band, and a cue sheet shared with the generated sound."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Terminal / ASCII
  style-summary: A glowing old-school computer screen where everything is typed and drawn from text characters.
  style-best-for: coding, cyber-security, developer tips, maths and numbers, tech explainers, how it works
  style-poster: terminal.jpg
  style-preview: terminal.mp4
---

<!-- style-bible: v2 -->

# Video style: Terminal / ASCII

This is an art-direction bible for one look. Start every scene from `starter.html` next to this file (section 12): `npx vfrey styles start terminal scenes/<idea>` creates the folder with it as `index.html`; replace the PLACEHOLDER text and the three screens, keep the engine. The script, voice and facts are yours; `scenes/craft.md` in the vfrey skill still holds. Helpers are in `helpers.md`; `make-bed.py` reads the same cue sheet as the picture (inline as `window.CUES`; no `cues.js` file; section 9). Read `reference.md` (shot types, plans, timings, caption pane, props) before you write scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words and numbers are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one . Replace each with words and figures from your script, or remove it; every figure on screen must be one the voice says (`frames.numbers`). vfrey rejects the scene (`frames.starter-text`) with all leftovers named, check that list first. The `vfrey-keep` comment names chrome that may stay.

## Plan before coding

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next. `frames.numbers` compares values, not spelling, so `1,000,000` on screen matches "one million" in the voice; numbers over 10 must be said, numbers up to 10 only when they count something (`4 items`), and bare step or list markers (`2/3`), clock times (`00:04`) and the style's own chrome (the `vfrey-keep` list) are not compared.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look, and the signature traits

A phosphor-green CRT text screen: one 1080 x 1920 canvas of 52 monospace columns, every object made of characters, lit like a real tube. If it is not a character cell, a block glyph or a dither, it does not belong.

1. One canvas, one monospace grid: base cell 20 x 40 px, 52 columns, text always snaps to cells (scale 1, 1.25, 1.5, 2); JetBrains Mono for all Latin text, box lines and block glyphs drawn as rectangles so frames join. Other writing systems need the Noto stack behind it (section 5).
2. Five greens plus one alert red.
3. A tab bar (row 1, active tab inverse) and a typed `$ command` at row 2.6 of every scene.
4. A hero object 25 to 40 cells wide built from block glyphs and dither (padlock, key, dice, framed list) with one secondary animation.
5. Block-letter numbers from a 5 x 7 pixel font, one-cell drop shadow, flash plus boom when they land.
6. The voice pane from row 32 (`>` prompt, typed words, current word underlined) and a system pane (log tail, level meter, status line).
7. Scramble-and-resolve text (`scram`) for every reveal; progress bars of `█` over a `░` track.
8. Scene changes are terminal operations (`clear`, `scroll`, `split`), never fades.

## 2. Palette

| Role | Key | Hex | Use |
|---|---|---|---|
| ground | `bg` | `#020805` | canvas fill |
| ghost | `k` | `#0b5c2c` | unlit tracks, digit shadows, rain tail, quiet borders |
| dim | `d` | `#149246` | secondary text, borders, labels |
| main | `g` | `#2ee872` | body text, filled bars, active borders, cursor |
| hot | `h` | `#d6ffe4` | the thing to read: command, headline number, active word, flash |
| alert | `r` | `#ff5038` | a loss, breach or wrong answer: once or twice per film |
| alert dark | `rd` | `#8f2417` | track and shadow of the alert |

Ratios per frame: ground at least 70%, `k` + `d` about 12%, `g` about 12%, `h` at most 5% (only the one thing to read), `r` at most 6% and only on the alert beat. Glow behind the text: `rgba(22,80,44,.30)` at 42% of the height, radius 1250 px. Amber is a valid swap only if all five greens change together (`#0c0602`, `#6a3a08`, `#c27a10`, `#ffb02e`, `#fff0cf`); `brand.json` wins if set. Never use blue, purple, white `#fff`, a second hue, gradients on glyphs or any colour outside this table.

## 3. Shapes and line

- Grid: X0 = 20, CW = 20, CH = 40, COLS = 52, rows 0 to 45: 0 to 2 tab bar, 2.4 to 32 scene area, 32 to 38 voice pane, 38 to 46 system pane and status line.
- Box lines: thin 3 px at scale 1, heavy `━ ┃ ┏` 7 px. Corners are square, never rounded (the screen edge alone is rounded: `border-radius: 5.5% / 3.2%`). Block glyphs are full-cell rectangles; dither is a 4 x 8 dot grid per cell.
- CRT finish: code in `helpers.md`, numbers in `reference.md`.
- DOM overlays above the canvas: scanlines `repeating-linear-gradient(180deg, transparent 0 2px, rgba(0,0,0,.26) 3px 4px)` (alpha never above .26), vignette `inset 0 0 90px 30px rgba(0,0,0,.72), inset 0 0 260px 60px rgba(0,0,0,.38)`, a 6 px `#050807` inner frame, and a faint top-left glare `rgba(190,255,215,.055)`.
- No light direction: depth is a one-cell drop shadow in `k` on block numbers, and the bloom.
- Bloom is the render cost: exactly two blur passes, never a third.

## 4. Characters and objects

Everything is rows of characters; a figure's edge is the glyph edge. The hero is 20 to 36 cells wide and 10 to 16 rows tall at scale 1.25 to 1.5. Shade with `░ ▒ ▓` and a moving sheen (formula in `reference.md`).

Stock props (all in `starter.html`): padlock with an opening shackle (20 x 12 cells, `lock`), key (4 rows, `KEY`), dice with pip dots (9 x 5 cells, `die`), framed scrolling list, progress bar (`bar`), block-digit number (`big`), character rain (`rain`), level meter and log tail (`chrome`). More in `reference.md`.

## 5. Typography

- Font: JetBrains Mono 500 for the commands, numbers and chrome, always in Latin. For the person's words in another script (the voice pane, a label) end the stack as `captions.md` says (`"JetBrains Mono", "Noto Sans Arabic", "Noto Sans Hebrew", "Noto Sans Bengali", "Noto Sans Thai", "Noto Sans JP", monospace`), and place each such word by its measured width (`measureText`), because those faces are not fixed width and do not sit on the 20 px cell grid; Korean uses a font already on the computer, so look at a frame. Call `document.fonts.load('500 33px "JetBrains Mono"')` and redraw when it resolves. Local fallback: `ui-monospace, Menlo, monospace` (cell width then drifts: never rely on it).
- Sizes and case: scale 1 is 33 px, 1.25 is 41 px, 1.5 is 50 px, 2 is 66 px (details in `reference.md`).
- Caption plate: the framed `voice` pane at rows 32 to 38 (geometry in `reference.md`); `captions.mode === "off"` draws it empty.

## 6. Composition

Captions sit on a plate (the `voice` pane); vfrey's band (`--vf-caption-at`) is where the pane goes, and the large type and panes run to the bottom edge.

- Never put a chrome row on a box-border row.
- Scene area: left third (columns 1 to 17) for the object, right two thirds for values, or full width for a number. Hero 25 to 35% of frame height; block numbers 14 to 18%.
- Layers: background rain at alpha .3 to .55 (never over the hero: clear a rectangle behind it), midground the hero and values, foreground the typed command and any inverse tags. Bright over dim (`h` over `g` over `d` over `k`).
- No more than 20% of the scene area may be empty ground. Shot types are drawn in `reference.md`.

## 7. Motion

- Feel: 30 fps redraw of a pure function `draw(t)`; text appears in steps (scramble frames at 18 Hz).
- Easing: `eo(p) = 1 - (1 - p)^3` entrances, `eo5` snaps, `eio` moves and transitions, `back` (1.9) shackle and tags; linear only for clock and rain. Durations: `reference.md`.
- The last frame holds 1.5 s, cursor blinking; a picture shows within 0.3 s of its line.
- Camera: none, and no rig whip, shake or blur. The screen never pans or zooms; a new shot is a layout cut or a scroll; only content scrolls (`scroll` transition, list columns at 7 rows a second).
- Ambient (every beat): cursor blink, level meter, log tail, status clock.
- Forbidden: Date.now, Math.random (use the `hash(n)` sin-hash), easing on the clock, fades of whole scenes, any motion blur, any element sliding in from off-grid with a soft ease. Every frame is a pure function of time: draw from one setter driven by a tween, never from `tl.call`.

## 8. Transitions

Three terminal operations, 0.42 s each, started 0.5 s before the line they introduce, both scenes drawn in the same frame with `clipRows` (code in `helpers.md`): `clear` (a bright bar wipes down, old scene below it, new above), `scroll` (the scene area translates up by its own height), `split` (a `━` rule opens at row 17 and the old scene's halves move apart over the new one). Forbidden: cross-fade, zoom, wipe by colour, slide of the chrome (tabs, voice pane and system pane never move).

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (`music.md`). `make-bed.py` writes a quiet bed plus cue sounds `type`, `tick`, `beep`, `ok`, `alert` (once, on the red beat), `boom` (each big number), `whoosh` (every transition) and `roll`. Mix: `volume -14` with `duck: true`; needs only `python3`.

1. Make the video once without music (`vfrey/timing.json` then holds the voice times).
2. Write `scenes/<idea>/cues.json`: the `window.CUES` array copied out of `scenes/<idea>/index.html` (without `window.CUES =` and the closing `;`), edited for your script and kept in step with the picture's copy. The cue format is at the top of `make-bed.py` and in `helpers.md`. `"gain"` is a multiplier on that sound's own level: 1 (or left out) is the default, 0.5 is half as loud, 2 twice as loud (try 0.4 to 1.5; the whole bed is limited so the peak never clips). Then from the project folder: `python3 "$(npx vfrey styles path terminal)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey terminal style)", "volume": -14, "duck": true}` and make it again with `--rerender`. If the run warns `audio.voice-clear`, lower `volume`.

One pass instead: `--duration 60` with no `--timing` writes a bed with no accents. No `python3` (`python3 --version` fails): leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan

Pace: as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice). vfrey needs the `--about` subject words in the script: use two distinctive nouns. Beat tables for 15 s and 35 to 40 s: `reference.md`.

## 11. Reference frames

Look before drawing (not installed into projects): `ref-1.jpg` hero object; `ref-2.jpg` a grid of 94 keys with a big block number; `ref-3.jpg` split race with the assumption box; `ref-4.jpg` verdict (copy the chrome exactly).

## 12. Reference implementation

`starter.html` is a working three-screen scene (hero object, list and dice, big number) with the full engine and an inline cue sheet. Replace each PLACEHOLDER, add or remove screens (`SCENES`, `TR`, `TABS`, `LOG`), keep `data-composition-id` on `#root`. Check a frame with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 3 out.png`.

## 13. Do / Don't, and the final checklist

Do:
1. Do type a command at the top of every scene and finish it before the voice reaches what it shows.
2. Do build every object from block glyphs and dither, 25 to 40 cells wide.
3. Do keep fixed chrome (tabs, voice pane, system pane) identical on every frame.
4. Do give every beat a primary, a secondary and ambient motion.
5. Do resolve every number from scrambling digits with a flash and a boom, and state any assumed number in a framed box.
6. Do keep the alert colour for one real reversal, and draw both scenes in transitions with `clipRows`.

Don't:
1. Don't use any image, emoji, gradient fill or soft shape.
2. Don't add a third bloom pass or a full-frame CSS blur.
3. Don't use Date.now or Math.random; use the sin-hash.
4. Don't put a note on a box-border row (it is clipped): shift the content.
5. Don't stack scale-1.5 text without counting rows (it needs 1.5 rows).
6. Don't use more than one alert beat per scene.
7. Don't move or fade the chrome during a transition.
8. Don't cut with a fade, zoom or colour wipe.
9. Don't use a proportional or second font for Latin text (other scripts: the Noto stack in section 5).
10. Don't invent a statistic: every number on screen is computed or cited.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`; also check stills at sentence starts):
- Text on cells, box lines joined, five greens and one alert; a typed `$ command` and a character hero in each scene?
- Block digits with shadow; panes alive; bloom, scanlines, curve, vignette; chrome fixed in transitions?
- Numbers: every number on screen matches the number the voice says (digits, units, rounding), read against the script?

## Pitfalls

- Canvas bloom is the render cost (about 5 minutes for a 39 s film, plus a first-run browser download); do not add a fourth pass.
- `tl.call` and a tween's `onUpdate` do not run when the renderer seeks: everything is a function of `draw(t)`, painted from the setter (and `vfrey.onFrame` if you add another loop).
