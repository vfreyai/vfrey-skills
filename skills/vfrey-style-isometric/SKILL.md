---
name: vfrey-style-isometric
description: "Use when the chosen video style is Isometric miniature world (vfrey-style-isometric), or the person asks for an isometric, tiny model world, 'little 3D map' or 'follow it along the route' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: one projection for SVG blocks, soft shadows, a glowing marker travelling a route, a camera gliding between dioramas, full-frame layout around the caption band and a generated music bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Isometric miniature world
  style-summary: A tiny model world seen from above, with a glowing dot that travels through it as the voice explains.
  style-best-for: how it works, explainer, technology, science, logistics
  style-poster: isometric.jpg
  style-preview: isometric.mp4
---

<!-- style-bible: v2 -->

# Video style: Isometric miniature world

A tiny pastel diorama of cubes, pyramids and slabs on a night-navy ground, seen from a fixed isometric angle, with one glowing amber marker travelling a lit route from model to model while a camera glides, pulls out and dives in. Light from the upper left, soft filter-free shadows, every tile showing its earth in cross-section. If a frame has perspective, a flat 2D object, a second saturated colour or a hard black shadow, it is not this style.

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, HTML + inline SVG + GSAP, engine `vfrey-render`); script, voice and facts are yours. The vfrey skill's `scenes/craft.md` still holds. **Start from `starter.html` next to this file (`npx vfrey styles start isometric scenes/<idea>` creates the folder with it as `index.html`)**; replace the PLACEHOLDER objects, labels and cue words. Code to copy is in `helpers.md` next to this file; the music script is `make-bed.py` next to this file; `reference.md` holds object and texture recipes, camera code, shot types and the shot plan (read it before you write scenes). 

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words and numbers are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: "HOME", "TOWER", "HALL", "SAME SIZE AS A GARDEN HOSE". Replace each with words and figures from your script, or remove it. vfrey rejects the scene (`frames.starter-text`) before rendering, naming all leftovers.

## When to use it, when not

- Use it for anything that travels through stages: how a message, parcel, water, money or request gets from A to B; how a system's parts connect.
- Not for stories about people and feelings, a single object with no journey, or charts and numbers (use 2D flat); not for real 3D: this is drawn SVG, the camera only pans and zooms.

## Plan before coding

1. Write the script as 4 to 6 lines of one or two sentences, paced as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice); key the picture to sentences, not lines.
2. Pick 4 to 6 dioramas along one route (a row along +x), one hero object each, plus one "macro" shot at another scale reached through an iris.
3. The glowing marker carries the idea. One sentence is one diorama: one camera move, one marker leg.
4. Open on the hook: the hero object close up, a spark races the route as the camera pulls out, then dives to the first diorama.
5. A scale claim ("as thick as a garden hose") needs a picture of it (both things side by side, a chip), and only numbers you can cite go on screen.

The three rules every vfrey style follows (`frames.still` fails an 8-second hold, `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences, and the signature traits

A night-navy stage; pastel blocky models on earth-sectioned slabs; one amber marker leaving a lit trail. The camera is the performer: wide, close, dive, iris.

Signature traits (each checkable on one frame):
1. One fixed isometric projection (`x` right-down, `y` left-down, `z` up, 30 degrees); no perspective.
2. Night-navy radial ground with about 80 faint stars and a vignette; never a flat or linear-gradient ground.
3. Boxes, pyramids and roofs with three faces at x1.16 (top), x0.84 (left), x0.62 (right) of one base colour.
4. Each side face a white-to-black overlay; each top edge a 28% white rim; each polygon a 0.7 px same-colour stroke.
5. Slabs show an earth cross-section (`#9a7a53` to `#4a382a`, pebbles) on both visible sides and a 10% white grid on top.
6. Soft hull shadows to the lower right, drawn without blur.
7. Exactly one saturated accent, amber `#ffbf3c`, and one support, teal `#7ff3e4`.
8. A glowing marker with a light pool travels a route: dim conduit under, lit amber trail over, revealed by dash offset.
9. A stage label (square step dots plus spaced mono text) under the safe top; solid amber or teal square chips.
10. Water, glass and light are layered translucent shapes, not blur.
11. A dark top fade and bottom scrim carry the captions.
12. Square HUD corners.

## 2. Palette

| Role | Hex | Use |
| --- | --- | --- |
| ground | `#22346b`, `#121c3d`, `#090e1e` (radial, centre to edge) | stage |
| tile top | `#79ab8e` | grass slab |
| earth | `#9a7a53` to `#4a382a` | slab sides |
| cream | `#efe6d2` | houses, walls |
| roof | `#c8553d` (terracotta) or `#2d8b94` (teal) | roofs |
| machinery | `#222b44`, `#2b3550` | racks, towers, cable |
| water | `#46c5d6` to `#0b2d55` | sea, section |
| accent | `#ffbf3c` | marker, trail, chips, highlight word |
| support | `#7ff3e4` | waves, light, second chip |
| text | `#ffffff` captions, `#cfd6ee` labels, `#0a0f20` on chips | |

Swap hues for the brand (`brand.json` wins); keep one accent and one support. Never use a third saturated colour, pure black for a face, a linear full-screen gradient (it bands), or a teal glow above 30% alpha behind a screen (it washes it out).

## 3. Shapes and line

- Projection `P(x, y, z) = [(x - y) * 0.866025, (x + y) * 0.5 - z]`; everything is built from `box`, `pyramid`, `roof` and flat art with `LF` (+y face) or `RF` (+x face, mirrored: no text there).
- No black outlines; a 0.7 px same-colour stroke hides seams. Light from the upper left; shadow polygon = convex hull of the footprint and the footprint shifted by `(0.9h, -0.2h)`, drawn twice (16 px and 7 px strokes over 10% and 18% black fills). No `filter`, no blur.
- Edge widths, texture and cylinder recipes are in `reference.md`.

## 4. Characters and objects

No characters; the world is the actor. Objects are blocky and abstract (a house is a cream box with a terracotta roof and a warm-lit window; a rack a dark slate box with two LED slits). On a 130-unit tile: house about 46 x 40 x 30, rack 14 x 12 x 44 to 52, mast 6 x 6 x 70. Code and the stock object list are in `reference.md`.

## 5. Typography

| Role | Font | Size (px at 1080 wide) | Colour |
| --- | --- | --- | --- |
| captions | Google Sans Flex (fallback `Arial, sans-serif`), 500 to 700 | auto from vfrey, style `box` with a dark stroke | white, spoken word on an amber chip with `#0a0f20` text |
| stage label | JetBrains Mono 800 (fallback monospace) | 26, tracking 0.2em, upper case | `#cfd6ee` |
| chip text | JetBrains Mono 800 | 36, tracking 0.06em, upper case | `#0a0f20` on `#ffbf3c` or `#7ff3e4` |

Caption call: `vfrey.captions("#captions", { style: "box", font: '"Google Sans Flex", sans-serif', color: "#ffffff", highlight: "#ffbf3c", highlightText: "#0a0f20", maxWords: 4, stroke: "#0a0f20" })`. Chips sit at y 296, only while their key word is spoken; the stage label sits at y 170 to 190 with 14 px square steps (amber when reached, `#33466f` otherwise).

## 6. Composition

- Caption band: vfrey exposes it as `--vf-caption-at` and `--vf-caption-h` and as `vfrey.captionBox`; read it, never type its pixels.
- Nothing important in the top 10% (platform UI).
- Camera focus at 42% of the frame height (`CY = 800` of 1920); the diorama fills 12% to 62%. Shot types: `reference.md`.
- Subjects are large: a diorama fills 70 to 90% of the width at zoom 3.0 to 3.3 of the 130-unit tile; a hero object 2.4 to 2.7 times that; the wide shot about 0.4 times and under a second.
- The world runs under the caption band to the bottom edge: extend tiles, water and earth so no shot ends in empty ground; the bottom 44% carries a scrim from transparent to `rgba(8,12,28,.78)`. Captions always sit on a plate: the dark scrim, never over the marker or the hero object: aim the focus above the band.

## 7. Motion

- Smooth, slow, weighty.
- Easing: camera between dioramas `power2.inOut`, the big dive `power3.inOut`, slow drifts `sine.inOut`; the marker leg `power1.inOut`; iris `power2.inOut`; entrances (a chip) a 0.2 s fade or none.
- Every move starts before the marker leg so the camera leads. The camera focus is `P(...)` of the next object; a glide never exceeds 2.2 zoom change per second (a whip is the exception: 0.15 to 0.3 s, `blur: 0`).
- Trail width and marker scale follow `1 / k^0.6` (`--lw`) so they read at every zoom.
- Camera and shots: use the vfrey-motion rig (`vfrey/motion.js`) inside these rules; its orbit is off (the angle is fixed), trucks, pushes, a whip and a 0.25 s impact shake are fine.
- Forbidden: long shakes, rotation of the world (the angle is fixed), perspective, bounce easing, `repeat: -1`, negative timeline positions, callbacks that toggle state (use `tl.set`), blur filters.
- Durations, ambient motion and camera code (`camTo`, painting from `vfrey.onFrame`) are in `reference.md`; ambient repeats are finite.

## 8. Transitions

Allowed: 1. the camera glide itself (default: tile to tile, 1.0 to 1.4 s, `power2.inOut`); 2. the iris to a macro stage, a full-frame SVG clipped by `circle(r at 50% 36%)`, r from 0 to `1.2 * frame height` in 0.8 s, `power2.inOut`, and back out; 3. the hook pull-out (zoom 2.2 to 0.45 and back in 2.2 s). Forbidden: fades to black, wipes, slides, cuts between unrelated worlds without an iris, cross-dissolves.

## 9. Sound

Bed: a calm pad and a sparse bell arpeggio at 90 bpm; accents `blip`, `chime`, `whoosh`, `thunk`, `click` (see `reference.md`). Mix: `volume: -15`, `duck: false` so accents are not ducked away.

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). `make-bed.py` needs only `python3` and writes the same file for the same input.

1. Make the video once without music so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` with the accents (format at the top of `make-bed.py`), then: `python3 "$(npx vfrey styles path isometric)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey isometric style)", "volume": -15, "duck": false}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` (no accents). Rerun after any script change. No `python3` on the machine (`python3 --version` fails): leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (30 to 40 s)

Six beats (hook, stations 1 to 3, macro, payoff) with shot types are in `reference.md`.

## 11. Reference frames

Package folder only, not installed.
- `ref-1.jpg` phone diorama; `ref-2.jpg` data-centre cut-away; `ref-3.jpg` seabed section; `ref-4.jpg` macro cable (iris, glowing core, hose comparison, chip).

## 12. Reference implementation

`starter.html` has the projection helpers (`box`, `pyramid`, `roof`, `LF`, `RF`, `shadow`, `tile`, `tree`, `house`), three tiles, a route, the marker and the camera. Replace the objects, labels, chip and cue words. Render with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`.

## 13. Do, don't and the final checklist

Do:
1. Use the one projection `P` for everything, and shade every box face from one base colour.
2. Draw soft shadows as hulls, never with blur.
3. Start every camera move before its marker leg; scale trail width and marker by `1 / k^0.6`.
4. Anchor beats to sentence starts and chips to key words found by text.
5. Extend the world under the caption band to the bottom edge, with a bottom scrim.
6. Toggle visible states with `tl.set`, and paint camera and trail from `vfrey.onFrame`.

Don't:
1. Use perspective or rotate the world.
2. Use a linear full-screen gradient (it bands).
3. Add a third saturated colour or a black outline.
4. Use filters or blur for shadows and glow rings.
5. Use `repeat: -1` or negative timeline positions.
6. Put captions over the marker or the hero object.
7. Clip a chip against the frame edge (move the camera, not the chip).
8. Claim numbers you cannot cite; show scale with a picture.
9. Type script text into the scene; only UI props and chips.
10. Round the HUD corners.
11. Hold the wide shot for more than a second.

Final checklist, run on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`; also check stills at the beat times with `--frame <t>`):
- Fixed isometric angle, no perspective; navy radial ground with stars and vignette; only amber and teal saturated.
- Pastel blocks with top-light, left-mid, right-dark faces and a white rim; earth sections and grid on every slab; soft hull shadows; a glowing marker with a pool, dim conduit and lit trail.
- Stage label with square steps; chips amber or teal, square; top fade and bottom scrim visible; captions off the marker; world to the bottom edge.
- Camera moves lead the marker; the wide shot is brief; nothing important in the top 10%.

Pitfalls from real runs: `tl.call` is suppressed when the renderer seeks, so toggle states with `tl.set`; use `immediateRender: false` on every `fromTo`; `tick` for 35 s of 1080 x 1920 SVG takes about 75 to 90 s warm and the first render per `HOME` downloads Chrome; Kokoro adds about a second between lines, so key the scene to sentences; a teal glow behind a phone above 30% alpha washes the screen out.
