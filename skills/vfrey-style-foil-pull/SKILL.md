---
name: vfrey-style-foil-pull
description: "Use when the chosen video style is Foil Pull (vfrey-style-foil-pull), or the person asks for a collectable card pack opening, trading cards that slide out of a foil pack, a rarity reveal, a holographic rainbow foil card, stats on a card, or comparing three things by their numbers. Teaches how to build, light, animate and score that look as one three.js scene for any topic: a torn foil pack, three cards in common, rare and ultra rare, a custom holographic shader, a 3D turn that shows three stat rows, held camera cuts and a glass-pad sound bed with foil, card and sparkle accents."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Foil Pull
  style-summary: A foil card pack is torn open and the rarest card shines with a holographic rainbow.
  style-best-for: rankings, rarity, records
  style-poster: foil-pull.jpg
  style-preview: foil-pull.mp4
---
<!-- style-bible: v2 -->

# Video style: Foil Pull

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html` plus a bundled `scene3d.js`, one WebGL canvas, three.js 0.187, engine `vfrey-render`); script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds. Start from `starter.html` + `scene-starter.js` + `art.js` + `schedule.js` next to this file (setup in `helpers.md`; `npx vfrey styles start foil-pull scenes/<idea>` copies them). The starter is the showcase film's scene: a pack, three mineral cards, an ultra rare diamond. Change the content in `art.js` (`PACK`, `DECK`, `MIN`, `ROWS`) and `schedule.js` (`CFG`), keep the structure. Sound: `make-cues.js` and `make-bed.py`.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words are the example film's: "FACETS", "MINERAL CARDS", "QUARTZ", "SAPPHIRE", "DIAMOND", "SiO2", "Al2O3". They are in `art.js` (`PACK`, `MIN`) and the matching spoken words in `schedule.js` (`CFG`). The chrome words HARDNESS, DENSITY, REFRACTION (`ROWS`), COMMON, RARE and ULTRA RARE may stay when the topic has the same three kinds of number, otherwise change `ROWS`.

Script pace: `kokoro:af_heart`, `lineGap` 0.5, nine lines of 7 to 11 words give 36 to 40 s. Fewer than nine lines drop the last shots (4 lines: pack, card one, card two, the turn).

## Plan before coding

1. **Every script line changes the hero picture and finishes before the line ends.** Pack, card, card, turn, reveal, three stat rows, a twist prop, the final spread. No hold past 3 s.
2. The only numerals on a card are numbers the voice says; a stat fills when its number is spoken, not before.
3. Frame 0 already shows the whole pack with a word on it: the foil is mid-tear, sparkles are out.
4. The ultra rare card is the only holographic thing in the film, and only after the line that says it turns.

## 1. The look in three sentences, and the signature traits

A violet-to-ink stage with faint geometric facets, a dark mat on a table, and one tall foil pack lit by a warm key light and magenta and cyan rim lights. Cards are chamfered slabs with a bold card name, an art window, a rarity ribbon and three stat rows, and every one throws a real shadow. The last card is a prism: a rainbow film follows the viewing angle, diffraction lines and glitter run over it, and light rays fan behind it while it turns.

Signature traits (each checkable on one frame):
1. A pack standing on a mat, 2.1 x 3.5 units, a teal-to-violet-to-magenta foil gradient, a crimped jagged top edge, a big rounded brand word, a ribbon, a faceted gem emblem, a gold diamond-shaped "3 CARDS" badge.
2. The pack tears at the top: a bent foil strip flies off and bounces once, sparkles burst from the tear.
3. Cards with unequal chamfers (two corners cut deep, two shallow), a 3-stop metallic frame, a dark panel behind the stats.
4. Three rarity pips: a diamond glyph row (1, 3 or 5 lit) beside the card name; rarity word on the ribbon.
5. Stat rows 190 px tall on a 1024 x 1434 card texture: a 62 px label, a 104 px value, a 58 px unit, a pip row or a bar.
6. Each card has its own colour world (violet quartz, blue sapphire, white-silver diamond) and a hand-drawn art window with sparkles.
7. The ultra rare card turns in 3D (a 180 degree flip with a slight tilt), its back is a patterned card back with a gem emblem.
8. Holographic film: rainbow that shifts with the view angle, 300-line diffraction hatch, a sweeping light band, twinkling grid glitter, masked to the art window and name.
9. Light rays (a 9 x 9 plane behind the hero with two angular beam families (11 and 23 per radian, slowly drifting) tinted by the rainbow) behind the hero while the foil is lit.
10. A floating gold-notched compare chip ("QUARTZ 1.54") when a number is compared with an earlier card.
11. Captions in a white plate, Baloo 2 800, 92 px, one to three words, spoken word in violet `#7A3FF2`.
12. Held camera shots cut on the beat; a 1.8 % slow creep inside each; a vignette over all.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Stage ground | `#0B0A1E` `#17114A` `#3A2C7A` | page background and the radial wall gradient (centre `#3A2C7A`, mid `#17114A`, rim `#08061C`) |
| Table / mat | `#0A0A24`, mat tint `#7C84A8`, sheen `#6C8CFF` | the floor; the mat has fine ridges |
| Key / fill | `#FFE9CC` spot 330, `#7CA8FF` fill 0.9, hemisphere `#7E7CFF` over `#140C28` | one warm key from upper left, a cool fill from the right |
| Rim lights | `#FF4FD8` (left back), `#3FE0FF` (right back), intensity 120, 200 while foil is lit | the coloured edge on every card |
| Pack foil | `#2FB8A6` teal to `#6A5BE0` violet to `#E070D0` magenta; brand word `#EDE6FF` | the pack front |
| Quartz card | frame `#EDE8FA #A79DCB #5C5480`, panel `#18142C`, accent `#B9A4FF`, glow `#7F62D8` | common |
| Sapphire card | frame `#BFD6FF #5B86D8 #1B3A8A`, panel `#091840`, accent `#6FC3FF`, glow `#2C66E8` | rare |
| Diamond card | frame `#FFFFFF #C9D7EE #7F8DB0`, panel `#07081A`, accent `#FFFFFF`, glow `#5F7BFF` | ultra rare |
| Gold | `#FFD36B` | badge, compare chip, ghost marker; never more than 3 % of the frame |
| Caption plate | `#F6F1FF` plate, `#1B1236` text, `#7A3FF2` highlight | caption band |
| Light rays | `#7FD8FF` `#FF8AD8` `#FFE08A` | behind the hero only |

Ratios: violet and ink 60 % of the frame, card faces 25 to 35 %, holographic rainbow only on the ultra rare window and the rays (at most 15 %). Every new card gets its own hue family: a dark panel (`panel`), a lighter `panel2`, one `accent` and one `glow`, a `gem` ramp of four. Never use: flat white or black fills, a UI blue, a cartoon outline, pastel milk, a second rainbow on any card but the last.

## 3. Shapes and line

- Card silhouette: `cardPath` with chamfers 128 px (top-left, bottom-right) and 44 px (the others) on the 1024 x 1434 texture; a 3-stop metallic gradient frame 28 px wide, an inner 6 px dark line.
- Card slab: 0.045 deep in 3D, side `#1B1B2C`, face plane 0.0215 in front, so edges catch the rim lights.
- Art window: rounded chamfer, a backdrop (radial glow, 40 faint facets, a floor ridge), a subject drawn with polygon facets (a crystal cluster of 7 hexagonal prisms with a pyramid tip, a wide oval brilliant, a round brilliant), 3 to 4 four-point stars `rx 24 to 64`, edge vignette 42 %.
- Stat bars: height 38 px, a 16 % white track, accent-to-white gradient fill; hardness is 10 pips 52 px wide with 6 px gaps; the ultra rare uses pure white fills.
- Texture recipes: foil crinkle (`paintCrinkle`: six summed sine waves at random angles, plus or minus 10 grey levels), ridge mat (`paintRidges`), card back (`paintBack`: a lattice of nested lozenges on `#1E1650` to `#0E0A2E`, frame `#E8D9FF` to `#3B2A86` with a gem emblem and the brand).
- Light: key from upper left (`-8.5, 12, 9`) with a 2048 PCF soft shadow (radius 4, bias -0.0003); shadows are real, never painted.

## 4. Characters and objects

There are no characters; the hero is a card. Build one with `makeCard(def)`: a chamfered slab mesh, a face plane with the shader material (`faceMat`), a stat plane above it (separate texture redrawn only when its state key changes), a compare chip plane. A card is defined only by data:

```js
MIN.topaz = { key: "topaz", art: "oval", name: "TOPAZ", formula: ["Al","2","SiO","4","(F,OH)","2"], rarity: 1, rarityWord: "COMMON",
  hard: 8, dens: 3.53, ri: 1.62, frame: ["#FFE9CC","#D99A4A","#7A4410"], panel: "#1E1006", panel2: "#3A1F0C",
  accent: "#FFC070", glow: "#E58A20", ink: "#FFF3E2", gem: ["#5A2E08","#C9741A","#FFC46B","#FFF1D2"] };
export const DECK = ["topaz", "ruby", "diamond"];
```
Stock props: the foil pack and its torn strip, three cards, the card back, a ball-and-stick diamond-cubic lattice cell (18 dark spheres of radius 0.17, silver bonds), a pencil (teal body, pink eraser, glowing lead), a glitter spark system (up to 120 four-point sparks), light rays, a floating compare chip. A new prop is a small three.js group placed on the mat at `z 1.2` and scaled 0.6 to 0.75 so it never covers the hero card.

## 5. Typography

- Captions: `Baloo 2` 800 (bundled), 92 px, `#1B1236` on a `#F6F1FF` plate (`plate: "line"`, `style: "box"`), highlight `#7A3FF2` with white text, `maxWords 3`, `maxChars 15`, one line only. At 1080 x 1920 the band starts at about y 1350.
- Card name: Baloo 2 800, about 110 px, caps, left aligned in a 128 px chamfered header; rarity word 54 px on the ribbon.
- Stat label `Google Sans Flex` 800 62 px caps, value Baloo 2 800 104 px, unit 58 px accent colour. Every on-screen label is at least 34 px at 720 x 1280.
- Pack: brand word Baloo 2 800 about 190 px, sub line 62 px in a ribbon, badge 74 px.
- No other text, no title card.

## 6. Composition

- Safe area: the hero card sits between y 100 and 1190 of 1920 and is 57 % of the frame height in the held shots; the caption band owns y 1350 to 1500; the strip under it is mat and the two earlier cards lying face up, never empty.
- Subject scale: card 55 to 70 % of the height; the pack about 60 % of the height in shot A.
- Depth: wall (flat gradient) far, the mat, the cards, rays behind the hero, sparks and near props in front.
- Lower third: the earlier cards lie on the mat in a fan under the caption band from the reveal on; a pencil joins them in the twist shot.

Shot types (all in the starter; the schedule picks them by line):
```
A pack            B back of card     C hero card        D stat close-up     E twist           F final spread
 sparkle          ___                 ____              ____                 .  o--o            ____ ____ ____
 [FACETS]        |gem|               | art|            | art|               o--o    /|       |Q  ||D   ||S  |
 [ gem  ]        |___| tilting       | A  |            |rows|  caption        card  pencil     |___||____||___|
 caption          caption            caption            caption             caption            caption
```
Camera setups (position, target, fov 30): `PACK` `[-1.2, 4.9, 9.6]` to `[-0.1, 3.0, 0]`; `WIDE` `[0, 4.3, 9.4]` to `[0, 2.6, 0.4]`; `BACK` `[0.9, 4.6, 8.6]`; `HEROA/B/C` distance 10.5 to 10.7 with a 1.1 sideways lean; `ROWS` `[0, 3.5, 10.6]` to `[0, 2.05, 2.3]`; `PROPS` `[0, 4.6, 12.6]`; `FINAL` `[0, 4.3, 13.4]`.

## 7. Motion

- Smooth and eased, every frame a pure function of t (no `Date.now`, no `Math.random`, no rAF); sparks use a seeded `rng`.
- Easing in the code: `out3` (cubic out) for cards and bars, `outBack` (overshoot 1.4) for chips and props, `io` (smoothstep) for fades.
- Tear: strip bends along a 6-segment mesh for 1.0 s, flies on a closed-form path (gravity 9.8, one bounce, restitution 0.3). Cards slide out 0.3 s apart (0.3 s each, `power3.out` feel), then settle with a 0.35 s tap.
- Card arrival: each card slides out of the pack over 0.75 s (`out3`), is featured in the hero spot while its line is spoken, then drops to the mat in 0.7 s (`in3`) and the next card arrives (line start plus 0.3 s, the last plus 0.35 s).
- Turn: the last card starts on its back and flips to its face over 1.0 s (`io`), lifting 0.35 up and 0.4 toward the camera at the middle; holographic film fades in from 0.7 s after the word "turns" (`HOLO_ON`), then the card sways slowly (amplitude 0.42, 0.34, 0.26 rad over the three stat lines, 1.35 rad a second) so the rainbow keeps moving; the sweep band crosses at 0.22 per second. On the compare line it spins one full turn over 1.7 s while gliding aside.
- Stat fill: row appears (0.35 s smoothstep), value counts into place over 0.8 to 1.0 s with `out3` once the voice says it; the ghost marker of the earlier card slides in on "scratch".
- Camera: held, a 1.8 % creep toward the target over 4.5 s; cut on line start minus 0.05 s; never a zoom-pump.
- Ambient: glitter twinkle `sin(t * 2.6 + h * 60)^14`, beam families drift at 0.35 and 0.5 rad a second, mat sheen steady.
- Forbidden: constant zoom, a card that stops dead (hero cards sway and bob 0.06 units), spinning the pack, cross-fades, shake.

## 8. Transitions

Only the cut between held framings, on a line start minus 0.05 s, plus the physical moves (the strip flying off, a card sliding out, the 3D turn). Allowed once per film: the pack and the waiting cards slide aside after line 1 (x +3.7, z -3.2) so the hero is clean. Forbidden: wipes, fades to black, zoom-throughs, a flash frame.

## 9. Sound

`make-bed.py` (standard library only) writes a glass-pad bed on a slow Am9, Fmaj7, Cmaj7, Em7 loop with a sparse bell, plus every picture sound from `cues.json`, which `make-cues.js` writes from the same schedule as the picture: `rip` (foil tear, crackling noise), `crinkle`, `slide` and `tap` per card, `whoosh` for fast moves, `drop`, `tick` per lit pip (the note rises along the row), `blip` per new row, `bar` (rising glass sweep as a bar fills), `pop` for the chip and props, `glint`, and `holo` (shimmer, a rising sweep and sparkles when the foil lights). Mix: music `volume -15`, `duck false`, voice about 10 dB above the bed; the film lands at -14 LUFS with a true peak under -1 dBTP.
```
node make-cues.js scenes/<idea>/vfrey/timing.json > scenes/<idea>/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav
```
Set `"music": { "file": "music/<idea>-bed.wav", "source": "generated:make-bed.py", "volume": -15, "duck": false }` and tick again with `--rerender`.

## 10. Shot plan template (36 to 40 s, nine lines)

| Shot | Line | Length | Picture | Sound |
|---|---|---|---|---|
| A pack | 1: tear the pack, three cards come out, the last is ultra rare | 4.5 to 5 s | pack standing, strip tears off, sparkles, three card backs slide up | rip, slide x3, glint |
| B card one | 2: the first card and its first number | 3 to 4 s | card one facing camera, hardness pips fill | tick per pip |
| C card two | 3: the second card, it beats the first | 4 to 5 s | card two, the first card's number as a gold ghost marker | blip, bar |
| D the turn | 4: the last card turns, its foil lights up | 3 to 4 s | back of the card turns, holographic film fades in, rays | whoosh, holo |
| E reveal | 5: ultra rare, name and its top number | 3.5 s | hero card, 10 pips fill | tick x10 |
| F second stat | 6: another number of it | 4 s | close-up of the stat rows | bar |
| G third stat | 7: a third number compared with card one | 3.5 s | compare chip rides over the card | pop, bar |
| H twist | 8: what it really is | 3.5 s | a 3D prop (lattice, pencil) beside the shrunken hero | pop |
| I close | 9: the one-line ending | 2.5 to 3 s | all three cards spread, hero in the middle | glint |

## 11. Reference frames

Each is 540 x 960 and in this folder (kept out of installed project copies like the poster).
- `ref-1.jpg` (3.6 s, the pack): copy the standing foil pack with its jagged top, the card backs rising out of it, the gem emblem, the sparkles, the caption plate on the lower third.
- `ref-2.jpg` (8.5 s, stat close-up): copy a whole card with its name header visible and three stat rows fully above the caption band.
- `ref-3.jpg` (19.0 s, holographic): copy the rainbow film on the art window only, the fan of coloured rays behind the card, the earlier cards on the mat below the caption.
- `ref-4.jpg` (33.5 s, twist): copy the lattice and the pencil beside the shrunken hero, and the mat cards under the caption band.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` renders with `vfrey render --scene <folder> --frame 2 out.png` and, with a script of 4 to 30 lines, `vfrey tick --engine vfrey-render`. It is the film's own scene made generic: `art.js` holds the cards and the pack text, `schedule.js` the voice-word cues, `scene-starter.js` the 3D scene. Start from it: change `PACK`, `DECK`, `MIN`, `CFG`, change the script, keep the structure. A fourth card or another prop follows `makeCard` and the lattice recipe in the scene. Proved with a different topic (gems by hardness: topaz, ruby, diamond): `proof/starter-proof-8s.mp4` in the delivery.

## 13. Do and don't, and the final checklist

Do:
1. Do open on the whole pack with a word on it and sparkles out.
2. Do give each card its own colour world and a drawn subject in its window.
3. Do light a stat only when the voice says its number.
4. Do keep the whole card, header included, in frame in every stat shot.
5. Do keep the holographic film to the ultra rare card and its rays.
6. Do cut between held framings; let physics (the strip, the slide, the turn) carry the motion.
7. Do fill the strip under the caption band with the earlier cards on the mat.
8. Do fire a sound from `cues.json` on every picture event.
9. Do check a 0.5 s contact sheet for cropped headers, overlapping labels and captions on a card.
10. Do compare a number with an earlier card using the gold chip, not a second chart.

Don't:
1. Don't copy any existing card game's frame, symbols, rarity icons or pack art.
2. Don't make every card holographic; rarity must read.
3. Don't zoom in until a name or unit is cut off.
4. Don't put a stat on a card before it is spoken, or a count-up past the spoken value.
5. Don't use a flat colour ground; the wall, mat and rays are the ground.
6. Don't let a card cross the caption band.
7. Don't pump the camera or use a cross-fade.
8. Don't show two rainbows at once.
9. Don't use `Date.now`, `Math.random`, `requestAnimationFrame` or CSS keyframes in the scene.
10. Don't use any paid voice; the free local voice is `kokoro:af_heart` (or supertonic).

Final checklist on a 12-frame contact sheet (one line per signature trait):
- [ ] Pack: standing foil pack with jagged top, brand word, emblem, badge in the first frames.
- [ ] Tear: the strip leaves with sparkles by 1 s.
- [ ] Cards: chamfered frame, rarity pips, three stat rows, a distinct colour world each.
- [ ] Stats: rows fill on the spoken number; labels at least 34 px; whole card in frame.
- [ ] Turn: the last card is seen from its back, then edge-on, then face.
- [ ] Holo: rainbow film only on the ultra rare window, diffraction lines, glitter.
- [ ] Rays: coloured fan behind the hero while lit.
- [ ] Chip: a gold compare chip when a number is compared.
- [ ] Captions: white plate, Baloo 2, one line, clear of the card.
- [ ] Camera: cuts only, a slow creep inside each.
- [ ] Lower third: cards or props on the mat under the caption band in every shot.
- [ ] Motion report: grade mid or maxxed, no dead run over 1.5 s.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path foil-pull)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
