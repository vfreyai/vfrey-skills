---
name: vfrey-style-pixel-art
description: "Use when the chosen video style is Pixel art (vfrey-style-pixel-art), or the person asks for a pixel art, 8-bit, 16-bit, retro game, arcade or chiptune look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: one real low-resolution canvas, a strict palette, text sprites, stepped animation, parallax, pixel-font captions on a plate in the caption band, pixel wipes and a generated chiptune bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Pixel art
  style-summary: A retro video game look with chunky pixels, little animated characters and chiptune music.
  style-best-for: gaming, retro tech, tech explainers, trivia, quizzes, nostalgia
  style-poster: pixel-art.jpg
  style-preview: pixel-art.mp4
---

<!-- style-bible: v2 -->

# Video style: Pixel art

Real pixel art: the whole film is drawn on one tiny canvas, an eighth of the frame each way (135 x 240), scaled up with hard edges, in 21 fixed colours; sprites move in whole pixels at ten frames a second over scrolling backgrounds, with a faint scanline over everything. If a frame has an anti-aliased edge, a colour outside the palette, a half-pixel position or a smooth tween, it is not this style.

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, HTML canvas + GSAP, engine `vfrey-render`); `scenes/craft.md` still holds. **Start from `starter.html` next to this file (`npx vfrey styles start pixel-art scenes/<idea>` creates the folder with it as `index.html`, whichever agent folder this skill was installed in)** (replace the PLACEHOLDER sprites, `INPUTS`, cue words). Code to copy is in `helpers.md` next to this file; the music script is `make-bed.py` next to this file. **Read `reference.md` (sprite catalogue, motion recipes, shot types, shot plan) before you write scenes.**

<!-- vfrey-demo-text -->
**Demo text to replace.** The `vfrey-demo` comment at the top of `starter.html` lists the example video's words and numbers: "WING BEATS", "230", "BEATS A SECOND". Replace or remove each (`frames.starter-text`). The `vfrey-keep` comment names the style's own chrome, which may stay: "FIRE", "1UP".

## When to use it, when not

- Use it for games and gaming history, old computers, a machine or rule shown as a little game, quizzes, countdowns, scores, anything that suits a HUD and a sprite.
- Not for fine detail (a map, a face, a real product), not for serious or sad subjects (the look is playful), and not for a script in a language outside plain Latin letters: the captions use a 5x7 bitmap font that has only A to Z, digits and basic punctuation, so accents and other scripts do not draw. For those, pick another style or extend the font first.

## Plan before coding

1. Turn the idea into a game screen: the sprite, the counter, what fills the HUD. 
2. Plan 4 to 6 scenes with different grounds (space, skyline, circuit board, room, neon grid).
3. Anything simulated (a march, a race, a count) is computed once at load into per-frame arrays and looked up by frame number; never stepped from the previous frame.
4. Join sentences with `;` inside a line where a full stop is not needed: the free Kokoro voice pauses at each full stop, and under half a second at a semicolon. Pace as `voice.md` says (`lineGap`; `npx vfrey voice sample <voice> --script <file> --no-browser`; size the script by the words a second that sample prints for your voice). Cue pictures to sentences (words ending `.`, `!`, `?` or `;`), not to lines.

The three rules every vfrey style follows (`frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The signature traits

1. Visible square pixels, 8 real px each, no smoothing or anti-aliasing on any edge or letter.
2. Only the 21 palette colours appear; a sky is a Bayer dither of two of them, never a gradient.
3. Text is the 5x7 bitmap font, upper case, 1 px letter gap; big numbers at scale 2 to 3 with a 1 px dark outline and a hard offset shadow.
4. A game HUD under the top 25 canvas rows: grey label, yellow number, a bar of orange or cyan ticks.
5. A control panel (stick, three coloured buttons, a "1UP" blinker) or an equivalent foreground fills the bottom, never empty ground.
6. Sprites are 8x8 two-frame strings; heroes and finales at 2x to 5x.
7. Stars in three layers scroll at 3, 8 and 18 px per second in whole pixels; twinkles flick to dark grey.
8. A neon perspective floor grid (pink horizon) or a skyline with lit windows gives depth.
9. A faint scanline (one dark row per canvas row) and a soft vignette over the canvas.
10. The caption plate is near-black, 1 px indigo border, hard 2 px indigo shadow, white pixel words, the spoken word yellow.
11. Scene changes are 0.34 s pixel wipes.
12. Nothing at a fractional pixel.

## 2. Palette

Key, hex, role:
- `k` `#0d0b1e`: ground, outlines, plate fill
- `n` `#1b1744`: sky bands, plate shadow
- `i` `#2a2257`: far skyline, panel
- `p` `#3b2a7a`: near skyline, floor lines
- `l` `#6a5acd`: plate border, horizon glint
- `w` `#f4f1ff`: text, highlights, hero body
- `g` `#9aa0c8`: labels, metal
- `d` `#4a4e7a`: dim stars, bezels
- `y` `#ffd23f`: the accent: numbers, active word, what matters now
- `o` `#ff8a1f`: bars, flame, number shadow
- `r`, `e` `#ef3b4e`, `#8e1f3d`: danger, heart, stick
- `m` `#ff6fb5`: neon sprites, horizon
- `a`, `f` `#3be07a`, `#138a5a`: board, sprites
- `c`, `h` `#36d6e7`, `#1b8fa0`: sprites, bars
- `b`, `u` `#2b7bff`, `#1a3f9c`: sky, screens
- `t`, `s` `#e0a878`, `#7a4a33`: skin and wood

Ratios: indigo ramp (`k n i p l`) at least 60% of any frame; yellow at most 8%, only for the thing that matters now; neon (`m a c b r`) on subjects only, at most 20%. A brand colour from `brand.json` replaces `y`, nothing else. Never use pure `#000`/`#fff`, a gradient, a colour mixed by alpha, or a 22nd colour (the only exception is the overlay scanline and vignette in the DOM).

## 3. Shapes and line

- One `<canvas>` of frame / 8 (135 x 240 at 1080 x 1920), CSS `image-rendering: pixelated`. Everything is `fillRect` on integers: `R(x, y, w, h, c)`, `P(x, y, c)`; round every coordinate.
- Lines are 1 px (borders, grid, outlines); a 2 px line is a bar edge. Corners are square (a "rounded" corner is the missing corner pixel). Outlines are `k`, 1 px, drawn by the sprite's own letters.
- A hard 2 px drop shadow in `n` under plates; 1 px highlight rows in `l` or `g` on top edges, `k` under. Light is top-left: body colour `x`, shade `z` on the lower-right; no cast shadow except a 1 px dark row under big props.
- Textures (`ditherBand` skies, lit skyline windows, perspective floor, circuit traces) and the CRT layer CSS are in `helpers.md`.

## 4. Characters and objects

A sprite is a list of equal-length strings: `.` is transparent, letters are palette keys, and one recolour map (`{ x: "c", z: "h" }`) lets a body shape serve several characters. Characters are 8 x 8 (head 3 rows, body 3, legs 2; two `w` eyes with a `k` pupil; no mouth), two frames for a walk or flap; a hero is drawn at 2x to 5x; a person is 16 x 24. `S(...)` and `SS(...)` draw sprites (`helpers.md`); stock props are in `reference.md`.

## 5. Typography

- All text is the 5x7 bitmap font. HUD label: scale 1, `g`. HUD number: scale 2 with a `k` outline, `y` (`r` when danger). Big title or year: scale 3, `k` outline, 2 px `o` offset shadow, `y`. Caption words: scale 1, `w`, the spoken word `y`. Tiny tags: scale 1, `g` or `d`.

No web fonts anywhere (the font is in `helpers.md`). Upper case only, 1 px letter gap (string width `6 * n - 1`). Caption plate: 15 canvas rows tall, centred in the caption band (`vfrey.captionBox`, about y = 161), at most 3 words and 17 characters per phrase, 5 px inner padding, `k` fill, 1 px `l` border (`y` for the first 0.12 s of a phrase), hard 2 px `n` shadow, x centred at 47% of the width to stay off the right rail. The active word is `y` and bobs up 1 px for 0.1 s; the plate never changes height.

## 6. Composition

- Caption band: vfrey exposes it as `--vf-caption-at` and `--vf-caption-h` and as `vfrey.captionBox`; read it, never type its pixels.
- Safe area: no text in the top 25 canvas rows or the right 13%. Grid: HUD y 24 to 54, play field y 56 to 156, plate y about 153 to 168, panel y 180 to 240; subjects centre on x = 67 or the thirds (45, 90).
- Subjects are large: the hero is 8x8 at 2x to 5x (16 to 40 px) or a prop of 16 to 60 px; a crowd uses 8x8 sprites; nothing is smaller than 8 px unless it is a bullet or a spark.
- Layers: far skyline or stars (slowest), mid skyline, play field, floor or panel in front. Depth comes from scroll speed (3, 8, 18 px/s) and a perspective grid, never from scaling.
- Captions always sit on the plate, never over a sprite or prop, and nothing that matters is drawn behind the plate. The bottom is never empty: the panel, a circuit board, a floor with props or the neon grid runs to the bottom edge. If the script turns captions off (`vfrey.timing.captions.mode` is `off`), draw no plate.
- Shot types (TITLE DROP, PLAY FIELD, CHIP / SCHEMATIC, ROOM CUTAWAY, PAYOFF PEDESTAL) are in `reference.md`.

## 7. Motion

- Stepped: 10 fps for sprites (`tick(t) = floor(t * 10)`; walk and flap `tick(t) % 2`; blinkers `tick(t) % 6 < 3`), whole-pixel scrolls (`floor(t * speed)`); no sub-pixel anything. No camera, zoom or pan: the rig adapts as cuts to a new framing, a whole-pixel shake in steps (0.25 s at most); no whip, no blur.
- Entrances: stepped eases `floor(eo(u) * 6) / 6` over 0.3 to 0.9 s; a pop is a white 8x8 block for 0.1 s, then the sprite. Exit: the wipe, or a stepped slide off in 4 steps. A payoff holds 1.5 s or more.
- Forbidden: easing curves with fractional positions, fades, scaling by non-integers, rotation, blur, smooth camera moves, motion that is not a function of `t` (no `Date.now`, no unseeded random; use `rng(seed)`).

```js
const clock = { t: 0 };
tl.to(clock, { t: DUR, duration: DUR, ease: "none" }, 0);   // live preview clock
vfrey.onFrame((t) => { clock.t = t; draw(t); });            // what a render runs: draw is a pure function of t
```

## 8. Transitions

Drawn as a one-pixel-per-cell overlay (`cover(kind, colour, amount, second)`), 0.34 s total (`HALF = 0.17`), peak cover 0.15 s before the next sentence. Allowed: 0 Bayer dissolve in `k`; 1 venetian blinds in `p`; 2 diamond-cell iris in `k`; 3 falling columns. Rotate them, never repeat one twice in a row. Forbidden: fades, slides, anything with partial alpha, a bright flash (a yellow Bayer flash is loud: shorten it to 0.16 s half-width).

## 9. Sound

Chiptune bed: a 25%-duty pulse lead playing a 4-bar melody, a 4-bit-stepped triangle bass on 8ths, noise kick, snare and hat, in a minor key around 120 to 140 bpm, steady and cheerful; it slows when the story slows and quickens when it quickens. Accents: `blip` (pickup or count), `zap` (shot), `boom` (explosion), `coin` (win), `jingle` (payoff). Mix: `volume: -20` with `duck: true`, the bed 20 dB under the voice. vfrey has no built-in music; it mixes a track you give it (`music.md`). `make-bed.py` needs only `python3` (no downloads).

1. Make the video once without music, so `vfrey/timing.json` holds the voice times.
2. Write `scenes/<idea>/cues.json` with the accents (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path pixel-art)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey pixel art style)", "volume": -20, "duck": true}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes the bed with no accents. Run it again after any script change, because the times move. No `python3` on the machine (`python3 --version` fails): leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (30 to 40 s)

The table is in `reference.md`.

## 11. Reference frames

In this style's package folder, not installed into projects (`ref-1.jpg` hook, `ref-2.jpg` play field, `ref-4.jpg` payoff pedestal; details in `reference.md`):
- `ref-3.jpg` a room cutaway: copy the night window with a skyline, the brick wall and wooden desk below the plate, 16x24 person sprite and the background cat; foreground never empty.

## 12. Reference implementation

`starter.html` (title drop, play field with a counting HUD, payoff pedestal): replace the sprites and `INPUTS`, keep the draw loop. Render a frame: `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`.

## 13. Do, don't and the final checklist

Do: integer `fillRect`s only; a HUD under the top 25 rows with a counter that computes from real inputs; the hero and the last image at 2x or more; every function a pure function of `t`, any random seeded with `rng`. Cue pictures to sentence starts found in `vfrey.timing`, never fixed seconds.

Don't: use gradients, anti-aliased text or web fonts; position anything at a fractional pixel; put text in the top 25 rows or the right 13%; use accents or non-Latin letters; leave a scene with no foreground art under the plate.

Final checklist, run on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`) plus stills at the beat times (`--frame <t>`): check every signature trait of section 1. Scanlines and vignette faintly visible, never heavy. The plate sits in the same place at the same height in every tile.

Pitfalls from real runs: `tick` starts a dashboard unless it is disabled for the run; use `--rerender` when re-running with the same script; a yellow Bayer flash is loud; a sampled sheet often lands mid-wipe; empty plate frames look broken, so never animate the plate height.
