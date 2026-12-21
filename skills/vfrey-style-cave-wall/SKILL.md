---
name: vfrey-style-cave-wall
description: "Use when the chosen video style is Cave Wall (vfrey-style-cave-wall), or the person asks for a prehistory, archaeology or ancient-art story told on a rock wall under torchlight: rough limestone in true 3D relief, a moving flickering torch, charcoal and red ochre paintings that seem to move, a slow camera glide along the wall."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Cave Wall
  style-summary: One flickering torch lights charcoal and ochre paintings on a 3D cave wall.
  style-best-for: prehistory, cave art, archaeology
  style-poster: cave-wall.jpg
  style-preview: cave-wall.mp4
---
<!-- style-bible: v2 -->

<!-- vfrey style bible v2: look, palette, shapes, characters, type, composition, motion, transitions, sound, shot plan, refs, starter, do/dont -->
# Video style: Cave Wall

This file teaches a look, never a topic. Apply it to a scene you write (`scenes/<idea>/index.html` plus bundled `util.js cfg.js art.js shaders.js main.js`, one WebGL2 canvas in 1080x1920 and one 2D overlay canvas, engine `vfrey-render`). Script, voice and captions are the normal vfrey pipeline.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words belong to the example film (Chauvet-Pont d'Arc): the tag texts and cue lines in `cfg.js` (`cues.tags`), the painted animals in `art.js` (horses, lions, bison, mammoth, hands, marks) and the `KEYS` list in `main.js`. Change the subject by choosing which panels a line visits (`path`) and what the painted panels show; never paint a topic the script does not name.

<!-- vfrey-keep -->
**Keep as is.** The rock bake and relief shader, the torch light, the flame and torch drawing, the dust motes, the grain and vignette, the caption plate and the sound bed. They are the style.

Script pace: `kokoro:bm_george`, `voiceSpeed` 1.12, `lineGap` 0.5, 8 lines of 8 to 15 words = 39 s (2.4 words a second on that voice). The 6 s starter proof uses 2 lines.

## Plan before coding

1. **One staged shot per script line**, and every subject SHOWN: a line that says "horses and lions" travels from horses to lions; "red hands" ends on a clear hand; "eight legs" shows the whole bison with both leg sets. The camera is at the subject when the word is spoken.
2. **Real art only.** Paint what the real wall shows (hedge reconstructions: "researchers think"). Say in the credit line that the images are an illustrated composite, not photographs.
3. **Calm camera**: one continuous glide, no cuts, no zoom reversal; at most 16 % zoom change in 1 s; wall speed under about 190 screen px/s.
4. **Only spoken numerals appear on screen** (the checker reads the scene). A date tag must be said by the voice ("December 1994" is said, so the tag says "December 1994", not "18 December 1994").
5. Frame 0 already shows the wall, the paintings, the torch glow and the first caption.

## 1. The look in three sentences, and the signature traits

A rough limestone cave wall in real 3D relief, seen straight on, lit only by one torch held at the left edge of the frame: a warm pool of light that flickers, swings and throws long shadows from every ridge, falling off to black. Painted on the stone are Palaeolithic animals in dry charcoal and red ochre, and in the moving light they seem to shift stance. The camera glides slowly along the wall from one painted panel to the next, and the story ends in a cold white headlamp beam on a red figure.

Signature traits (each checkable on one frame):
1. Rock is a lit height-map, not a picture: ridges have a bright side and a shadow side that swing with the torch (raking light), calcite glitter in the highlights.
2. One warm light only (`#ff9945` at the source, cream `#ffe9b8` at the core) at the left edge; the right of the frame falls to near black. No fill light, no blue except the headlamp.
3. The torch is a narrow shaft with a studded ember head and a flame at the left edge, never in front of the painting and never over the caption.
4. Charcoal is dry, grainy and skips the pits of the rock: broken, thick strokes (10 to 15 px) with smudged shading, never a clean vector line.
5. Red ochre (`#802112` family) soaks into the stone and takes its colour variation: palm dots, positive or stencilled hands, a red mammoth.
6. The painted animals are full bodies, large (a whole animal spans 60 to 100 % of the frame width), with the Palaeolithic conventions: profile heads, twisted horns, bristling crest, overlapping outlines, no ground line.
7. The light moves (torch sway 20 px plus noise, flicker 6 to 10 Hz) so ridge shadows crawl and a second stance of the animal fades in and out.
8. Floor and bear paw prints sit under the caption band, so the lower third is still cave.
9. Captions in Playfair Display italic, cream, on a soft dark shadow band; the keyword glows `#f0a46a`.
10. Dust motes drift in the dark; vignette and fine grain over everything.
11. When the torch dies the frame stays dim (ember, dust, rubble), never pure black for more than about 1 s.
12. The ending switches to a white-blue headlamp cone `#cfe6ff` on a red figure.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Void | `#050302` | page, vignette corners, the dark between lights |
| Limestone light | `#8f785c` to `#b39975` | rock albedo (lit side) |
| Clay / dark stone | `#664229` | pits, deep fissures, floor |
| Charcoal | `#0b0a09` | dry strokes and smudges (95 % opaque at most) |
| Red ochre | `#802112` (lit `#b8442a`) | hands, dots, mammoth |
| Torch light | `#ff9945` source, `#ffe9b8` core | the only warm light |
| Headlamp | `#cfe6ff` (0.8, 0.9, 1.05) | ending only |
| Caption | `#efe1c2`, spoken word `#fff6e0`, key word `#f0a46a`/`#ffc08a` | text |
| Plate shadow | `rgba(6,4,2,0.78)` | band behind captions |

Ratios: lit area about 35 to 45 % of the frame, ochre at most 10 %, headlamp colour only in the last two lines. Never: blue ambient, white clean wall, coloured gradients, neon, flat cartoon fills.

## 3. Shapes and line

- Rock: a baked float height map (RGBA16F: R height, G crack, B clay, A wet) from layered noise: broad strata, ridged fbm and Voronoi pits; normals are central differences of baked + fine noise minus engraving. `uBump` 1.25.
- Light: point light `att = 1/(1+(d/fall)^2.4)`, `fall` 520/zoom, intensity 2.6, a 16-step height march for ridge shadows (`reach = min(1, 430/lxy)`), AO from curvature, ACES tone map and a warm grade.
- Charcoal strokes: seeded canvas strokes, width `w * 1.4` (horse 10.5, bison 10.5, lion 9.5), taper 0.1 to 0.45, wobble 0.35 to 0.45, `a` 0.9; shading is `blurFill` smudges at 0.16 to 0.52 alpha. In the shader the pigment skips cavities (`mix(0.5,1,cavity)`) and is modulated by `gnoise(p/2.1)` grain.
- Ochre: `od = a0.g * (0.7 + 0.5 gnoise(p/2.6)) * cavity`, smoothstep 0.08 to 0.62.
- Hands: spray halo (blur 15 px, drawn twice) then the hand carved out as bare stone, 300 dust specks around the edge.
- No outlines on rock, no drop shadows on paintings (the relief supplies them), no rounded UI corners.
- Light direction: from the left edge, slightly above; every ridge casts its shadow to the right.

## 4. Characters and objects

Painted figures are built from a few seeded strokes plus smudge, in local coordinates (nose to rump), placed with a transform `T(x, y, scale, rot, flip)`.
- Horse head (facing left, long, tapered muzzle): front line, lip, jaw, short crest with 9 hair ticks, ear; four heads stacked and offset (Panel of the Horses), the second with an open mouth; shade the cheek and the neck with 0.3 to 0.4 alpha smudges.
- Bison: humped back with 20 bristle ticks, heavy dark shoulder smudge, hanging beard (17 strokes), twisted horn pair, tail; legs in two sets (`legA` planted, `legB` the next stride, both drawn full length, 1.6x the body-to-hoof drop) so one animal has eight legs.
- Lion (stalking, head low, small round ears, whiskers, tail curved): body 620 long, ground at y 440.
- Mammoth (red): domed head, small ear, crest of ticks along the back, four stubby legs.
- Hand: stencil (above), 3 hands at 0.95 scale, rotated -0.12 to 0.3.
- Palm dot: a red disc with four finger dabs, 7 in an arc.
- Claw rakes: four parallel pale lines. Torch marks: smears 50 to 150 px long, 15 to 31 px wide, and dots, at alpha 0.4 to 0.75.
- Props: torch (shaft 6 px dark `#1a120c` tapering, ember head with speckled `#ff7a2a` cells), falling rocks (faceted, 70 to 200 px), bear paw prints (4 toes, pressed into the floor).

## 5. Typography

- Captions: Playfair Display italic 500, size 76 px at 1080x1920 (51 px at 720x1280), `maxWords` 3, `maxChars` 17, centered, one line, never wraps; colour `#efe1c2`, on-word `#fff6e0`, key words `#f0a46a`. Text shadow `0 2px 14px rgba(0,0,0,.95)`.
- Plate: a soft band, `top 1250px, height 400px`, gradient `rgba(6,4,2,0)` to `.78` at 22 % to `.82` at 76 % to 0, no border. Captions sit at `--vf-caption-at`.
- Corner tag (place or date): Playfair italic 500, 52 px, tracking 0.04em, `#e9d9b6`, top-left at `--vf-safe-top`, fades in 0.2 s before its line and out 0.3 s after. Only words the voice says.
- No headline card; no digits unless spoken.

## 6. Composition

- Safe area from the vfrey frame variables; captions in the band y 1250 to 1650 (at 1080x1920). Under the band stay rock and floor (paw prints), never empty black.
- Torch: flame base at screen (92, 1090), flame height 215 px, light 260 px off the wall. The art is centred around x 540.
- Subject scale: one animal spans 60 to 100 % of frame width; a hand cluster 70 %.
- Depth: floor strip with paw prints (bottom 25 %), pendant column and cracks mid, ceiling dark top.
- Named shot types (screen 1080x1920, T = torch):

```
 PANEL PASS         CLOSE DETAIL        WHOLE ANIMAL        ROCKFALL            HEADLAMP
 +--------+         +--------+          +--------+          +--------+          +--------+
 |  rock  |         |  rock  |          |  rock  |          | o  O   |          |  dark  |
 | ANIMAL |         | (hand) |          |BISON===|          |  o O   |          |  (  )  |
 |T  art  |         |T (hand)|          |T legs  |          | rubble |          | (RED ) |
 |  band  |         |  band  |          |  band  |          |  band  |          |  band  |
 | floor  |         | floor  |          | floor  |          | pile   |          |  dark  |
 +--------+         +--------+          +--------+          +--------+          +--------+
```
Zoom per type: panel pass 1.0 to 1.3, close detail 1.4 to 1.6, whole animal 1.1 to 1.25, rockfall 1.1, headlamp 1.1 to 0.93.

## 7. Motion

- The scene is a pure function of `t`: no `Date.now`, no `Math.random`; noise is hashed. Drive everything from `vfrey.onFrame(t)` (a dummy tween of the full length is needed so seeks fire).
- Camera: a monotone cubic Hermite path through stations `[line, seconds after line start, x, y, zoom]` keyed to the voice (`vfrey.timing`). Wall speed 100 to 190 px/s; zoom change at most 16 % in 1 s (stretch a push of 15 % over about 1.2 s).
- Torch: hand sway `20 sin(0.9 t) + 10 noise`, plus a sweep `120 sin(2 pi 0.62 (t - t0))` during the "it moves" line; flicker `1 + 0.17 (fl-0.5) 2 + 0.05 sin(37 t)` with `fl` = value noise at 8.3 and 17.1 Hz.
- Ghost stance: weight `a = 0.5 + 0.4 sin(2.6 t + phase) + 0.9 s`, `s = clamp((torchX - rest)/150)`; set weights `0.45 + 0.55 smoothstep(0.2, 0.8, a)` and the complement, so both sets stay visible and alternate.
- Rockfall: gravity 4200 px/s^2, 42 faceted stones 0.072 s apart, five screen shakes (11 px, one 22 px) decaying `exp(-7 dt)`, dust puffs at landings, rubble piles in 6 layers of 105 px.
- Torch death: the flame shrinks and reddens, light `2.6 (0.36 + 0.64 k^2)`, dust motes drift in the dim, the headlamp clicks on 0.15 s into the next line.
- Forbidden: whip pans, zoom reversals, cuts, shake outside the rockfall, bouncing text, any motion faster than the table.

## 8. Transitions

There are none between shots: the camera glides, panels meet on the same wall. The only changes of state: (1) torch to darkness over about 1 s (`smoothstep(tOut - 0.5, tOut + 0.3)` of a 0.4 black overlay plus motes), (2) the headlamp click: light switches to a cold cone in 0.12 s with a 0.06 s black blink. Forbidden: dissolves, wipes, zoom punches, glitch.

## 9. Sound

`scripts/make-bed.py` (stdlib only, seeded, stereo 44.1 kHz) builds: a dark drone (D1 38, A1 45, D2 50, A2 57 with slow beating), cave air (low-passed noise), torch crackle (poisson, 16 clicks/s, fades as the torch dies), water drips in the quiet (every 1.4 to 4 s, 0.09 gain), soft gallop thumps in the line where the animal moves (3 per 0.78 s), five rockfall booms plus gravel, a headlamp click, and a thin Dm pad (D3 50, A3 57, D4 62, F4 65) from the lamp. Reverb wet 0.28. Run:

`python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --out music/bed.wav [--fall-line 5 --lamp-line 6 --run-line 3]`

then `vfrey tick ... --music music/bed.wav --music-source generated:make-bed.py`. The tick ducks under the voice and normalises to -14 LUFS, true peak under -1 dBTP. Cues come from the timing file: the rockfall at line `fall` start + 0.5 s, the lamp at line `lamp` start + 0.15 s.

## 10. Shot plan template (30 to 40 s)

| Line | Seconds | Shot type | Camera | Subject shown |
|---|---|---|---|---|
| 0 hook (the claim) | 0 to 5 | PANEL PASS | z 1.15, slow drift | the first painted panel, caption on word 1 |
| 1 the place and what is painted | 5 to 11 | PANEL PASS to CLOSE DETAIL | glide across 2 panels, z 1.1 to 1.5 | each animal named, then the hands |
| 2 the surprise | 11 to 15 | WHOLE ANIMAL | z 1.25 to 1.1 | the animal with both stances |
| 3 the explanation | 15 to 19 | WHOLE ANIMAL | hold, torch sweeps | stances alternate with the torch |
| 4 later visitors / the other marks | 19 to 25 | PANEL PASS | z 1.1, long glide | the marks panel |
| 5 the turn (sealing, loss) | 25 to 29 | ROCKFALL | z 1.1 | stones, dust, torch dies |
| 6 the rediscovery | 29 to 34 | HEADLAMP | z 1.1 | cold cone on the wall, date tag |
| 7 payoff | 34 to 39 | HEADLAMP | z 1.1 to 0.93 pull-out | the red figure, the quote |

## 11. Reference frames

- `ref-1.jpg`: hook, horses in the light with the torch at the left edge. Copy the torch position, the light pool and the stacked charcoal heads.
- `ref-2.jpg`: lion and hand cluster. Copy the hand stencil clarity and ochre on stone.
- `ref-3.jpg`: the bison with both leg sets. Copy the full body at width, the dark shoulder smudge and the second stance.
- `ref-4.jpg`: the headlamp mammoth. Copy the cold cone, the white vignette and the red figure.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

Start from `starter.html` with its bundled sources in the skill folder (`util.js cfg.js art.js shaders.js main.js`): copy them next to `index.html` in `scenes/<idea>/`, then edit `cfg.js` (`path` stations, `cues`, `tags`) and the painted subjects in `art.js`. Test with `vfrey render --scene scenes/<idea> --engine vfrey-render --frame 8 out.png`. The 6 s proof in `proof/` renders the same starter on a different topic.

## 13. Do / Don't, and the final checklist

Do
1. Light the wall from the left edge and let ridge shadows crawl as the torch sways.
2. Keep the torch at the side edge; the paintings are the subject.
3. Paint whole animals at a large size with grainy charcoal and smudged shading.
4. Give every spoken subject its own staged shot, shown at the moment it is spoken.
5. Make the second stance visible at least at 45 % so it reads as eight legs.
6. Keep the caption band shadowed and the lower third cave (floor, paw prints).
7. Keep the dark between lights under about 1 s; fill it with ember, motes and rubble.
8. Hedge reconstructions in words ("researchers think").
9. Use one seeded random source per element; everything repeats on seek.
10. End on the cold headlamp and the red figure.

Don't
1. Do not put the torch in the middle of the frame or over a caption.
2. Do not draw clean vector outlines; no uniform stroke widths.
3. Do not light the wall evenly or add a blue fill.
4. Do not zoom in and out, cut, or whip pan.
5. Do not shake the camera outside the rockfall.
6. Do not put digits on screen that the voice does not say.
7. Do not paint a Gravettian scene and call it a photograph; say composite.
8. Do not use stock cave photos or generated images.
9. Do not leave the frame pure black for a second.
10. Do not use more than two type sizes or any font but Playfair.

Final checklist on a 12-frame contact sheet (one line per trait): relief with raking shadows; one warm light at the left edge; torch small at the edge and clear of captions; charcoal grain; ochre soaks into stone; large whole animals; moving second stance; floor under the caption band; Playfair italic captions on a shadow band; dust motes; no black longer than 1 s; cold headlamp ending; no digits unsaid.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start cave-wall scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path cave-wall)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey cave-wall style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
