---
name: vfrey-style-late-hours
description: "Use when the chosen video style is Late Hours (vfrey-style-late-hours), or the person asks for a flat cartoon with bold outlines, time passing in one room, a relatable everyday meme, a POV joke, a clock that jumps from night to morning, or a day told in clock times. Teaches how to build, tint, animate and score that look as one inline-SVG scene for any topic: a hero drawn per frame, a room with three depth layers, a light tint that follows the story clock, a clock pill that names the spoken time, a thought bubble, a joke punchline and a soft procedural sound bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Late Hours
  style-summary: A flat cartoon hero stays in one room as the clock jumps from night to morning.
  style-best-for: memes, habits, late nights
  style-poster: late-hours.jpg
  style-preview: late-hours.mp4
---
<!-- style-bible: v2 -->

# Video style: Late Hours

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, inline SVG, no external images, engine `vfrey-render`); script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds. Start from `starter.html` next to this file (setup in `helpers.md`). The starter is the showcase film's scene: a man on a sofa binge watching. Change the words in its `CFG` block, keep the structure. Sound: `make-bed.py`.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words are the example film's: "11:30 PM", "1 AM", "3 AM", "5 AM", "6:40 AM", "7:30 AM", "7 HOURS", "0 HOURS", "CDC", "EP 3", "WORK", "AAAH!". They are all in the `CFG` block at the top of the script. Every pill time must be a time the voice says in that line.

Script pace: `kokoro:af_heart`, `lineGap` 0.5, nine lines of 6 to 11 words give 30 to 34 s. The nine lines are: hook with a time, three time jumps with a change in the room, a fact with a source, the payoff number, the morning, the alarm, the moral.

## Plan before coding

1. Every script line changes the hero picture and finishes before the line ends; no hold past 3 s.
2. The only numerals on screen are numbers or times the voice says in that line.
3. Frame 0 already shows the room, the hero and the first clock pill.
4. The joke is a fact that stays true; the invented numbers (cans, episodes) are the joke and are said as such in `credit`.

## 1. The look in three sentences, and the signature traits
Flat cartoon, bold dark-violet outline (5 px at 1080 wide), no gradients on shapes. One room, one hero, three depth layers (wall, furniture, foreground table) that slide at different speeds. A multiply tint over everything moves from deep blue at night to warm yellow at morning.
Signature traits: the clock pill under the top safe area; the hero's face changes (eyes, bags, stubble); cans pile up on the table; a thought bubble holds the fact; a splat bubble ("AAAH!") lands the punchline.

## 2. Palette
Ink `#2A2140`, hoodie `#F2B632`, pants `#3B4A8C`, sofa `#E0485F`, wall `#8C82D8`, rug teal, floor wood `#C98F5A`, accent red `#D7263D`, highlight yellow `#FFD23F`. The tint by story minute: night blue, 3 AM purple, 5 AM gray violet, 6:40 AM gold, 7:30 AM clear.

## 3. Shapes and line
Rounded rectangles with 5 px ink outline, round line joins, no hairlines. Shadows are flat ellipses at 25 % ink. Floor planks are 5 px lines.

## 4. Characters and objects
The hero is drawn every frame as a pure function of time (arms, can, eyes, bags, stubble, hair spikes). Props: TV with a planet show, lamp, window with city, picture, shelf, remote, popcorn, plant, cans (six colours), phone with an alarm. All are original drawings.

## 5. Typography
Baloo 2 (the vfrey-provided font) for everything. Captions 88 px at 1080, white on an ink plate, the current word yellow. The pill is 34 px or more at 720 wide.

## 6. Composition
Hero in the upper middle; captions in the lower third over scene content (rug, floor, table). Labels stay inside the 1080 x 1920 frame and clear of the caption plate.

## 7. Motion
Held camera framings that cut on the line (wide, TV, table, face, bubble, window, phone, leap, end), each with a slow creep. The hero breathes, blinks and nods; the cans drop with gravity and one bounce; the Z letters rise in the bubble; the label on a spoken number pops with an overshoot. The camera never pumps.

## 8. Transitions
Cuts only. The tint cross-fades by story minute so the light changes under a cut.

## 9. Sound
A generated soft pad and a pulse (`make-bed.py`): ticks on each clock jump, can clinks, an alarm buzz at the last line, a bright chime on the morning. Master -14 LUFS, true peak below -1 dBTP, voice stays on top.

## 10. Shot plan template (30 to 34 s, nine lines)

| Shot | Line | Length | Picture |
|---|---|---|---|
| wide | 1 hook | 4 s | hero on the sofa, can in hand, pill shows the first time |
| tv | 2 | 3 s | TV, autoplay ring, episode label |
| table | 3 | 4 s | the table, cans drop one by one on the counted number |
| face | 4 | 3.5 s | face close, gray light, bags and stubble |
| bubble | 5 and 6 | 7 s | thought bubble with the fact, then the payoff number crossed out |
| window | 7 | 4 s | sunrise window, the hero's head at the side |
| phone | 8 | 3 s | alarm phone buzzes on the table |
| leap | 8 and 9 | 2 s | the hero jumps up with the splat bubble |
| end | 9 | 3 s | empty room, caption with the moral |

## 11. Reference frames
- `ref-1.jpg` (2.5 s): copy the room, the pill, the hero in the sofa, the rug under the caption.
- `ref-2.jpg` (6.5 s): copy the TV with its label and the autoplay ring.
- `ref-3.jpg` (17.5 s): copy the thought bubble with its Zs and the hero's tired face.
- `ref-4.jpg` (27.8 s): copy the splat bubble and the jumping hero.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation
`starter.html` renders with `vfrey render --scene <folder> --frame 2 out.png` and, with a script of 4 to 30 lines, `vfrey tick --engine vfrey-render`. Change `CFG`, change the script, keep the structure. Proved with a different topic (a gaming night): `proof/starter-proof-8s.mp4` in the delivery.

## 13. Do and don't, and the final checklist
Do:
1. Do open on the room with the pill showing a spoken time.
2. Do change one thing in the room on every time jump (light, cans, face).
3. Do make each depth layer move a different amount.
4. Do pop a label on the exact spoken word.
5. Do keep scene content under the caption plate.
6. Do state invented numbers as jokes in `credit`.
7. Do check a 0.5 s contact sheet for clipped labels and overlaps.
8. Do keep the hero's head clear of the pill.

Don't:
1. Don't copy an existing cartoon's characters, logos or show.
2. Don't show a time the voice does not say.
3. Don't use a flat ground; the wall, rug and floor are the ground.
4. Don't use `Date.now`, `Math.random`, `requestAnimationFrame` or CSS keyframes.
5. Don't use a paid voice; use `kokoro:af_heart`.
6. Don't cross-fade between shots.

Final checklist:
- [ ] Bold ink outline on every shape.
- [ ] Clock pill on every line, times match the voice.
- [ ] Tint follows the story minute.
- [ ] Cans and face show the time passing.
- [ ] Bubble holds the sourced fact.
- [ ] Punchline lands with a splat bubble.
- [ ] Captions on a plate, over scene content.
- [ ] Motion report grade mid or maxxed, no dead run over 1.5 s.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start late-hours scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path late-hours)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey late-hours style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
