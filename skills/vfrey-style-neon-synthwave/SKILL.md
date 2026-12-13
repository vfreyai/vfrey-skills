---
name: vfrey-style-neon-synthwave
description: "Use when the chosen video style is Neon synthwave (vfrey-style-neon-synthwave), or the person asks for an 80s retro-future, neon, synthwave, vaporwave, VHS or 'glowing line art' look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: glowing light-tube line art on a deep purple night, a striped sun, a drifting perspective grid, chrome lettering, VHS glitch cuts, full-frame layout around the caption band and a generated synth bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Neon synthwave
  style-summary: Glowing neon line drawings on a purple night sky with a striped sun, a drifting grid floor and VHS glitches.
  style-best-for: tech history, gaming, music, science, retro culture, product explainers
  style-poster: neon-synthwave.jpg
  style-preview: neon-synthwave.mp4
---

<!-- style-bible: v2 -->

# Video style: Neon synthwave

Start every scene from `starter.html` next to this file (section 12): `npx vfrey styles start neon-synthwave scenes/<idea>` creates the folder with it as `index.html` and any script it needs, then replace the PLACEHOLDER words and the three scenes, keep the world (sky, striped sun, mountains, grid, VHS layers, captions plate). The vfrey skill's `scenes/craft.md` still holds for everything not said here. The drawing toolkit is `neon.js` next to this file, the page shell and a scene skeleton are in `helpers.md`, the sound script is `make-bed.py`. `reference.md` holds the hero recipe, stock props, shot drawings, durations and the shot plan: read it before you write scenes.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: replace each with your script's words and figures, or remove it; vfrey rejects the scene (`frames.starter-text`) with all leftovers named. The `vfrey-keep` comment lists the style's own chrome, which may stay.

## Plan before coding

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences

Every object is a glowing light tube (a coloured line with a white-hot core) that strikes on stroke by stroke, over a deep purple night sky with a striped sun, cyan wireframe mountains and a perspective grid drifting toward the viewer. Titles are chrome lettering with an extruded purple shadow and a neon outline, and every cut is a VHS glitch. It is 1985 seen through a tube television: purple-magenta-cyan, nothing matte.

Signature traits (each checkable on a frame):
1. Sky from near-black at the top to hot magenta at the horizon, 70 twinkling stars; a striped sun (yellow to orange to pink) on the horizon; cyan wireframe mountains; a 6 px white-pink horizon line with a magenta glow.
2. A perspective grid below the horizon at y 1010 filling the bottom half, fading toward the horizon.
3. Hero art is outline only: a coloured tube with a white core over a dark plate (faint 10 to 30% fill).
4. Chrome titles in Titan One, skewed -8 degrees, hard-step chrome gradient, `5px 7px` purple extrusion.
5. One accent colour per scene; the grid recolours to it.
6. Scanlines (20% black every 5 px), a vignette, a faint red/blue chromatic fringe on the whole world.
7. A glitch cut between scenes (displacement, red/blue split, jittering bars), 0.36 s.
8. A dark captions plate with a 3 px magenta border and glow, white Baloo 2 words, fixed at y 1250.
9. A HUD readout box under the plate: mono label and a scrolling dashed sine wave.
10. Drifting `+` sparks and a tracking band rolling down.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| sky | `#04010f`, `#16043f`, `#4a0c78`, `#a0147f` | top to horizon gradient (stops 0, .45, .8, 1) |
| floor | `#0a0120` | everything under the horizon |
| panel / plate | `#0b0224` | dark fill behind objects and HUD |
| magenta | `#ff2bd6` | default accent, caption border, grid, sun halo |
| cyan | `#27f0ff` | mountains, tubes, second accent |
| hot pink | `#ff4f9a` | accent variant |
| yellow | `#ffe14a` | payoff accent, LEDs |
| violet | `#a66bff` | quiet accent |
| alarm red | `#ff3b5c` | one flash only (a failure) |
| sun | `#fff35c`, `#ff9a3c`, `#ff1f8e` | top to bottom |
| chrome | `#fff 0`, `#aee6ff .44`, `#3a2a9e .5`, `#ff3dd0 .54`, `#ffc2f2 1` | title gradient, hard step at the middle |
| extrusion | `#2a0670` | title shadow |

Ratios: dark ground 60 to 70% of the frame; one accent colour at most 15% of the pixels in a scene, white only in tube cores, text and stars; yellow only on the payoff scene or one detail. Never use pure black `#000`, a flat white fill, brown, green, or any pastel; never two accents on one hero. Dim the sun (opacity .5 to .7) behind small icons.

## 3. Shapes and line

- Tube widths at 1080 x 1920: hero outlines 7 px (details 3 to 5 px), chrome title stroke `size * .045`, HUD boxes 3 px, mountain ridge 3.5 px, horizon line 6 px. The white core is `width * .36` at opacity .92. Round caps and joins; object plates are sharp rectangles.
- Glow recipe: one group per colour with `filter: drop-shadow(0 0 3px c) drop-shadow(0 0 12px c) drop-shadow(0 0 30px c88)`; never one filter per path.
- Plate: hero fill `#0b0224` at .92 under the tube so the grid does not show through; tinted fill is `color` at .1 to .3.
- Grid, sun, mountains and stars come from `buildBackground()` in `neon.js`; scanlines, vignette and the `ca` chromatic fringe are in the `helpers.md` shell.
- Glow bands when compressed: keep the outer halo faint and never replace glow with a full-frame blur.
- Light: from the hero outward (glow), no cast shadows; the only shadow is the title extrusion at (+5, +7).

## 4. Characters and objects

Heroes are built from 3 to 8 neon paths (outer silhouette 7 px with fill, 1 to 3 inner details, optional LED circles r 7); figures are a bust with no eyes or faces; hands and animals are avoided. The recipe, its code and the stock props (`P.bulb`, `P.gear`, `P.cabinet`, `P.arrow`, `P.plate`, `P.ring`, in `starter.html`) are in `reference.md`.

## 5. Typography

- Titles: Titan One, skewX(-8), chrome gradient fill, accent stroke at `size * .045`, `paint-order: stroke`, letter-spacing 2 to 4 px, upper case. Sizes: line title 104 to 112 px, big word or year 240 px, giant number 300 px. Titan One is wide: 11 letters at 112 px is about 900 px.
- Labels and readouts: JetBrains Mono 500, 36 to 42 px, letter-spacing 3 px, upper case, accent colour with a 6 px and a 16 px glow.
- Captions (vfrey `box` style): Baloo 2 800, 76 px, white, at most 4 words, on the plate styled in the `helpers.md` shell, highlight word on a magenta chip.
- Local fallbacks: Titan One falls back to `Impact, "Arial Black"` (size 90%), Baloo 2 to `"Arial Rounded MT Bold", Arial`. No eyebrows above titles. Set `captions.style` to `box` in the script JSON too, or the plate styling is lost.

## 6. Composition

Captions sit on a plate, never over a subject; vfrey draws them in a band (`--vf-caption-at`, `--vf-caption-h`) and the neon art runs to the bottom edge of the frame around it.

- Safe area: art inside x 70 to 1010 and y 200 to 1150. Fixed bands: chrome title y 200 to 700; hero y 400 to 1150 sitting on or just above the horizon (y 1010); caption plate fixed at `top: 1250px`, height 250; HUD box y 1590 to 1776; the grid fills everything else.
- Horizon at 52.6% of the height; hero centred on x 540, 60 to 90% of the width, 35 to 50% of the frame height; sun centred behind it at (540, 800); titles 6 to 12% (numbers up to 16%).
- Layers: background (sky, sun, mountains, grid) / hero tubes / chrome title and sparks / overlay (scanlines, vignette, tracking band, glitch bars) / captions outside the filtered world.
- Shot types are drawn in `reference.md`.

## 7. Motion

- Smooth 30 fps, with 12 stepped jitter frames only inside a glitch cut and 4 flicker frames when a tube strikes.
- Easing: draw-on `power2.inOut`; chrome word pop `back.out(2)`; titles `power3.out`; drifts `none`; breathing `sine.inOut`. Durations in `reference.md`.
- Every scene keeps moving until the next cut starts (sparks, wave, grid, spin). Camera: scale 1 to 1.05 to 1.07 per scene (`drift`), a hook punch to 1.15, short trucks fine; a glitch cut is the whip (no extra blur filter). Ambient numbers in `reference.md`.
- Forbidden: a fromTo with a from-state at a later time without `immediateRender: false`; animating a node that has a `transform` attribute (use a static outer group); per-path filters; linear easing on entrances; slow fades between scenes; anything that is not on the 30 fps frame clock.

## 8. Transitions

One kind, the glitch cut, 0.36 s, centred 0.16 s before the next line (`glitchCut` in `neon.js`: `filter: url(#gl)` on `#world`, 12 jitter frames, six screen-blend bars; scenes swap at the middle frame; the subtle `ca` filter returns after). Forbidden: dissolves, wipes, slides, zooms, any cut longer than 0.4 s, glitching the captions (they sit outside `#world`).

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). `make-bed.py` next to this file writes a bed for this look (100 bpm, Am F C G). Cue sounds: `glitch` on every cut (noise burst, 5 random plucks, low thump), `zap` (downward sweep) on the key reveal, `ping` when a label or tape lands, `rise` for the finale, `thump` for a heavy landing. Mix: bed at `volume -14`, `duck: true`. It needs only `python3` (standard library, no downloads, no ffmpeg).

1. Make the video once without music so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path neon-synthwave)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey neon synthwave style)", "volume": -14, "duck": true}` and render again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes the bed with no cues; vfrey trims it. Rerun after any script change. No `python3` on the machine: leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (35 to 40 s, 6 lines)

Pace: as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice); keep the previous picture moving through the gap. The voice is the person's setting: suggest, never switch.

The beat table is in `reference.md`. A glitch cut sits 0.16 s before every line after the first.

## 11. Reference frames

Saved in this style's package folder, not installed into projects (the recipe in your project is `starter.html`): look at them before drawing.
- `ref-1.jpg`: hook, chrome word over the sun.
- `ref-2.jpg`: panel of cells, HUD.
- `ref-3.jpg`: portrait bust.
- `ref-4.jpg`: final building, lit tag.

## 12. Reference implementation

`starter.html` is a working three-scene film (title + skyline, diagram, big number) with the whole world. Replace each PLACEHOLDER, redraw the heroes, add scenes (`mk`, `M`, `gridCol`, the cut loop). Keep `data-composition-id` on `#root`. Check a frame with `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 3 out.png`.

## 13. Do / Don't, and the final checklist

Do:
1. Do draw every object as a tube plus a white core inside one glow group per colour, over a dark plate.
2. Do recolour the grid to the scene accent at every cut, and keep the sun, grid and sparks moving through every gap.
3. Do pop the key word in chrome with `back.out(2)` and jitter.
4. Do put captions outside the filtered world on a fixed plate at y 1250.
5. Do leave 40 px between stacked titles; use `tl.set` then `tl.to` for later states.

Don't:
1. Don't give each path its own filter or blur the whole frame.
2. Don't use two accents on one hero, or any colour outside the palette.
3. Don't use a matte fill, a photo, a gradient on a hero or pure black.
4. Don't duplicate a title for its shadow (text-overlap warning); use a filter.
5. Don't animate a node that has a `transform` attribute.
6. Don't use cuts that are not glitch cuts, or glitches longer than 0.4 s.
7. Don't put captions over a hero, a title or a tag.
8. Don't set `captions.style` to anything but `box`.
9. Don't use dense small text: tubes and glow smear below 36 px.
10. Don't trust estimate-timed previews: tick once, then preview.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`; an even sample can land inside a glitch cut, so also check stills at the beat times):
- Sky, striped sun, cyan mountains, horizon line; perspective grid fills the bottom in the scene accent?
- Hero: large outline tubes with white cores over a dark plate, 35 to 50% of the height, one accent plus white?
- Chrome Titan One title, skewed, outlined, extruded? HUD wave under the plate? Dark magenta-bordered caption plate, same place, clear of every hero?
- Scanlines, fringe and a tracking band or glitch visible in the sheet?
- Lines read at phone size, no halo banding?
- Numbers: every number on screen matches the number the voice says (digits, units, rounding), read against the script?

## Pitfalls

- Long gaps after some lines: keep the previous picture alive with ambient loops.
- A `captions.style` in the script beats the scene's: set both to `box`. Preview with `--frame` only after one tick has saved real timing; a re-tick with the same hook needs `--rerender`.
- Yellow and cyan line art vanishes against the sun: dim the sun.
- A tween's `onUpdate` does not run when the renderer seeks: write the grid with `tl.set` per frame, or draw from `vfrey.onFrame`.
