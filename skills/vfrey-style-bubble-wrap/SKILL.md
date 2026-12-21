---
name: vfrey-style-bubble-wrap
description: "Use when the chosen video style is Bubble Wrap (vfrey-style-bubble-wrap), or the person asks for a bubble wrap video, an oddly satisfying popping video, a chain reaction, doubling or exponential growth, a game-like combo counter, a fun science fact about numbers that explode, or molecules inside air pockets. Teaches a look, not a topic: a three.js sheet of glossy pink and blue pockets, one pop setting off the next, numbers popped out of the sheet, a COMBO counter and a bright arcade sound bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Bubble Wrap
  style-summary: A sheet of air pockets pops in chain reactions that count out doubling numbers.
  style-best-for: exponential growth, chain reactions
  style-poster: bubble-wrap.jpg
  style-preview: bubble-wrap.mp4
---
<!-- style-bible: v2 -->

# Video style: Bubble Wrap

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html` plus a bundled three.js script `scene3d.js`, engine `vfrey-render`). The script, voice and facts are yours; the picture is one sheet of air pockets whose pops carry the idea.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words are the proof clip's: the chip "64 chessboard squares" in `cfg.json`, `number` "64" and `popWord` "POP!". Replace the chip text (`line`, `word` regex on the spoken word, `text`, `y`), set `number` to a figure the voice says, and keep or change the pop word. One chip per number the voice says; no digit the voice does not say. The fixed chrome that may stay: the navy COMBO counter.

Like the real 3D style, this one needs three.js and esbuild installed into the project once (network; ask the person first) and a GPU (Apple Silicon is proven; never the cloud render). Setup and bundle are in `helpers.md`.

Script pace: Kokoro `af_heart`, `lineGap` 0.6, 2.7 words a second on that voice. Seven lines of 9 to 16 words give 36 to 38 s and seven shots; a 4-line clip needs about 12 s.

## Plan before coding

1. One shot per script line, cut 0.12 s before the line starts; the hero picture changes at every cut and again inside the line (a new wave, the spiral speeding up, a digit popping).
2. The first pop is on frame 0 to 0.3 s: the hook is a pop and the COMBO counter, not a title.
3. The only numerals on screen are numbers the voice says (`frames.numbers`); a chip appears on its spoken word.
4. State the real fact and what is a model: a pocket stands for one cell or one step, and say in the notes what a pop stands for.

## 1. The look in three sentences, and the signature traits

A sheet of glossy pink (`#FF2E80`) and blue (`#1466FF`) domed air pockets sits on a deep navy floor, lit by one soft rectangular window highlight from the upper left and a thin rim light, with tiny ball-and-stick molecules jostling inside each pocket. One pop crumples a pocket into dark crinkled film, throws a pressure ring that makes its neighbours wobble, and sets off the next; the COMBO counter in the corner climbs with each wave. At the end a number or word is popped out of the sheet as yellow glass and the whole sheet bursts.

Signature traits (each checkable on one frame):
1. Pocket domes of radius 0.44 and height 0.36 on a pitch of 1, pink and blue mixed at random, glossy: a rectangular window reflection with a cross bar and a thin side strip on every dome.
2. A deep navy floor `#0A0D33` to `#1F2780` with a dotted pattern and a pale ring seat under each pocket, a soft pool of light around the camera target.
3. Molecules inside the pockets: small ball-and-stick chains (grey-teal, rose, white), jostling on seeded paths.
4. A popped pocket is flat, dark and crinkled, with a bright flash (0.045 s) and a pressure ring; neighbours within 3.2 pockets wobble as the ring passes.
5. A COMBO counter top right: navy plate `#1D2160`, pink border `#FF4F9E` 0.9 vw, yellow `COMBO` and white `x24`, bumping on each wave.
6. Doubling waves 1, 2, 4, 8, 16 (one generation per beat) and a spiral of pops accelerating outward.
7. Numbers popped out of the sheet in a 7 x 9 pixel font: the digit cells glow yellow, pop one after another along a continuous stroke, then a burst of rings.
8. Yellow capsule bacteria (`#FFD23F`) as the one non-pink, non-blue subject, in the macro shots.
9. Round navy chips with a yellow border carrying one fact each ("20 min = 2 cells"), in Titan One and Baloo 2, always above the caption band.
10. The caption: a pale plate `#EEF0FF`, dark indigo text `#262A6E`, the spoken word in pink `#E0428E`.
11. Cuts between wide oblique, macro on one big dome and top-down views; the camera rests and the sheet moves.
12. Sound: a layered pop (click, thump, falling bloop, crinkle) with varied pitch, a rising ting per wave, level-clear jingle, 130 BPM square-wave arpeggio.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Floor / background | `#0A0D33` to `#1F2780` | the whole frame behind pockets |
| Pocket pink | `#FF2E80` (shader `1.0, 0.18, 0.5`) | half the pockets |
| Pocket blue | `#1466FF` (shader `0.08, 0.4, 1.0`) | the other half |
| Window highlight | `#FFFAF2` | the softbox reflection |
| Gold | `#FFD23F` | bacteria, popped digits, chip border, COMBO text |
| Plate navy | `#1D2160` | COMBO, chips, clock |
| Pop pink | `#FF4F9E` / `#E0428E` | COMBO border, caption word |
| Caption plate / ink | `#EEF0FF` / `#262A6E` | captions, number card |

Ratios: pockets 55 to 85 percent of the frame, navy floor 10 to 25, gold at most 10 outside a digit shot (where it may reach 30). Never use pure black, grey, a green accent, or a third pocket colour.

## 3. Shapes and line

- No outlines on 3D; the shading does the work. HUD plates have a 0.5 to 1.0 vw border and a hard `0 1vw 0` drop shadow `rgba(8,10,40,0.6)`.
- Pocket: instanced dome (`R_DOME 0.44`, `H_DOME 0.36`) with a skirt ring, refraction of the floor through the dome (`refract` at 0.74), a tint mix of 0.62, a fresnel rim, the softbox direction `(-0.55, 0.55, 0.62)` and a side strip direction `(0.85, 0.1, 0.5)`.
- Popped state: the dome flattens over 0.16 s (`smoothstep(0.04, 0.2, t - tPop)`), turns dark and crinkled, with a pale flash over 0.045 s.
- Rings: additive pink rings (`#FF4D9E`) expanding from each pop, instanced, count from the schedule.
- Light: a single window highlight and rim; one coherent direction.

## 4. Characters and objects

No figures. The objects:
- Pocket sheet: 18 columns x 34 rows, 612 instanced pockets. Each pocket has its own pop time, wobble time and amplitude in a data texture swapped per shot.
- Molecule: 2 to 5 balls joined by sticks, radius 0.04 to 0.07, seeded jostle.
- Bacterium (E. coli): a yellow capsule, 2.2 to 1 aspect, two highlights, dividing by parting into two halves that each grow back.
- Digit: 7 x 9 pixel glyph, two cells thick, drawn with pockets turned to yellow glass.
- Chips, clock, food crumbs and a food bar (in the film): navy plates with gold borders.
- Pop word: `POP!` in Titan One, yellow with a navy stroke, a 0.7 to 1.2 scale pop on the first pop.

## 5. Typography

| Role | Spec |
|---|---|
| Caption | Baloo 2, `size: 84` in `vfrey.captions` (about 56 px at 720), `plate: "line"`, `maxWords: 3`, `maxChars: 16`, one line only |
| COMBO | Titan One 6.4 vw (46 px at 720), `COMBO` gold, the count white |
| Chip | Titan One 6.2 vw (45 px at 720); a small chip 5.4 vw (39 px) |
| Pop word | Titan One 11.5 vw with a 1.1 vw navy stroke |
| Number card | label Baloo 2 800 5 vw, number Titan One 12.5 vw pink on `#EEF0FF` |

Every label is at least 34 px at 720 x 1280. No other text.

## 6. Composition

- The sheet fills the frame edge to edge (full bleed, no card on a flat ground). The caption band is bottom at about 70 percent (`--vf-caption-at`); the chips sit at 0.5 to 0.62 of the height, above it; COMBO is top right at 10.8 percent.
- The area under the caption is sheet too: the pockets run to the bottom, so the lower third is never empty.
- Cameras: WIDE oblique (`el 56 d 26 fov 30`), MID spiral (`el 60 d 44`), TOP-DOWN for digits and rows (`el 90 d 36 to 56`), MACRO on one big dome (`el 60 d 5.6`, `shift 0.13`). Targets are lowered with `shift` so the subject sits above the caption.
- Shot types:
```
 wide (waves)        macro (one cell)     top (digits)
 [COMBO x4   ]      [ label      ]       [COMBO x72 ]
 [ pops, rings ]    [  big dome  ]       [ yellow   ]
 [ pocket sheet]    [  capsule   ]       [  digits  ]
 [ caption     ]    [ caption    ]       [ caption  ]
 [ more pockets]    [ pocket edge]       [ pockets  ]
```
- Depth: pockets mid, floor far, wobble and flash near; a soft pool of light around the target.

## 7. Motion

- The camera rests on every cut. Allowed: a slow 2 to 3 percent creep over a shot. Forbidden: a constant zoom or sway.
- Pop: instant at `tPop`, flatten 0.16 s, wobble wave outward at 5.2 pockets a second inside radius 3.2 (amplitude `1.1 / (0.8 + dist)`).
- Doubling waves: five generations, one per `min(0.9, (dur - 0.6) / 5)` seconds, generation `g` pops `2^g` pockets 0.05 s apart.
- Spiral: pops at `a + D * (q / n) ^ 1.7`, so they accelerate from a trickle to a burst; every third pocket throws a ring.
- Digits: 0.034 s a cell along a continuous stroke, then the sheet bursts 0.15 s later in four rings.
- COMBO counter bumps on each wave: scale `1 + 0.16 * exp(-9 * (t - tWave))`.
- Ambient: molecules jostle on seeded paths, capsules turn; the sheet is never still.
- Forbidden: `Date.now`, `requestAnimationFrame`, `Math.random`, a cut that holds still over 2 s, a number the voice does not say.

## 8. Transitions

1. Hard cuts on the line start (0.12 s before), instant, with a short whoosh.
2. A pressure ring that crosses the cut (the new shot opens mid-wave).
Forbidden: crossfades, wipes, flashes, zoom punches, any 2D transition.

## 9. Sound

Pure python, `make-bed.py` (standard library only, deterministic): a 130 BPM square-wave arpeggio over C, Am, F, G chords (gain 0.016), a triangle bass on the beat (0.05), a soft hat (0.008), and per cue from `cues.json`: `pop` (click, thump, falling bloop and a film crinkle at gain 0.34 plus a higher layer 0.1, pitch varied), `ting` (bright chime, 0.1), `split` (0.22), `tick` (0.14), `eat` (0.12), `down` (0.12), `jingle` (rising C major arpeggio and sparkle, 0.14), `coin` (0.1), `whoosh` (0.1). Dense runs are turned down so a spiral is a roll. Integrated -14 LUFS, true peak about -1.4 dBTP after AAC.

1. Make the video once so `vfrey/timing.json` has the voice times.
2. `node make-cues.js timing.json > scenes/<idea>/cues.json` (it reads `schedule-starter.js` and `cfg.json` next to it).
3. `python3 make-bed.py --timing timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
4. In the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey bubble-wrap style)", "volume": -15, "duck": false}` and render again.

## 10. Shot plan template (36 to 38 s, seven lines)

| Line | Kind | Picture | Camera |
|---|---|---|---|
| 1 hook | `waves` | one pop, then 2, 4, 8, 16 on the line, COMBO counting up | WIDE |
| 2 | macro | one big dome with the subject (cell, atom, coin) and a label | MACRO |
| 3 | `spiral` | the subject repeated step by step, a chip per step on its word | MID |
| 4 | rows | a set of rows popping one at a time (hours, years, generations) with a clock label | TOP |
| 5 | `spiral` or `number` | the big result: accelerating spiral, then the figure on a pale card | MID, TOP |
| 6 | macro | the limit, the caveat or the catch, shown inside one dome | MACRO |
| 7 payoff | `number` | the closing number popped out of the sheet, burst, held to the end | TOP |

A 4-line clip uses 1, 3, 5, 7.

## 11. Reference frames

In this style's package folder, not installed into projects: `ref-1.jpg` (the first pop in the wide sheet, COMBO x1, one crumpled pocket), `ref-2.jpg` (macro: one big dome with a yellow capsule splitting, a label chip above the caption), `ref-3.jpg` (rows popped to gold glass with a clock-style chip and the COMBO counter), `ref-4.jpg` (a packed dome of capsules with molecules, the limit shot). Copy from them: the glossy pink and blue domes with the window highlight, the navy floor, the gold, the molecules in each pocket, and where the chips sit.

## 12. Reference implementation

`starter.html` plus `scene-starter.js` (with `schedule-starter.js` and `cfg.json`) is the film's own scene made configurable: `cfg.json` holds the plan, the number and the chips. Copy as `helpers.md` says, bundle, then change `cfg.json`, the script and the cameras. `film-scene.js`, `film-schedule.js`, `film-cfg.json` and `film-make-cues.js` are the full seven-shot film for the macro, hours and food shots. The starter was proven on another topic (a 6 s clip about the 64 squares of a chessboard, grade maxxed).

## 13. Do / Don't, and the final checklist

Do:
1. Do put a pop on frame 0 to 0.3 s.
2. Do let each pop send a ring and wobble its neighbours.
3. Do make the counter climb with each wave, and the sound rise with it.
4. Do keep the sheet full bleed, including under the captions.
5. Do cut on the line start and change the picture inside each line.
6. Do pop numbers out of the sheet with a continuous stroke, then burst.
7. Do keep chips and labels at 34 px or more at 720 and above the caption band.
8. Do bake the pop schedule from the spoken word times, so picture and sound agree.
9. Do vary pop pitch and turn dense runs down.
10. Do show the subject (the cell, the atom) inside a dome, not only a label.

Don't:
1. Don't put a card on a flat ground; the sheet is the ground.
2. Don't use a third pocket colour, grey, or a green accent.
3. Don't pop a number the voice never says.
4. Don't let the camera zoom constantly or sway.
5. Don't leave the sheet unchanged over 2 s.
6. Don't use a flat, matte or sticker look: keep the gloss and the window highlight.
7. Don't put a chip under the caption plate.
8. Don't pop more than two digits on the 18-column sheet.
9. Don't use `Math.random` or real time; seed everything.
10. Don't send it to a cloud render or a machine with no GPU.

Final checklist on the 12-frame contact sheet (`ffmpeg -v error -y -i videos/<file>.mp4 -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`):
- [ ] Glossy pink and blue domes with a window highlight in every tile.
- [ ] Popped dark crinkled pockets and rings in most tiles.
- [ ] The COMBO counter in the same corner, rising across tiles.
- [ ] At least one macro dome with the subject inside it.
- [ ] A number or word popped out in yellow in at least one tile.
- [ ] A pale caption plate, one line, in the same place; chips above it.
- [ ] Pockets run under the caption in every tile (no empty lower third).
- [ ] Every digit on screen is a number the voice says.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start bubble-wrap scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Frame 0 already shows a whole word and a picture of the first noun: nothing is still entering.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path bubble-wrap)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
