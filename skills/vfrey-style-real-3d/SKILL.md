---
name: vfrey-style-real-3d
description: "Use when the chosen video style is Real 3D (vfrey-style-real-3d), or the person asks for real 3D, a 3D camera flying through space, planets, 'cinematic 3D', WebGL or three.js. Teaches how to build, light, compose, animate and score a true 3D scene inside a vfrey HTML scene, for any topic: bundling three.js into the scene folder, a render loop driven by the vfrey timeline, shader-made surfaces, bloom, a shot-based camera, full-frame layout around the caption band and a generated sound bed. Read its limits first: it needs a one-time package install and a machine with a graphics chip."
allowed-tools: Bash Read Write
version: 2.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Real 3D
  style-summary: A real 3D camera flying between glowing, lit objects in deep space, like a science documentary.
  style-best-for: space, science, scale and distance, astronomy, big numbers, product objects
  style-poster: real-3d.jpg
  style-preview: real-3d.mp4
---
<!-- style-bible: v2 -->

# Video style: Real 3D

Start from `starter.html` (the page) and `scene-starter.js` + `glsl.js` (the 3D content) next to this file; `helpers.md` has the install and bundle commands, page shell; `make-bed.py` is the sound. This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html` plus a bundled script, engine `vfrey-render`); `scenes/craft.md` still holds for everything not said here. **Read `reference.md` (surface recipe, camera numbers, shot types, shot plan) before you write scenes.**

Falling, bouncing or colliding things (dice, blocks, toys) need physics: bake it with Rapier as the `vfrey-physics` skill says, never step a live world per frame.

## Limits: when to use it, when not

Use it when depth is the point: space and planets, scale and distance, objects compared in size, a flight through a system, a shape turning in light.

Do not use it, and say why, when any of these holds:

- **The machine has no graphics chip.** Proven on an Apple Silicon Mac (GPU WebGL in vfrey's headless Chrome); without a GPU Chrome falls back to software drawing and a render takes many times longer or fails. Never send this style to vfrey's cloud render.
- **The person has not agreed to a package install.** three.js is not part of vfrey and the network is blocked while rendering, so it is installed into the project once (network needed) and bundled into the scene folder. Ask first; if the answer is no, use the isometric style for a drawn 3D look.
- **The subject needs real photographs, a real face or a detailed model.** Surfaces are noise shaders; loading models or image textures is not proven.
- **The subject is flat** (charts, lists, interfaces, text) or **it must be quick**: a 35 s film renders in about 1.5 to 3.5 minutes with bloom, and every source edit needs a rebuild before a preview.

Rough edges: this style draws from a GSAP `modifiers` tween that runs on every seek (still fine; new code can draw from `vfrey.onFrame((t) => ...)`, which runs after every seek), the render prints uncaught page errors, `console.error` and missing scripts (an uncaught error stops it), and its frozen-picture check misses a stuck 3D canvas while labels move (look at the contact sheet).

## Plan before coding

Script: 5 or 6 lines, paced as `voice.md` says (`lineGap`; `npx vfrey voice sample <voice> --script <file> --no-browser`; size the script by the words a second that sample prints for your voice). Write numbers from sourced values and compute them in code. Cue shots to spoken words, in increasing time order.

The three rules every vfrey style follows (`frames.still` fails an 8-second hold, `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The signature traits

True 3D with three.js, a science documentary shot in deep space: shader-made bodies, bloom, a camera that flies from one subject to the next, a HUD with one big number, and an everyday companion object beside every subject to explain its size.

1. Near-black ground `#000004`, seeded stars in three temperatures (blue-white, white, warm), a violet nebula band no brighter than a quarter of the range.
2. One warm light: every body has a bright side, a soft terminator and a dark side; none is lit flat.
3. Bodies are shader-made noise surfaces (continents, bands, granulation), no image textures, no cartoon outlines.
4. Atmosphere rim: a Fresnel glow plus a thin additive shell (radius x1.045) on worlds; a corona with noise rays on stars.
5. Bloom on the brightest things only (threshold .92, strength .5).
6. Speed shown by dust streaks stretched along the camera's velocity.
7. A big number top-left (Google Sans Flex 800, 14.5% of the short side) with a mono label above it, computed from the scene.
8. Small square mono tags (dark plate 62 to 72%, 2 px amber border) beside objects, never on them.
9. A companion object next to each subject (a door by the Sun, a coin by Earth) stacked vertically so the pair fills the frame.
10. Camera never locked off: handheld drift on every shot, geometric zooms across orders of magnitude.
11. A vignette; the world continues to the bottom edge, no plain black band.
12. Captions in a plate (box style), white words, the spoken one on an amber chip, same place all film.

## 2. Palette

- Ground `#000004`; nebula violet `#3a2a5c`, at most 25% of the range; stars `#bfd9ff`, `#ffffff`, `#ffd9b3` (14,000 points, size 1.1 to 4.7 px); light warm white `#fff1d6`, one source per scene.
- HUD accent amber `#ffb23e`, label text `#ffcf8a` (tags, chip, orbit lines); HUD plate `rgba(0,0,10,.72)` with a 2 px `rgba(255,214,150,.9)` border; text `#ffffff`; caption chip text `#0a0a14`.
- Subject colours saturated and plausible (ocean `#2f6fb5`, land `#4f8a3a`, star orange first, white only at peaks).
- Ratios: ground and nebula 55 to 70% of a frame, subjects 25 to 40%, HUD under 8%, amber under 5%. A brand accent replaces the amber.
- Never: a second HUD accent colour, pure white bodies, grey (unsaturated) planets, gradients on the HUD, a bright nebula, text over a subject's bright side without a plate.

## 3. Shapes and line

- `SphereGeometry(1, 128, 96)` for every body; boxes and cylinders for built props; no models, no images. One `ShaderMaterial` with 3D simplex noise and a `uType` switch (surface recipe in `reference.md`).
- Lines (orbits, rails, links): `Line2`, `linewidth` 2 to 4 px at 1080x1920 (1 px lines vanish); orbit lines amber at 55% opacity.
- 4x MSAA half-float target, no outline pass; `EffectComposer` + `UnrealBloomPass(res, 0.5, 0.6, 0.92)`, no output pass.
- One light, view-space direction from `transformDirection(camera.matrixWorldInverse)`; ambient `uAmb` 0.012; choose camera sides with a component toward the light. No cast shadows: the terminator is the shadow.
- Vignette `radial-gradient(ellipse at 50% 42%, transparent 55%, rgba(0,0,4,.55) 100%)`.

## 4. Characters and objects

There are no characters; the cast is bodies and props.
- A body: a unit sphere scaled to its radius, the shader material, rotating 0.03 to 0.14 rad/s (`t * k`, never a clock), optionally an atmosphere shell (x1.045, additive) and a glow billboard.
- When comparing, keep true ratios; stack a subject and a companion vertically, the pair filling 55 to 60% of the frame height.
- A prop (a door, a coin, a ball): `MeshStandardMaterial`, roughness .4 to .7, one point light, one or two simple solids (`reference.md` lists stock objects).
- Eyes and hands do not exist; if the subject has a face, use another style.

## 5. Typography

- Big number: Google Sans Flex 800, `calc(var(--vf-vmin) * 0.145)`, line-height 1.02, tracking -0.02em, white, `text-shadow: 0 2px 22px rgba(0,0,10,.9)`; about y 70 to 230.
- Label above it: JetBrains Mono 700, `0.031 * vmin`, tracked .1em, caps, `#ffcf8a` on `rgba(0,0,8,.62)`, padding 7 x 14 px.
- Tags: JetBrains Mono 700, `0.03 * vmin`, tracked .06em, white on the dark plate with the amber border; a sub-line 26 to 28 px, 16 px below the number.
- Captions: `vfrey.captions("#captions", { style: "box", color: "#ffffff", highlight: "#ffb23e", highlightText: "#0a0a14", maxWords: 4 })`, centred at `--vf-caption-at` (about 63 to 77% down), one place all film, never over a subject or a tag. Fallbacks `Arial`, `Menlo`.

## 6. Composition

Captions sit on a plate, never over a subject; the world stays large and runs to the bottom edge behind the band.

- HUD inside `--vf-safe-left/right/top`, y 60 to 260; hero zone y 260 to 1130 (the subject pair, shifted up with `camera.setViewOffset(W, H, 0, 0.06 * H, W, H)`); caption band y 1200 to 1490, the world continuing behind it.
- Scale: 35 to 70% of the frame width for the pair; a lone subject can fill 100% (a limb or rim crop is good). Shot types and depth numbers are in `reference.md`.

## 7. Motion

- Smooth and filmic. Everything is a pure function of `t` in `render(t)`, run from a `modifiers` tween.
- Shots `{t, F, dir, D}`: `F` linear, `dir` lerp and normalise, `D` geometric (`exp(lerp(ln a, ln b))`); `inOutQuart` for flights, `inOutCubic` for holds. Flight 1.2 to 2.5 s, hold 1.5 to 3 s, whip 0.2 to 0.7 s; an impact shake lasts 0.25 s at most; the last image holds 1.5 s. The subject is on screen within 0.3 s of its line starting; HUD tags fade over 0.3 s. Drift and near/far planes: `reference.md`.
- Forbidden: locked-off cameras, `Date.now`, `requestAnimationFrame`, `THREE.Clock`, unseeded random, cuts without a flight or a flash, a zoom faster than 0.4 s except a whip, a subject spinning faster than 0.3 rad/s.

## 8. Transitions

1. The flight (default): the camera travels from one `F` to the next; no cut.
2. Whip pan: `F` jumps while the camera stays, in 0.4 to 0.7 s, with dust streaks.
3. White flash cut (at most one per short): a second scene, camera and composer, hidden by `#flash` up in 0.2 s and down in 0.5 s, peaking on the cut frame (`opacity = sm(tc - .22, tc - .01, t) * (1 - sm(tc + .02, tc + .5, t))`).
Forbidden: crossfades, wipes, slides, any 2D transition.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (`music.md`). The bed is a deep drone (41, 55, 82 Hz sines) over brown-noise rumble with an echo: no beat, A-minor feel. Accents: `whoosh` on fly-bys, `boom` at a cut. Mix: bed volume -9, duck, about -14 LUFS. `make-bed.py` needs `python3` and `ffmpeg` only.

1. Make the video once without music, so `vfrey/timing.json` has the voice times.
2. Write `scenes/<idea>/cues.json` (the format is at the top of `make-bed.py`; times are the same key words the camera uses), then from the project folder: `python3 "$(npx vfrey styles path real-3d)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey real 3D style, ffmpeg)", "volume": -9, "duck": true}` and render again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes the drone alone. No `python3` on the machine: leave `music` out, say so, install nothing.

## 10. Shot plan template (32 to 38 s)

The table is in `reference.md`.

## 11. Reference frames

In this style's package folder, not installed into projects (`ref-1.jpg` to `ref-4.jpg`, described in `reference.md`).

## 12. Reference implementation

`scene-starter.js` (with `glsl.js`) is a working film skeleton: a star, a lit world, a sky, bloom, a three-shot camera and two tags. Run `npx vfrey styles start real-3d scenes/<idea>`: it copies `starter.html` to `scenes/<idea>/index.html`, `scene-starter.js` (as `scene.js`) and `glsl.js` to `src/<idea>/`, and prints the bundle commands (it never installs three.js), then change the cast, shots and cues, bundle (`helpers.md` step 3) and check with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`. Keep the plumbing: renderer, `modifiers` loop, error box, sky, bloom, tags.

<!-- vfrey-demo-text -->
**Demo text to replace.** The `vfrey-demo` comment at the top of `scene-starter.js` lists the example words: "THE STAR", "THE WORLD", "FROM THE STAR". Replace or remove each (`frames.starter-text`). The `vfrey-keep` comment names the style's own chrome, which may stay: "3D scene error:".

## 13. Do and Don't, and the final checklist

Do:
1. Do drive everything from `t` through a `modifiers` tween.
2. Do key every shot to spoken words.
3. Do compute every HUD number in code from sourced values; tags beside objects.
4. Do set `box` captions in the script and the scene, rebuild after every edit, check the contact sheet for a frozen canvas.

Don't:
1. Don't use image textures or downloaded models.
2. Don't send this style to a cloud render or a machine with no graphics chip.
3. Don't render in `onUpdate` (stale frames on a seek).
4. Don't use `Date.now`, `requestAnimationFrame` or an unseeded random.
5. Don't film the night side of the main subject.
6. Don't let bloom turn a shader cream or white.
7. Don't lock the camera off.
8. Don't put a second accent colour in the HUD.
9. Don't place captions over a subject or a tag.
10. Don't use 1 px GL lines.
11. Don't type a number the scene can compute.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- [ ] Ground near-black with stars; nebula faint; a large, lit subject (not its night side) in every tile.
- [ ] Soft terminator and rim on worlds, corona on stars; bloom present, nothing blown to white.
- [ ] The picture differs in every tile (no frozen canvas, no green error box); a still matches the film at that second.
- [ ] Big number top-left with a mono label; tags beside objects, clear of captions.
- [ ] Caption plate in the same place all film, amber chip on the spoken word, the world behind it to the bottom edge.
- [ ] Every number on screen matches the number the voice says (digits, units, rounding).

## Pitfalls

- Rendering in `onUpdate` leaves stale or blank frames on a seek: use `modifiers`. Without `preserveDrawingBuffer: true` the grabbed frame can be blank.
- A throw inside `render` leaves the last good canvas up (it looks like skipped frames): keep the try/catch and the error box.
- Forgetting to rebuild renders the old bundle: put the build in a script.
- Bloom turns a bright shader cream or white: lower the gain, raise the threshold, keep colours saturated.
- Seconds typed into shots drift once the real voice exists: key shots to words.
- A `captions.style` of `pop` makes unspoken words dark on black: set `box` in the script and the scene.
- HUD texts closer than 16 px trigger `frames.text-overlap`: keep the gap and `white-space: nowrap`.
