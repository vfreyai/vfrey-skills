# Scene craft

Read this before you design a scene; it is about the picture (commands are in `../SKILL.md`; what vfrey supplies to a scene is section 9). Numbers are for 9:16 (1080x1920) and as fractions of the frame, which is the person's choice (`--aspect`, `--size`; `../formats.md`). Never hard-code 1080 or 1920: size the root with `100%`, size type and shapes from `var(--vf-vmin)` (the shorter side; `vfrey.frame.vmin`, `useFrame().vmin`), and keep to the safe areas `vfrey.js` sets (`--vf-safe-top/right/bottom/left`, `--vf-caption-top/bottom`). These are defaults: break one on purpose, knowing which.

## 1. Plan before you write HTML

1. Mark the **picture moments** in the script: the hook, each claim, the turn, the last line. Something on screen changes at every beat (`vfrey.timing.beats`); nothing sits unchanged for more than about 1.5 s (planned holds aside), and a new shot comes at least every 4 s. Write the shot list first: vfrey-motion's SKILL.md.
2. Pick **one idea for the picture** that is not a text slide: two objects compared, a counter, a diagram that builds, a stick figure acting it out. Words are already in the voice and the captions; the picture must add something the words do not.
3. Write the look as CSS variables on `#root` before coding (ground, ink, one accent, one display font, one body font, a corner radius) and use only those.
4. Build in order: ground, big shapes, text, motion.

## 2. The frame: bands and safe areas

`vfrey.frame` (HTML) and `useFrame()` (Remotion) give `{ width, height, fps, aspect, orientation, vmin, safe }`; in HTML the same are CSS variables (`--vf-vmin`, `--vf-safe-*`, `--vf-caption-top`, `--vf-caption-bottom`, and `--vf-caption-at`, `--vf-caption-h`, `--vf-caption-position` for the caption block).

| Ratio | Safe top | Safe bottom | Sides | Captions `top` / `bottom` | Arrange |
| --- | --- | --- | --- | --- | --- |
| 9:16 | 10.4 % (200 px) | 20 % (384 px) | 4.6 % left / 13 % right (140 px) | 200 px / 452 px (the block centred at 70 %) | stack: picture, headline, captions |
| 4:5, 3:4, 2:3 | 6 % | 10 % | 5 % | 7 % / 9 % of the height | stack, shorter bands |
| 1:1 | 6 % | 9 % | 6 % | 7 % / 9 % | one focal element, captions under it |
| 16:9, 4:3, 5:4, 21:9 | 6 % | 9 % | 5.5 % | 8 % / 10 % | side by side: picture one side, words the other |

Bands: 9:16 hero 10-63 %, captions 63-77 % (centre 70 %), no text below 80 %; 16:9 hero 6-75 % (picture beside or under the headline), captions 75-90 %. Every ratio keeps its bottom 130 px clear. In 9:16 the bottom 20 % (platform caption and handle) and right 13 % (like and share rail) carry no text.

**The effective caption position** is the script's `captions.position` (`top`, `middle`, `bottom`), else the series' (`npx vfrey desk series update --id S --caption-position top`; `default` clears it), else `vfrey.json` (`{ "captions": { "position": "top" } }`), else `bottom`. Place the block from these and it follows the setting in every ratio:

| HTML (CSS variable / `vfrey.*`) | Remotion | Meaning |
| --- | --- | --- |
| `--vf-caption-at` (`vfrey.captionBox.top`) | `useCaptionBox().top` | top edge of the caption block for the effective position, px |
| `--vf-caption-h` (`vfrey.captionBox.height`) | `useCaptionBox().height` | height of the block, a quarter of vmin (23 %) |
| `--vf-caption-position` (`vfrey.captionBox.position`) | `useCaptionBox().position` | `top`, `middle` or `bottom` |
| `--vf-caption-top`, `--vf-caption-bottom` (`vfrey.frame.safe.captionTop` / `captionBottom`) | `useFrame().safe.captionTop` / `captionBottom` | fixed edge distances for `top` and `bottom`; they do NOT change with the position |

`#captions { position: absolute; left: var(--vf-safe-left); right: var(--vf-safe-right); top: var(--vf-caption-at); height: var(--vf-caption-h); }` is the whole recipe. Do not write `top: var(--vf-caption-top)` or `bottom: var(--vf-caption-bottom)` and expect the block to follow the script: those two always mean "the top edge" and "the bottom edge". (vfrey moves a block drawn by `vfrey.captions` / `<Captions>` to the effective position, unless a wrapper transform or another positioned parent breaks it. A hand-placed block whose centre is already in the right third stays put: `#captions { top: 65%; height: 11% }` stays under `bottom`. It is moved only when it sits in another third. In Remotion that counts for a `style` with a numeric `height` and `top` or `bottom`.) Lay the rest out around `--vf-caption-position`: `top`, headline below the block; `bottom`, above it; `middle`, picture clear of the middle band. `npx vfrey scene inspect DIR --script SCRIPT.json` warns, with a Fix line, when the captions element is outside the band for the position.

- Portrait: bands stacked. Landscape: picture and words in two columns, captions along the bottom. Square: one centred element. HTML: media queries such as `@media (min-aspect-ratio: 6/5)` (wide) and `@media (max-aspect-ratio: 3/5)` (9:16); Remotion: branch on `useFrame().orientation` (`examples/octopus-facts` does this).
- Side margin at least 5 % of the width for anything read; nothing important within 4 % of an edge.
- Captions: `vfrey.captions("#captions", ...)` in the block above. If you move them up, never put the box over the focal point. Do not run a second block of text through the caption zone while captions are showing.
- Phones overlay the lower right: put the most important thing in the upper two thirds, centred (wide frame: the middle third).
- On tall shapes (9:16, 2:3, 3:4) use the middle third. Do not leave a wide empty band between a headline at the top and captions at the bottom: put the diagram, number or figure there and scale it to fill the width (60 to 90 % of it). Grow a small hero before adding a second element. Overlapping texts warn after the render (`frames.text-overlap`); give each text its own band.
- Use full-width absolutely positioned containers with `text-align: center`, not `left: 50%` plus `translateX(-50%)` on an element GSAP also transforms.
- Do not hard-code a height for text you fill from the script; size by `max-width` and let it wrap, then check a frame in each ratio you will render.

## 3. Type

Sizes are fractions of `vmin` (`calc(var(--vf-vmin) * 0.2)`); pixels are for a 1080 frame.

| Role | Size | Notes |
| --- | --- | --- |
| Hero word or number | 20 to 39 % (220 to 420 px) | one per beat, fills 60 to 90 % of the width |
| Headline | 8 to 12 % (90 to 130 px) | at most 2 lines, 3 to 7 words |
| Support line / label | 4.4 to 6 % (48 to 64 px) | never below 4 % (44 px): it is unreadable on a phone |
| Captions | 6 to 8 % (64 to 88 px) | set through `vfrey.captions` options; the default follows vmin |
| Small chrome (units, tags) | 3.3 to 4 % (36 to 44 px) | decoration only, never the message |

- Use the supplied fonts: Baloo 2 (loud rounded display; it and the Noto faces behind it cover Latin and Latin Extended (French, German, Polish, Turkish, Vietnamese), Devanagari, Arabic, Hebrew, Thai, Bengali and Japanese, so the default stack never shows tofu, the empty boxes drawn for letters a font does not have), Titan One (Latin only), Google Sans Flex (clean body, many weights), JetBrains Mono (numbers, code, labels; Latin only, so put the Noto stack behind it for other scripts), Playfair Display (an editorial serif for archival, literary and history looks; weights 400 to 900 and an italic, Latin, Latin Extended and Vietnamese: `font-family: "Playfair Display", "Noto Sans Arabic", Georgia, serif`). Pair one display with one body; do not add a third. No Google Fonts link (no network).
- Line height 1.0 to 1.1 display, 1.25 body. Tracking -0.01em for big type, 0.08em for small uppercase tags.
- Contrast at least 4.5:1 against the ground behind the text; white on a mid-tone gets a dark scrim or solid chip, not a drop shadow.
- One type scale for the whole film. One accent word per line.

## 4. Color

- A ground, an ink, one accent, at most one support color, chosen from the subject (its era, materials, place). Pure white grounds with blue accents and dark purple gradients with neon are where unprompted scenes land; use them only when the idea is that.
- Full-screen linear gradients on dark grounds band after compression: use a solid, a radial gradient, or a solid with a local glow.
- Accents: 15 to 25 % opacity for atmosphere (5 % vanishes), full strength for the focal element.
- Change the ground between acts (hook, explanation, payoff), at most two or three times a film; a colour flood between every beat is a tell (vfrey-motion's unslop.md).

## 5. Motion principles

The timeline is `vfrey.timeline()`, one paused GSAP timeline. Cue with `vfrey.onLine(i, (tl, t) => ...)`, `vfrey.onWord(i, ...)` or `vfrey.at(sec, ...)`; every tween takes its position `t`. Frames are a function of timeline time, so never use `Date.now`, `requestAnimationFrame`, CSS animations or `Math.random()` (use a seeded generator written inline if you need scatter).

- **Ease by role.** Arrivals `power4.out`, `expo.out` (they decelerate); camera moves and floods `power2.inOut`; exits `power3.in` (they accelerate); linear only for rotation, progress, constant speed. The same `power2.out` 0.5 s on everything looks generated.
- **Durations.** Fast moves 0.3 to 0.6 s; exits 40 to 50 % shorter than entrances; under 0.2 s reads as a glitch.
- **Overlap.** Start the next element when the previous is 30 to 50 % done. Stagger letters one frame, words 60 to 120 ms, list items 40 to 80 ms.
- **Springs.** `back.out(1.4)` or `elastic.out(1, 0.5)` for position and size of characters and objects, not UI, on fewer than one move in ten. Opacity and color never bounce. Nothing grows from scale 0, and a fade alone is not an entrance.
- **Titles land dead still.** Move the next element or the world behind instead. Do not let a headline creep with a slow scale, breathe, float or pulse; those are fillers. The camera keeps moving the world behind it (vfrey/motion.js, a `rig.hold` marks the read).
- **Vary the entrance:** per-word blur-in (`filter: blur(6px)` to 0, 0.13 s, 0.07 s apart), a mask or `clip-path` reveal, a wipe, a drop with a squash, a count-up, a self-drawing line (`strokeDashoffset`).
- **Motion that earns its place:** an object doing what the line says, a mechanism or flow that runs, a camera that pushes, trucks and whips to what the line names (vfrey/motion.js), a diagram building. A sway of a few pixels is not motion.
- **Hold to read:** about 0.5 s plus 0.3 s per word; the last line stays on screen at least 1.5 s while the camera still eases (a pull-out); no frozen end card longer than 1.4 s.
- **Transitions have a cause** (a shape grows into the next ground, blur out and in, a color flood, the figure pushes the panel off); two or three kinds per short. Do not crossfade between unrelated scenes.
- **Move with transforms** (`x`, `y`, `scale`, `rotation`, `opacity`, `clipPath`, `filter`). Do not animate `left`, `top`, `width` or `height`; they relayout and jitter.
- **Never fight the timeline.** One tween per property per element at a time; use `fromTo` rather than `from` when an element is shown twice; a `tl.set(el, { opacity: 0 }, end)` hard-kills a hidden element so no stale frame stays; do not tween `visibility` with `.to` (use `set`).

## 6. Pacing to the voice

- `vfrey.timing.lines[i]` and `words[j]` carry `start` and `end` in seconds. Anchor each *picture change* to the start of its line (`onLine`) or to the key word (`onWord`), so the picture lands as the claim is spoken, not before and not after. A 0.05 to 0.15 s lead feels in sync; a number appears with the word that names it.
- Hook (line 0): motion within 0.3 s, the hero on screen by 1 s; no logo sting, no empty frame.
- Beats of a second or less: one element. Beats of three to six seconds: a small sequence, with motion inside the beat so it never sits still.
- Montage of three to five changes, a 0.3 to 0.7 s hold, then the payoff.

Story tips. Tips, not rules: use them when they fit the story, so videos do not all look the same. Open on the payoff image (often the thumbnail). What the ending says (looping back to the opening, a call to action only when asked) is the `vfrey-script` skill, Ending.

## 7. Structure that survives a render

- One `#root` that fills the frame (`width: 100%; height: 100%`, `data-composition-id="main"`; vfrey sets `data-width`, `data-height`, `data-fps`), children absolutely positioned, every initial state in CSS (hidden things `opacity: 0`).
- Build every animation synchronously in the script that calls `vfrey.timeline()`: no `await`, `setTimeout` or `fetch`.
- Full-frame grain or noise compresses badly: keep it faint (opacity about 0.1) or still. `frames.bitrate` warns when the MP4 is over 12 Mbps at 1080x1920 (scaled for other shapes).
- Draw the art yourself: inline SVG or SVG files in the scene folder (`<img src="octopus.svg">`) plus `vfrey/assets/`; no remote image, font or script.
- Animate inline SVG on a child of a parent `<g transform>`: tweening a group that has a `transform` attribute throws it to the origin (`scene.svg-transform` warns).
- Prefix ids by area (`#hero-title`, `#cmp-left`) so selectors do not collide with a block's ids.
- After the render, checks at a dozen moments fail the run with a Fix naming the element: `frames.root-size`, `frames.off-frame`, `frames.caption-covered`, `frames.caption-contrast` (3:1), `frames.script-words` (skipped with `"captions": "off"`), `frames.starter-text` (a style starter's demo words, which `styles start` prints, or a PLACEHOLDER). A number on screen the script never says fails `frames.numbers`; a count-up is judged on the figure it settles on, not on the 0 it waits on or the steps on its way. `frames.still`: 8 s unchanged fails (5 s warns). `frames.safe-area` warns. Not re-rendered: fix the scene and tick with `--rerender`.
- Before the render vfrey also reads the scene itself, about once a second, with no video made, and refuses it in seconds: a number on screen the script never says (`frames.numbers`: a number over 10 not in the script, or a small one with a unit the script does not say that way, such as "5 dias" when the voice says five minutes; take every figure from vfrey.script.lines), captions under 3:1 contrast (`frames.caption-contrast`), a picture that holds still 8 s or more while the voice speaks (`frames.still`), and a nearly empty opening (`frames.opening`). `frames.starter-text` runs then too, naming every leftover. Text in the bottom 20% or top margin that misquotes the script fails `frames.safe-area`.
- Long scene: one function per beat (`function beat3(t) { ... }`) called from `vfrey.onLine`.

## 8. Looks generated; check your work

- An empty first frame (`frames.opening` fails under 3% of the frame above the captions differing from the background in the first half second; warns up to 15%), text slides, one entrance for everything, looping decoration in place of meaning. Elements that never leave: the picture fills up with old content. Exit what is done.
- Render a still per ratio at the hook (`--frame 1`), a line start and the last second, at phone size; after the first full render re-check the real beat times.

## 9. The scene API

What vfrey supplies to a scene and how a scene reads it (the main skill's step 2 points here).

- vfrey supplies in `DIR/vfrey/` (rewritten at render, do not edit): `timing.json`, `voice.wav`, `vfrey.js`, local `gsap.min.js`, `fonts/fonts.css` (Baloo 2 plus Noto faces for the scripts `captions.md` lists; Korean has no bundled face and uses a font already on the computer; Titan One, JetBrains Mono, Google Sans Flex, Playfair Display serif), `brand.json` and `brand.css` (the brand kit; `brand.md`), `assets/` (stick figures `stick-*.svg`, glyphs `glyph-*.svg`).
- Timing: `vfrey.timing` (HTML) or `useTiming()` (Remotion): `durationSec`, `words[{i,text,start,end,line}]`, `lines[...]`, `beats[...]`, in seconds. `vfrey.frame` / `useFrame()`: `width`, `height`, `fps`, `aspect`, `orientation`, `vmin`, `safe`. The film is voice length plus 0.3 s, 9:16 at 1080x1920 and 30 fps unless the person asks for another shape (`--aspect 16:9`, `--size WxH`, `--fps 24|30|60`); lay out in fractions of the frame, never 1080 or 1920. Place the caption block with `top: var(--vf-caption-at); height: var(--vf-caption-h)` (HTML; `vfrey.captionBox`) or `useCaptionBox()` (Remotion): it follows `captions.position` from the script, else the series (`desk series update --caption-position`), else `vfrey.json` (`"captions": {"position"}`); `--vf-caption-top` and `--vf-caption-bottom` are fixed edges and do not follow it (section 2).
- HTML: `<link rel="stylesheet" href="vfrey/fonts/fonts.css">`, `<script src="vfrey/gsap.min.js">`, `<script src="vfrey/vfrey.js">`; `const tl = vfrey.timeline()` (the one paused GSAP timeline); `vfrey.captions("#el", {style})` (`style`: `box`, `color`, `underline`, `pop` or `plain`; also `size`, `color`, `highlight`, `highlightText`, `font`, `maxWords`, `align`; the script's `captions` names differ: `captions.md`); `vfrey.at(t, fn)`, `vfrey.onWord(i, fn)`, `vfrey.onLine(i, fn)`, `vfrey.line(i)`. Everything visible must be a function of timeline time (no `Date.now`, no unseeded random).
- Remotion: `import { useTiming, useScript, useTime, Captions, AtLine } from "@vfrey/scene"`; `export default function Scene()`.
- **Never type the title (or any line of the script) into the scene.** Read it: `vfrey.script.title` (HTML) or `useScript().title` (Remotion); `vfrey.script` / `useScript()` also hold `hook` and `lines`.
- The network is blocked while rendering (no CDNs); a scene folder is at most 50 MB. `npx vfrey scene edit scenes/<idea> [--script scripts/<idea>.json]` opens the Scene editor for the person. Its script panel shows the scene's own script (the last run that used the scene, else `scripts/<scene>.json`, else the `--script` file), never the example script; with none it says so and lets the person pick one. While the editor is open it stamps a `data-hf-id` attribute on elements and vfrey takes them out again when it saves; never write `data-hf-id` yourself.

## 10. Change just this

When the person says "make the title red" or "the chart appears too late", do not rewrite the scene. Find the exact element, rule and tween:

```
npx vfrey scene inspect my-scene --at 2.5 --text "the title words"      # or --selector '#title'; add --json for everything
```

It prints each match's `file:line:col`, styles, winning CSS (`*`) and the tweens and cues that move it. Change that declaration, tween position or duration only. Do not touch other rules, tweens or elements. Check with `render --frame` at the same `--at`. HTML only: a Remotion scene gets a `Fix:` line; use `--frame` and edit `index.tsx`.

## 11. 3D and canvas scenes

A three.js, WebGL or `<canvas>` picture must be a pure function of time:

1. **Draw from `vfrey.onFrame((t) => draw(t))`**, not GSAP's `onUpdate` (which does not fire on the renderer's seeks, so the film freezes). `draw` depends on `t` only: no `Date.now()`, `requestAnimationFrame` or state from the last frame. Tween a plain object (`tl.to(state, { x: 1, duration: 4 }, 0)`) and read it in `onFrame`.
2. **Keep the drawing buffer:** `new THREE.WebGLRenderer({ canvas, preserveDrawingBuffer: true })`, or the frame can be blank.
3. **Bundle libraries into one classic script** (`dist/scene.js` with the esbuild line below; no `import` from a package, no CDN), loaded with a plain `<script>` after `vfrey/gsap.min.js` and `vfrey/vfrey.js`; size the renderer from `vfrey.frame`.
4. **Physics (things that fall, bounce, collide, stack):** never step a live simulation per frame. Bake it once from t = 0 with a fixed step and look the pose up by `t`: the vfrey-physics skill has the starters; without it, step once with a fixed 1/60 s step, record every body, and read the pose by `t`.
5. **Name text you draw yourself** (not DOM or 2D `fillText`): `vfrey.drew("THE WORDS")` per string, or `data-vfrey-text="the words"` on the SVG group.

Fixed chrome a style shows in every video (a "FORCE KEY" cell, a "SIMPLIFIED MAP" note) carries `data-vfrey-keep` in its starter, so it is not taken for leftover demo text; keep the attribute when you keep the element, and never put it on text that should say something about this video. Text on a moving plane goes in `vfrey.keepInFrame(elements)`, hidden at the frame edge instead of cut (`frames.off-frame`).

Rebuild after every edit, before `render --frame` or `tick` (vfrey does not bundle):

```sh
npm i --save-dev three esbuild          # in the scene folder
npx esbuild src/scene.js --bundle --format=iife --target=es2020 --outfile=dist/scene.js
```

A WebGL failure, a throw or a missing file prints as a warning naming the scene file (`Scene my-scene/index.html: the page reported ...`); read it first. GPU scenes are slow or fail without a GPU, and the cloud render has none.

## 12. Audio visualizer

`vfrey.waveform("#viz", { style: "mirror", bars: 32 })` draws bars from the real voice (else the music bed) every frame. `#viz` needs a size. Styles `bars`, `mirror`, `line`; options `color`, `track` (`voice`, `music`), `gap`, `min`, `seconds`. Own drawing: `vfrey.level(t)`, `vfrey.spectrum(t, count)` in `onFrame`. `render --frame --voice FILE` previews it; no sound rests flat.

More: `motion.md` (GSAP recipes), `blocks.md` (ready-made pieces).
