---
name: vfrey-style-velvet-deck
description: "Use when the chosen video style is Velvet Deck (vfrey-style-velvet-deck), or the person asks for a candle-lit card table, tarot or playing cards on velvet, old lithograph cards, a card that flips and grows to show a picture, or a fact story told one card per line (a timeline, a history, a list of eras, a deck of ideas) closed by a paper tag. Teaches a look, not a topic."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Velvet Deck
  style-summary: Three lithograph cards on red velvet beside a candle each turn over to show a picture.
  style-preview: velvet-deck.mp4
  style-poster: velvet-deck.jpg
  style-best-for: histories, timelines, one idea per card
---
<!-- style-bible: v2 -->
# Video style: Velvet Deck

Idea credit: LumReels style 098 (MIT). The scene, card painter, schedule and sound are original to vfrey.

## Plan before coding
1. One card (one shot, one camera) per spoken line. Draw the card for the line, not for the topic: its picture must show what the line says.
2. Do not present fortune telling or any belief as true; the film tells the sourced history.
3. Frame 0 already shows the candle and three cards; the first card lifts at 0.0 s.
4. Every date and name is re-checked on a source page the same day; write the sources in `NOTES.md`.

## 1. The look and the signature traits
Three cream lithograph cards lie on deep red velvet beside one candle. A warm spotlight from the candle gives soft shadows and a flickering pool; the rest falls to dark. For each line the middle card lifts, turns end over end, grows to hero size, hangs above the caption band, and lays back. Traits:
1. Real velvet: MeshPhysicalMaterial, sheen `#D8452A` 0.75, periodic-noise colour map base (82,5,12), pile bump, low fold displacement.
2. Cards are printed from separate ink plates (yellow, red, blue, black) with stone grain and a misregistration offset per plate (y 2,-3; r 3,2; b -3,1; k 0,0; gold -1,2), multiplied onto aged paper; worn corners and edge toning.
3. A gold plate marks a metalness map, so the gilt and the border catch the flame.
4. The candle flickers by seeded 1D noise plus scripted dips (`dips` in `cfg.json`); flame is an additive billboard, light is a SpotLight with VSM shadow plus a point fill.
5. A warm environment map (candle blob, streak panel) gives the gilt something to reflect.
6. Hero cards are slightly curved (14 x 24 segments), flat on the table (morph target).
7. Six held cameras, hard cuts; the cards move, never the camera.
8. Captions in a dark plate under the hero card, Playfair Display, 88 px at 1080 base.
9. No page chrome, no HUD, no fade-only entries.

## 2. Palette
Velvet `#52050C` to `#D8452A` (sheen); paper `#EFE3C6` aged; inks y `#E9B93C`, r `#C8372B`, b `#1F66B5`, k `#1B1410`; gold `#D4A12F`; candle light `#FF8E5C`, hero light `#FFD6A8`; fog and ground `#0B0304`; caption plate `rgba(20,5,7,0.88)`, text `#F7ECD2`, active word `#FFC85A`; tag `#EFE3C6` with `#1A1414` and `#B8202A` text.

## 3. Shapes and line
Cards are 2:3.5 rounded rectangles (alpha mask), a double rule border, a numeral bar, a picture window, a red ribbon with the title and five small diamonds. Lines are heavy black plate lines; fills are hatch and halftone, never gradients.

## 4. Characters and objects
Candle (10.4 cm, brass dish), cards, a cream tag with a red cord. Pictures on cards are objects and maps, not people: a crown and a fan of cards, a map, a serpent on gilt, a pyramid and book, a pyramid struck by a red X with a magnifier, a skyline and a desk. Original drawings only; never copy a real deck.

## 5. Typography
One face: Playfair Display. Captions 88 px at 1080 base (about 59 px at 720), three words or 17 characters a line, one line. Card titles are painted in the plate (a serif caps), at least 34 px at 720 when read at hero size. The tag text is 168 px and 128 px on a 1600 x 900 canvas.

## 6. Composition
The hero card is placed from the camera: `fill` (fraction of the frame height) and `seat` (where its bottom edge sits) keep it above the caption band at 0.36 of the height. Table cards sit at x -7.7, 0, 7.7. The candle sits behind-left and is hidden in the final shot. Lower third is velvet, shadow or the lower half of the hero card.

## 7. Motion
- Hard cuts at `lineStart - 0.12`; one card per line.
- Up: 1.05 s from cut + 0.28 (the hook 1.25 s from 0), an end-over-end quaternion slerp plus an arc (a lift and a settle, vfrey-physics gravity-like arc), ease out on arrival.
- Down: 0.9 s (0.75 s on short lines) ending at `lineEnd - 0.12`, ease in on the exit.
- Hero sway: yaw about 0.13 rad slow sine; the camera creeps at most 1.2 percent and never reverses (vfrey-motion).
- Final shot: three flips (0.85 s each), the tag slides in at cut + 1.45 s over 1.0 s.
- Forbidden: `Date.now`, `Math.random`, `requestAnimationFrame`, a travelling camera, a zoom that reverses, a card that stops mid-air.

## 8. Transitions
Hard cuts on the line starts. The flame dips (a short darkening) hide nothing; they are only life. No crossfades, no flashes.

## 9. Sound
`make-bed.py` (standard library, 32 kHz): a D minor drone (Dm, Bb, F, C, 8 s each, bowed-string partials), a sparse plucked lute, the small pops and a faint breath of a wick, and the picture cues from `make-cues.js`: `flip` (paper flutter, air, snap), `settle`, `lay` (muffled pat), `slide`, `tap`, `flare` (crackle burst). Run: `node make-cues.js timing.json cfg.json > cues.json`, then `python3 make-bed.py --timing timing.json --cues cues.json --out music/<idea>-bed.wav`; the script has `"music": {"file": ..., "source": "generated:make-bed.py (vfrey velvet-deck style)", "volume": -15, "duck": false}`; the CLI normalises to -14 LUFS, true peak at most -1 dBTP.

## 10. Shot plan template (36 to 38 s, seven lines)
| Line | Camera | Card slot | Event |
|---|---|---|---|
| 1 hook | wide | middle | card lifts at 0.0 s, shows the hook picture |
| 2 to 6 | top, edge, side, top (az 14), low | one slot each | lift, turn, hold, lay |
| 7 payoff | final (top, tgt z 9.4) | all three | three flips face up, the tag slides in |
Change the cards in `cards.js` (or a `deck-*.js`) and the plan in `cfg.json` (`cams`, `shots`, `tag`, `dips`); `deck.js` picks the deck. Every shot must be one spoken line.

## 11. Reference frames
`ref-1.jpg` the hero card of line 1 on the table (crown, fan of cards); `ref-2.jpg` the gilt MILAN card with the flame light on its edge; `ref-3.jpg` the NO EVIDENCE card beside the candle dish; `ref-4.jpg` the closing frame, three cards face up and the paper tag. Copy from them: the red of the velvet, the warm pool of light, the cream of the card against the dark, and the caption plate.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation
`starter.html` plus `src/` (`scene.js`, `schedule.js`, `litho.js`, `cards.js`, `deck.js`, `cfg.json`) is the film's own scene. Copy `starter.html` to `scenes/<idea>/index.html`, `src/` to `src/<idea>/`, bundle as in `helpers.md`, and edit `cfg.json` and the deck. `deck-moon.js` is the proof deck (moon phases): set `deck.js` to export it to see a second topic. Proven on a 6 s moon clip (grade maxxed).

## 13. Do / Don't, and the final checklist
Do: one card per line, a picture that shows the line, light that moves with the flame, a hero that stays above the captions, sound cues on the flips. Don't: copy a real deck, treat fortune telling as real, let the camera travel, put the hero under the caption, show text the voice does not say, add a frozen end card. See `checklist.md`.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start velvet-deck scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path velvet-deck)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
