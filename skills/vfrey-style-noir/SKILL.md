---
name: vfrey-style-noir
description: "Use when the chosen video style is Silhouette noir (vfrey-style-noir), or the person asks for a noir, dark, moody, eerie, cinematic, silhouette, foggy, 'true crime' or 'unsolved mystery' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: near-black layered silhouettes, one amber light, beams, fog, rain and grain, typed evidence lines, full-frame layout around the caption band and a generated atmosphere bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Silhouette noir
  style-summary: Dark, foggy scenes of black shapes lit by one warm light, like the opening of a mystery film.
  style-best-for: mystery, true crime, eerie history, unsolved cases, suspense stories
  style-poster: noir.jpg
  style-preview: noir.mp4
---

<!-- style-bible: v2 -->

# Video style: Silhouette noir

Near-black layered SVG silhouettes against a cold blue-teal night, lit by exactly one warm amber source: a lamp, a lantern, a window of light. If a frame has a second accent colour, a flat well-lit scene, a visible face, or a pure black void, it is not this style.

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, HTML + inline SVG + a canvas + GSAP, engine `vfrey-render`). `scenes/craft.md` in the vfrey skill still holds for everything not said here. **Start from `starter.html` next to this file (`npx vfrey styles start noir scenes/<idea>` creates the folder with it as `index.html`, whichever agent folder this skill was installed in)** and replace the PLACEHOLDER silhouettes and evidence text. Code to copy is in `helpers.md`; the music script is `make-bed.py`; `reference.md` holds the object list, shot drawings, sound recipe and shot plan: read it before you write scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: replace each with your script's words and figures, or remove it; vfrey rejects the scene (`frames.starter-text`) naming all leftovers.

## When to use it, when not

- Use it for mysteries, unsolved cases, eerie true stories, disappearances: anything told in shadows and silhouettes.
- Not for upbeat or comic subjects, for anything that needs bright detail, charts or products, and not for stories that would have to invent folk-legend details: typed evidence and subtitles carry only facts you can source (dates, coordinates, names).

## Plan before coding

1. Write 6 or 7 lines for 40 s (one or two sentences each; the music bed fills the gaps). Cue shots at line starts minus 0.1 s and story events at spoken words found by text.
2. One shot per beat, each with one clear focal light (lamp, lantern, moon break, lit ship windows, a window shaft). Decide where the evidence lines and the one underline go.
3. Pace the script as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice). A gritty free voice such as am_fenrir suits this style.

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences, and the signature traits

A cold, foggy, rain-streaked night in which everything that is not light is a silhouette. One warm lamp is the only colour, its beam cutting through blue-grey haze. Fog, rain, dust, grain and flicker sit over every shot, a slow camera creeps toward the thing the story looks at, and the words arrive as typewriter evidence lines and big cream serif subtitles with the spoken word in amber.

Signature traits (each checkable on one frame):
1. Silhouettes are near-black (`#020406` to `#04080b`), flat, with no interior detail and no faces.
2. One accent only: lantern amber `#ffb347` on the light source, evidence text, the spoken word and one underline.
3. Sky and sea are cold blue-teal gradients lifted off black (`#03070b` to `#34505d`, `#1d3a47` to `#03080b`); a radial moon or glow sits behind a dark silhouette so its outline pops.
4. Fog bands (screen blend) drift across the lower half, blurred cloud ellipses fill the sky, rain and dust drift on a canvas above the art (density set per shot).
5. Film grain (overlay, 8.5%) jumps 12 times a second; a faint flicker dips the frame 24 times a second.
6. A long thin amber beam (three blurred layers) swings or points; amber glints reflect under it.
7. Evidence captions typed in amber mono on a dark plate at the top, with a blinking block cursor.
8. Subtitles are large Playfair Display, cream with the spoken word amber, black stroke, on a soft dark shade.
9. The lower third is filled with sea, floor, fog and reflections, never an empty black bar.
10. Absence is an amber dashed outline of the missing thing.

## 2. Palette

| Role | Hex | Use | Ratio of frame |
| --- | --- | --- | --- |
| ground black | `#010204`, `#02050a`, `#07111a` | far dark, sky top | 30 to 50% |
| silhouette | `#020406` to `#04080b` | rocks, towers, figures, furniture | 15 to 40% |
| horizon and sea lifts | `#1c2f39`, `#34505d`, `#1d3a47`, `#12303c` | sky bottom, sea top, the `#lift` layer | 15 to 30% |
| cold neutrals | `#5b7782`, `#9fb8c2`, `#cfe0e6` | fog, moon, rim light, window light (not accents) | 3 to 12% |
| accent amber | `#ffb347` (glow `#ffd08a`, shadow `#a24a08`) | the light source, evidence text, spoken word, one underline | at most 6% |
| text | `#f4efe3` cream | subtitles | under 4% |

Never use a second hue, pure `#000` fills across big areas (it bands: use near-black gradients), a bright flat sky, saturated red, or an accent that is not light or text. Lift the blacks (a `#lift` screen layer at 13%, a vignette at .8): pure black reads as murk on a phone.

## 3. Shapes and line

- Silhouettes are filled paths with no stroke and no outline: `rock()`, `person()`, towers (trapezoid, gallery rectangle, cone roof), ships (hull wedge, bridge box, lit window dots); helpers in `helpers.md`.
- Light: the amber source with a radial-gradient glow (`#ffd08a` .95 to `#ff8a1f` 0); rim light on silhouettes is cold (`#9fb8c2`). Rain, dust, grain and flicker are drawn by `drawFx` in `helpers.md`. Beams are one long thin triangle (apex width 4, end width 60 to 140, 1200 to 1500 long) with a four-stop gradient to 0, stacked three times (b22 halo at 70%, b8 body at 85%, b3 core), never a thick cone (it reads as a megaphone). `beamSet()` draws it.
- Fog is a radial-gradient ellipse (`#5b7782` .55 to 0), screen blend.

## 4. Characters and objects

Characters are anonymous silhouettes: no faces, no hands, no detail. A standing figure (`person(x, y, h)`) is 300 to 330 units tall, head about one eighth of the height, a brimmed hat, a long coat flaring at the hem, two leg notches. Objects are as flat (list in `reference.md`).

## 5. Typography

| Role | Font | Size (px at 1080 wide) | Colour |
| --- | --- | --- | --- |
| subtitles | Playfair Display 700 (fallback Georgia, serif) | 80, max 4 words, 22 characters | cream `#f4efe3`, spoken word `#ffb347`, black stroke, soft shade behind |
| evidence lines | JetBrains Mono 500 (fallback monospace) | 44 (`vmin * .041`), line height 1.28 | first line cream `#f1ece0`, others amber `#ffb347`, on a 62% black plate with a left amber bar |
| tags | JetBrains Mono 500 | 30 to 36 | amber |

Sentence case in subtitles, upper case in evidence lines (about 28 characters per line at most). Evidence is typed with a blinking block cursor (timings in `reference.md`). Caption block: `top: var(--vf-caption-at)` (about y 1440, height 250), a soft radial black shade behind it (`#capshade`), the script's `captions.style` set to `"color"` as well (the script overrides the scene).

## 6. Composition

- Safe area: evidence lines top left (about y 205), subtitle block low (y about 1440 to 1690, clear of the right rail).
- Horizon on the lower third line (y about 1040 to 1100); the focal light on the upper third (y 500 to 800); the hero centred or on a third line.
- The hero silhouette is large, 40 to 60% of the frame height; a wide shot keeps the hero at 25%.
- Depth: each layer darker and bigger toward the viewer.
- Captions always sit on a plate: the dark shade behind the subtitle block, never over the beam or the focal light. Fill the lower third to the bottom edge with sea, floor, fog and reflections so it is not an empty black bar.
- Shot types (WIDE LAMP, TOWER CLOSE, INTERIOR SHAFT, SHORE FIGURES, DETAIL / EVIDENCE) are drawn in `reference.md`.

## 7. Motion

- Slow and smooth, 30 fps; everything idles.
- Camera: each shot gets one slow `scale` 1.04 to 1.1 growing to 1.22 to 1.6 with a small x/y drift, `power1.inOut`, over the whole shot, with `transform-origin` on the thing the story looks at; the base scale is above 1 so the drift never shows an edge (keep |x| below `origin% * (scale - 1) * width`).
- The rig adapts: only slow pushes, trucks and a rack focus (blur 8 px at most) fit here; no whip, no shake, no punch; a shot every 2 to 4 s is still a slow push.
- Ambient motion, lightning and edge numbers are in `reference.md`. Events land on spoken words found by text (`wordT(line, /^storms$/)`); shots cut at `line start - 0.15 s`. Entrances are slow fades of light, not pops; the hook ends with the lamp flickering out on the last words of line 0; the final shot ends with the light going out.
- Forbidden: bouncy easing, fast cuts, shake, bright pops, anything that does not drift, text that appears all at once (evidence is typed).
- Rain, dust, grain and flicker are pure functions of `tl.time()`, repainted from `vfrey.onFrame(drawFx)`.

## 8. Transitions

Three kinds only (`transition()` in `helpers.md`), each with a cause: dip (black overlay up 0.2 s, swap, down 0.45 s: the default); flash (lightning white at 0.9, swap on the peak, 0.5 s decay: where something violent is named); fog wipe (a 170%-wide blurred blob crosses the frame in 1.3 s, swap at its centre, then back off-screen).
Forbidden: slides, spins, zooms through, hard cuts without a cause, a wipe blob left on screen (always `set` it back and check the later frames).

## 9. Sound

Dark, cold, patient: wind, sea and rain, a low drone, a thump and sting at each reveal (recipe in `reference.md`). Mix: `volume: -10`, `duck: true`. vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). `make-bed.py` next to this file needs only `python3` (standard library, no downloads, ffmpeg for the filters).

1. Make the video once without music, so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path noir)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey noir style)", "volume": -10, "duck": true}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes the bed with no accents; vfrey trims it. Run it again after any script change. No `python3` on the machine (`python3 --version` fails): leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (30 to 40 s)

The six-beat table is in `reference.md`.

## 11. Reference frames

Saved in this style's package folder, not installed into projects (the recipe in your project is `starter.html`): look at them before drawing.
- `ref-1.jpg` the hook: tower, amber lamp room, thin beam.
- `ref-2.jpg` the setting: steamer, moon glow, rain.
- `ref-3.jpg` the evidence: slate with amber lines.
- `ref-4.jpg` the close: figures, far lit tower.

## 12. Reference implementation

`starter.html` renders three shots with the whole atmosphere. Replace the silhouettes, `INPUTS` evidence text and cue lines, keep the layers. It renders with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`.

## 13. Do, don't and the final checklist

Do:
1. Put a glow or moon behind every dark silhouette; lift the blacks.
2. Type evidence lines with a cursor and only facts you can source.
3. Give every shot one slow camera move with a purposeful origin.
4. Set `captions.style` to `"color"` in both the scene and the script; check later frames after a wipe to be sure the blob left.

Don't:
1. Use a second accent colour or saturated red.
2. Fill big areas with pure `#000`.
3. Draw faces or interior detail on silhouettes.
4. Build the beam as a fat cone with a `scaleX` sweep.
5. Let camera drift exceed the edge margin.
6. Let grain exceed 0.09 opacity (the bitrate explodes).
7. Leave an empty black bar at the bottom.
8. Show typed text all at once.
9. Use folk-legend details or unverifiable claims.
10. Use bouncy easing, shakes or fast cuts.
11. Cover the focal light or the beam with captions.

Final checklist, run on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`; an even sample can land inside a dip or wipe, so also check stills at the beat times with `--frame <t>`):
- Silhouettes near-black, flat, faceless; amber only on light, evidence and the spoken word.
- Lifted cold blue-teal sky and sea; a moon or glow behind each dark silhouette.
- Fog in the lower half; rain or dust in half the tiles; grain and vignette faint; a thin amber beam or window shaft is the focal light in every tile.
- Evidence typed in amber mono, top left, with the left bar; subtitles large cream serif with an amber word.
- The lower third filled with sea, floor, fog or glints; absence an amber dashed outline where the script names something missing.

Pitfalls from real runs: a series voice beats the script voice; `tick` starts a dashboard unless disabled for the run; grain is the real cost for file size.
