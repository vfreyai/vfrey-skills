---
name: vfrey-style-carved-tide
description: "Use when the chosen video style is Carved Tide (vfrey-style-carved-tide), or the person asks for a folk tale, myth or legend told as a hand-printed woodblock, a Dong Ho or East Asian woodcut look, flat colour blocks on handmade paper, curling indigo waves with foam crests, or an Asian folklore story with gods, kings and animals. Teaches a look, not a topic."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Carved Tide
  style-summary: A folk woodblock print in vermilion, indigo and ochre, with waves rolling across handmade paper.
  style-best-for: folk tales, myths and legends
  style-poster: carved-tide.jpg
  style-preview: carved-tide.mp4
---
<!-- style-bible: v2 -->

# Video style: Carved Tide

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`: one 2D canvas in 720x1280 design units, a DOM HUD for title, name tags, seal and caption plate, GSAP, engine `vfrey-render`). The script, voice and facts are yours. A folk tale is a legend: say so on screen and never present it as history.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words are the proof film's (Thanh Giong, four lines): title "THÁNH GIÓNG", seal "A LEGEND", keys, the tag IRON HORSE and four shots. Replace the `CFG` block; keep its shape (`title`, `sub`, `seal {a,b,line,word}`, `keys`, `shots[]`, `tags[]`). Shots are drawn from `CTKINDS` (`hero`, `pair`, `beast`, `land`); for anything else write a new kind in `ct-shots.js` with the same `{ cam(p), draw(c, t, p) }` shape.

Script pace: Kokoro `bm_george` at speed 0.92, `lineGap` 0.45, 2.3 words a second on that voice. Nine lines of 8 to 14 words give 36 to 40 s, one shot per line. A 4-line clip needs about 10 s.

## Plan before coding

1. One staged shot per line, never one picture with the line changing. Each shot has its own figures and a beat on a spoken word.
2. Only spoken numerals on screen (`frames.numbers`). "Nine" is spoken, so "NINE TUSKS" tags are fine.
3. Frame 0 already shows the title block, both rivals and the sun. Nothing is still entering.
4. Faithful tale from at least two sources, versions named in the notes. Say "legend".

## 1. The look in three sentences, and the signature traits

A hand-printed folk woodblock: flat colour blocks (vermilion, indigo, ochre) held by a black key line on warm handmade paper, each colour printed from its own block so it sits a few pixels off the line. Flat-faced figures with wide sleeves, almond eyes and red cheek dots stand in front of curling indigo waves with paper-white foam claws. Everything slides and rises like cut paper; the camera barely moves.

Signature traits (each checkable on one frame):
1. Paper `#ECDDB6` with fibres, speckle and uneven ink dropouts; never white, never clean.
2. Misregistration: each plate (paper, black, indigo, red, ochre) is offset 1 to 3 px, set per shot (`CT.setReg(shot + 3)`).
3. Black key line, 3 to 5 px, with a thinner uneven second pass.
4. Three-colour limit plus black and paper; tints `indigoL`, `indigoM`, `redL`, `ochreL` only.
5. Waves: leaning swell, hook, three to five separate paper foam claws, banding ramp indigoL, indigoM, indigo.
6. Figures: big head, almond eyes, vermilion cheek dots, visible hands with fingers, wide sleeves, kind presets.
7. A thick print border with red corner blocks, every frame.
8. Title as a vermilion block with ochre offset shadow; the LEGEND seal slams on its word.
9. Name tags: paper cards, italic Playfair 36 px, black border, red offset, rotated 2 degrees.
10. Caption plate: paper card, 5 px black border, red offset, words Playfair 800 at 72 px, spoken word black, keyed words vermilion.
11. Texture overlay on top of everything: one normal and one multiply canvas, baked once.

## 2. Palette
paper `#ECDDB6`, paperD `#D8C48E`, black `#1B1613`, indigo `#1F3B66`, indigoM `#4E6A93`, indigoL `#8CA0B8`, vermilion `#C4301E`, redL `#DB7C64`, ochre `#D9A233`, ochreL `#EBCB7C`. No gradients, no glow, no drop shadow other than the printed offset.

## 3. Shapes and line
Paths are SVG strings in `Path2D`. Fill, then stroke with `CT.ink(c, path, colorName, lineWidth)`; the engine offsets each plate and draws the key line twice. Outlines are slightly uneven. Curves are cubic, corners are cut straight like a knife.

## 4. Characters and objects
`CTA.person(c, opts)` kinds: `son`, `thuy`, `mi`, `king`, `herald`, `guard`, `farmer`, `woman`. Options: `x, y, s, t, expr` (calm, angry, sad, happy), `look`, `armR/armL: [shoulder deg, elbow deg, "open"|"fist"]`, `walk`, `flip`. Animals in `CTB`: `elephant`, `rooster`, `horse`, `crab`, `shrimp`, `howdah`. Scenery in `CTS`: `waveRow`, `crest`, `cloud`, `mountain`, `sun`, `hall`, `house`, `bamboo`, `palm`, `rain`, `bolt`.

## 5. Typography
One face: Playfair Display. Title 44 px 900, subtitle italic 36, tags italic 36 px 800, captions 72 px 800. Never a second family; max two sizes per card.

## 6. Composition
Subject in the middle two thirds; the caption plate sits at y 740 to 830; the area under it is always scene (waves, ground, carpet). Tags sit above the plate, never over a face. Frame is a 22 px border. Two rivals sit left and right, the prize between them.

## 7. Motion
Entrances: slide 300 to 560 px with `out3` over 0.7 s, like paper pulled onto a board. Waves scroll and roll (`speed` 16 to 26 px/s, alternating direction per row). Figures breathe and lean 1 percent. The camera zooms at most 3 percent per shot, no reversals. Every frame is a pure function of t.

## 8. Transitions
A hard cut a hair before each line (block lifted, block laid). No fades, no wipes.

## 9. Sound
`make-bed.py`: low D and A drone with a breathing filter, dan tranh runs (Karplus-Strong), dan bau glides, bamboo flute phrases, a wood knock (mo) on each cut, drums and thunder for storms, sea swell under all. `make-cues.js` writes the cues from line times. Mix at -14 LUFS, true peak at or below -1 dBTP with `alimiter`.

## 10. Shot plan template (30 to 40 s, one shot per line)
hook (rivals and prize), setting (court or village), the task or rule, the three marks of the prize (tally tags), first hero move, rival's move, the struggle, the turn, the legend seal with the lasting result.

## 11. Reference frames
`ref-1.jpg` title and rivals, `ref-2.jpg` the court, `ref-3.jpg` the gifts, `ref-4.jpg` the storm.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation
`starter.html` plus `ct-base.js` (print engine), `ct-art.js` (figures), `ct-beasts.js`, `ct-sea.js`, `ct-shots.js` (the nine film shots and `CTKINDS`). Copy them next to `scenes/<idea>/index.html`, rename the starter to `index.html`, edit `CFG`, write the script, run `vfrey tick`. Then `make-cues.js` and `make-bed.py` for sound.

## 13. Do / Don't, and the final checklist
Do: tell a real tale faithfully and call it a legend; show every figure's face and hands; keep the palette; count objects with tally tags; read the film every 0.5 s at full size.
Don't: vector gloss, gradients, glow, smooth clip-art edges, a second font, camera zoom loops, wrapping captions, empty area under the plate, a number the voice does not say.
Checklist: `frames.numbers` passes, motion grade maxxed, captions at least 48 px, tags at least 34 px, -14 LUFS, true peak at most -1 dBTP, 3 MB or less.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start carved-tide scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path carved-tide)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey carved-tide style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
