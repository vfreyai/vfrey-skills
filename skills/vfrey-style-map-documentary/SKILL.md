---
name: vfrey-style-map-documentary
description: "Use when the chosen video style is Map documentary (vfrey-style-map-documentary), or the person asks for an atlas, old-map, travel documentary, route or 'camera flying over a map' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic that happens at places: a hand-inked navy and parchment atlas under a tilted perspective camera, a route that draws itself with a plane, a flat map that folds into a globe, lower thirds and a generated orchestral bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Map documentary
  style-summary: A hand-inked atlas the camera glides over, where a route draws itself and the flat map folds into a globe.
  style-best-for: geography, travel, history, logistics, science of the Earth, stories about places or routes
  style-poster: map-documentary.jpg
  style-preview: map-documentary.mp4
---
<!-- style-bible: v2 -->

# Video style: Map documentary

This file teaches a look, never a topic. Apply it to any subject at places or along a route. The scene is HTML + inline SVG + GSAP (`scenes/<idea>/index.html`, engine `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds. Start from `starter.html` next to this file (`npx vfrey styles start map-documentary scenes/<idea>` creates the folder with it as `index.html`, whichever agent folder this skill was installed in); replace PLACE A/B and the text. Code to copy for the rest (the camera projection and the globe fold) is in `helpers.md`; the optional texture script is `make-textures.py`; the music script is `make-bed.py`. `reference.md` next to this file holds object sizes, shot-type drawings and the shot plan template: read it before you write scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: replace each with your script's words and figures, or remove it; vfrey rejects the scene (`frames.starter-text`) with all leftovers named. The `vfrey-keep` comment lists the style's own chrome, which may stay.

Script pace: as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice).

## Plan before coding

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences, and the signature traits

A hand-inked atlas: deep navy sea with pale shallow halos, parchment land tinted by region, hatched mountains, a gold graticule and serif lettering that lies on the map. A tilted perspective camera glides over it while one red route draws itself with an airliner and its shadow, and clouds float in front. The same vertices later fold into a globe; a gold-barred lower third and a gold-ruled caption plate carry the words.

Signature traits:
1. Sea `#0d2440` with a lighter centre and a pale-blue shallow halo around every coast.
2. Parchment land `#dcc89c` with grain, tinted per region at 30%.
3. Hatched mountain ranges (dashed thick strokes) with a pale highlight copy.
4. Gold `#efc063` graticule at about 22% opacity.
5. Perspective tilt 26 to 44 degrees; labels float above the ground with parallax.
6. One route in `#ff5a36`: wide glow, red body, pale core.
7. A top-down airliner with an offset squashed shadow on the ground.
8. Serif italic place names; ocean names in letter-spaced italic at 46% cream lying on the map.
9. Pulsing ground ellipses (two rings) at the places.
10. HUD: compass rose top right, a route readout top left (place A to place B, by name), scale bar bottom left, "SIMPLIFIED MAP" note. No live coordinates: every number on screen must be one the voice says (`frames.numbers` refuses the video otherwise), so a place's coordinates appear only if the script says them.
11. Lower third with an 8 px gold bar and a mono-caps kicker; plate with gold rules; vignette plus 13% grain.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Sea | `#0d2440` (centre `#123459`, edge `#0a1d36`) | ground |
| Shallow halo | `#3f8fd0` at 16% and 28% | coast strokes |
| Land | `#dcc89c` | paper fill |
| Tints at 30% | `#c98a62` red-brown, `#a9b57e` green, `#d9a85f` ochre, `#b9c9cf` ice | per region |
| Ink | `#3d2e18` | coast stroke, land names |
| Deep ink | `#06101c` | plate, outlines, vignette |
| Gold | `#efc063` | graticule, kicker, labels, active caption word, plate rules |
| Cream | `#f6ead0` | text, plane, ocean names |
| Route red | `#ff5a36` | the route only, markers, one "bad" chip bar |

Ratios: sea 40 to 60%, land 25 to 45%, gold at most 6%, red at most 4%. Never use: bright saturated greens or blues, pure white, pure black, a second accent, flat colour fills without texture, real map data or tiles.

## 3. Shapes and line

- Coast ink stroke 2.6 px; halo strokes 34 px at 16% and 14 px at 28%; drop shadow copy offset (7, 9) black 45%; inner shade: 40 px stroke of `#3d2e18` at 35% clipped to the shape.
- Mountains: thick dashed stroke `stroke-width 9`, `stroke-dasharray "1.2 3.4"`, colour `#6b4a26` with an offset dark copy (3, 4) at 50%.
- Graticule 1.4 px every 20 degrees. Route: red glow 22 px at 32%, red 7 px, pale core 2.4 px `#ffe3d8`, round caps. Marker rings 3 px.
- Texture without assets: paper is `feTurbulence baseFrequency .035 numOctaves 4` into `feDiffuseLighting` (surfaceScale 1.6, azimuth 235, elevation 62) clipped to the land with `feComposite operator="in"`; grain is `feTurbulence baseFrequency .9` at 13% `mix-blend-mode: overlay`. `make-textures.py` writes PNG tiles instead.
- Light from the upper left. Corners are square everywhere; chips have a 7 px left bar.
- Mercator, 8 px per degree (`mx`, `my` in `helpers.md`). Draw coastlines yourself as `[lon, lat]` rings (1 to 3 degrees accuracy, no downloaded data) and say on screen that the map is simplified and hand-drawn.

## 4. Characters and objects

No characters; all objects are vector (sizes in `reference.md`). The plane's shadow is the same path black 40%, offset (8, 6), y-scaled by `cos(tilt)`. City label: Playfair italic 54 px cream with a dark outline and a mono 22 px gold line under it (a coordinate or a figure only when the script says it; otherwise a word from the script, or nothing), floating at height z = 60.

## 5. Typography

| Role | Font | Size | Style |
|---|---|---|---|
| Place names | Playfair Display italic 700 | 54 px | cream, dark outline |
| Ocean names | Playfair italic | 54 px, tracking 18 | cream 46% |
| Land names | Playfair 700 caps | 38 px, tracking 10 | `#3d2e18` 66% |
| Lower third line / kicker | Playfair 700 / Google Sans Flex 700 | 46 px / 22 px, tracking .2em | cream / gold |
| Chips, captions | Google Sans Flex 700 | 34 px / 62 px | cream, active word gold |
| Coordinates, HUD | JetBrains Mono 500 | 21 to 25 px, tracking .1em | gold or cream 75% |

Caption plate (vfrey's caption band, `--vf-caption-at`): left 40, width 1000, height 192, top = `captionBox.top + captionBox.height - 200`, `rgba(6,16,28,.9)` with 3 px gold rules, max 2 lines of 4 words, one place all film, active word `#efc063`.

## 6. Composition

- Safe area: action above y 1250; focus line at y 700 (`CY`); the lower third at y 1128 never touches the plate (plate near y 1336); HUD at left 60.
- The map runs to the bottom edge of the frame in every shot (tilt 26 to 44 degrees shows sea and graticule below the focus, never empty ground); under the plate it is dim, not empty.
- The route and its two places sit in the upper two thirds on a diagonal.
- Subject scale (large, never timid): coastline and route 40 to 70% of frame width; city labels 4 to 6% of frame height.
- Depth: ground (z 0), labels and plane (z 34 to 60), clouds (z 150 to 330) parallax against the camera.
- Shot types A opening close, B route follow, C pull-out, D overlay explain, E globe fold, F hold (the camera stops, markers pulse, a chip names the result) are drawn in `reference.md`.

## 7. Motion

`power3.inOut` for long glides, `sine.inOut` for follows and the route draw.
- One state object `SS` (focus, zoom k, tilt a, route progress u, morph m) is tweened by GSAP; `vfrey.onFrame(draw)` (what a render runs; onUpdate does not fire on a seek) repaints everything from `SS` and `tl.time()`.
- Camera: k 0.7 to 1.9, tilt 26 to 44 degrees, glide 1.2 to 4.5 s (a new framing every 2 to 4 s), follow moves start with the draw. Route draw 3 to 5 s. Label enter 0.5 s `power2.out`. Lower third 0.5 s in, 0.4 s out; one per beat. Holds 1 to 2.5 s.
- Ambient: clouds drift 8 to 20 px/s, marker rings pulse every 1.25 s. Finite repeats only.
- Globe fold: `glbPos` in `helpers.md` (stagger so the middle wraps first); keep the dimmed flat map behind at about 55% opacity. Centre the globe on the route midpoint: a great circle then draws as a straight line.
- Forbidden: stepped frame rates, camera shake longer than 0.25 s (a marker landing may jolt), bounce easings, spin without purpose, any move that exposes the map's edge.

## 8. Transitions

1. Glide: a camera move between places (the primary cut).
2. Fold: flat map to globe (1.6 to 2.4 s `power3.inOut`), clouds fading out; and back.
3. Lower-third swap: out 0.4 s, next in 0.5 s later. Overlay build: ghost shapes and chips 0.4 s each.
Forbidden: hard cuts, wipes, fades to black mid-film, zoom-blur.

## 9. Sound

A documentary bed, about 70 BPM (strings, cello drone, harp). Accents from a cue sheet: `whoosh` at each camera glide and fold (rising in, `"down": true` falling out), `hit` (timpani and low boom) at the big reveal, `chime` when a number lands, `swell` before the reveal. Mix: `"volume": -14` with `"duck": true`; if `audio.voice-clear` warns, lower `volume`.

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). `make-bed.py` needs only `python3` (standard library).
1. Make the video once without music so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path map-documentary)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey map documentary style)", "volume": -14, "duck": true}` and make it again with `--rerender`.
One pass instead: `--duration 60` with no `--timing`. No `python3` (`python3 --version` fails): leave `music` out, say the video has no music and why, install nothing unasked.

## 10. Shot plan template (32 to 38 s, 4 long lines)

The five-beat table (hook A then B, route crossing, explanation C and D, fold E, payoff F) is in `reference.md`.

## 11. Reference frames

Saved in this style's package folder, not installed into projects (the recipe in your project is `starter.html`): look at them before drawing.
- `ref-1.jpg`: opening close, tilted parchment land, serif place label, lower third and plate.
- `ref-2.jpg`: route over the ocean, glowing red route, plane with its shadow, letter-spaced ocean lettering.
- `ref-3.jpg`: overlay explain, translucent ghost circles with gold chips.
- `ref-4.jpg`: globe with atmosphere ring, dimmed flat map behind it, straight route with chips.

## 12. Reference implementation

`starter.html` renders a London to Singapore route (about 11 s) with the full atlas stack, route, plane, labels, HUD, two lower thirds and caption plate. Change `A` and `B`, the lower-third texts and camera states, and test with `npx vfrey render --scene scenes/<idea> --script scripts/<idea>.json --frame <t> out.png`. Add the globe from `helpers.md` when the story needs it.

## 13. Do, don't, and the final checklist

Do:
1. Draw coastlines yourself and label the map simplified.
2. Keep the route the only red thing on the map.
3. Let lettering lie on the map so it tilts; give every floating thing its own height z.
4. Put a lower third above the plate in every beat, one at a time.
5. Retime words per segment if vfrey's times drift by more than 1 s; round scale values to 3 decimals.
6. Captions sit on a plate: dark, gold-ruled, same place all film.

Don't:
1. Download map data or tiles.
2. Use `tl.call`; the renderer seeks.
3. Use bright greens, blues or pure white.
4. Let a 3D layer paint over later siblings: give other top-level children `will-change: transform; z-index: 5` and wrap the plane in `overflow: hidden; isolation: isolate`.
5. Put degree labels over ocean names (trips `frames.text-overlap`); label the graticule in the HUD.
6. Show a flat empty band.
7. Move the camera in stepped or bouncing motion.
8. Show two lower thirds at once.
9. Claim a size without a ghost-outline comparison.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- Navy sea with pale halos and a gold graticule in every tile; parchment land with grain, regional tint, hatched mountains.
- Perspective tilt; the map reaches the bottom edge.
- Route red with glow and pale core; plane has a shadow; serif italic labels and letter-spaced ocean names.
- HUD present (compass, route readout, scale, simplified note), and no number on screen that the voice does not say.
- Lower third above the plate, one at a time; plate dark with gold rules.
- Globe fold (if used) is staggered and centred on the route; vignette and grain visible.
- Numbers shown on screen match what the voice says (read each number on the contact sheet against the script).
