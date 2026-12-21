---
name: vfrey-style-found-tape
description: "Use when the chosen video style is Found Tape (vfrey-style-found-tape), or the person asks for analog horror, a found VHS tape, creepy camcorder footage, an emergency broadcast card, haunted-place rules, a spooky 'do not open the door' story, or a lo-fi unsettling mystery told as damaged tape over drawn night scenes. Never gory."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Found Tape
  style-summary: A found VHS tape in green night vision, with a date stamp, tracking tears and grain.
  style-best-for: analog horror, haunted rules
  style-poster: found-tape.jpg
  style-preview: found-tape.mp4
---
<!-- style-bible: v2 -->

# Video style: Found Tape

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`: one 2D canvas drawn in 720x1280 design units, a DOM caption plate, engine `vfrey-render`). The script, voice and facts are yours; the tape is only the look. Everything is fiction unless you source it: say so in the post credit.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's whole `CFG` block is the example video's: tape number, date, the two clock times, the note on the wall (LAMP ON.), the tally count, the bulletin card words and the eight shot types. Replace all of it. The spoken words (and the year, if you show one on the OSD) must be in the script: `frames.numbers` fails any digit the voice does not say.

Script pace: size from a voice sample (`kokoro:bm_george`, `voiceSpeed` 0.9, `lineGap` 0.6, 2.1 words a second on that voice). Eight lines of 7 to 13 words give 35 s and eight shots. A 4-line clip of about 10 s works (the starter proof). End on a "Listen. . . ." line if the film should hold on silence: the dots are hidden in the captions and give a 3 s tail.

## Plan before coding

1. **One staged shot per script line**, each with a drawn subject: the place, the lamp, the wall, the window, the card, the door. Never one hero shot with changing text.
2. **A rule, a count, a break, a bulletin, a presence.** The arc is: state the rule, show the ritual, let it fail on a spoken word, cut to the broadcast, return to the same place changed.
3. **The scary thing is a faceless, long, slim figure** seen small and late (an attic window, a lit doorway). Never gore, never a face, never a real person or real alert tone.
4. Frame 0 already shows the OSD (PLAY, TAPE, SP, clock, date) over the drawn place. Nothing is still entering.
5. Only spoken numerals appear. The OSD clock shows h:mm; the seconds are a 10-cell ruler, not digits.

## 1. The look in three sentences, and the signature traits

A found camcorder tape: mid-tone moss-green infrared scenes, drawn flat and clean (siding, a gable, a lamp, a hall), then damaged on the way to the screen by colour bleed, tracking tears, grain and scanlines. A white-on-black camcorder display (VT323) sits in the corners and a blue bulletin card with colour bars interrupts the night once. Captions are a black box with white words and the spoken word in lamp yellow, like burned-in subtitles.

Signature traits (each checkable on one frame):
1. Sky `#28322B` to `#6C7A6B`, ground `#2C342C`, walls `#9AA692`: mid-tone green, never black silhouettes, never amber.
2. One warm lamp yellow `#F2E7A0` (lit lamp, window, spoken word) is the only warm colour.
3. Camcorder OSD in VT323: `PLAY` with a triangle (or a blinking red dot and `REC`), `TAPE n`, `SP` top right, `D.ZOOM xN` with a slider for 1.7 s after each zoom step, a clock `h:mm AM/PM` with a blinking colon, a 10-cell seconds ruler and a date lower right.
4. Colour bleed: a warm ghost 2 px right and a cool ghost 2 px left of the whole picture.
5. Tracking tears: horizontal band slices pushed sideways, a rolling noise band, a head-switch strip in the bottom 2%.
6. Grain tiles (4, changing every 2 frames), a 3 px scanline pattern and a dark vignette over everything.
7. Digital zoom in jerky steps with a 1-frame blur, plus a small handheld shake.
8. A blue bulletin card `#2B3FC4`: warning icon, `LOCAL BULLETIN`, a source line, a huge two-word command, a scrolling band and SMPTE colour bars at the bottom.
9. A faceless figure: long, slim, a smooth dark body, no face, never closer than a window or doorway.
10. Captions: JetBrains Mono 52 px, white on a black plate that hugs the line, 3 words at most, the spoken word `#F2E7A0` with a faint chroma shadow.
11. The area under the captions is always scene (grass, road, siding, hall floor, colour bars).
12. Noise ramps up and the clock corrupts only in the last 1.5 s.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Night sky | `#28322B` `#6C7A6B` | sky gradient, far land |
| Ground | `#2C342C` `#1C221C` | field, road edge, dark grass |
| Wall | `#9AA692` `#C4CDBC` | siding, hall wallpaper, trim |
| Lamp | `#F2E7A0` `#FFF8D8` | lit lamp, window glow, spoken word |
| Bulletin | `#2B3FC4` `#FFFFFF` | card, command text |
| OSD | `#F4F4F0` on black stroke | display text, 4.5:1 or better |
| Bleed | `rgba(255,60,60,.5)` `rgba(60,210,255,.45)` | OSD and picture ghosts |
| Colour bars | white, yellow, cyan, green, magenta, red, blue | card base only |

## 3. Shapes and line

Flat fills with one light edge per object, no outlines except the display's black stroke. Siding is horizontal rules at 14 px pitch (scaled), windows have a cross bar and a lit pane, the attic window is a pointed arch. Shapes are drawn once into an offscreen canvas; the tape layer then smears them, so keep fine detail under 2 px out of the art.

## 4. Characters and objects

House (scale 1.45), porch lamp with a glow, rocking chair, mailbox, fence post and barbed wire, bare tree, pole with a crow that startles off, moths, hall door with frosted glass, a coat on a hook, a switch, a paper note, tally scratches drawn one by one, the lantern close-up (it flickers and dies, moths drop, smoke curls), a pointed attic window, the figure. All in `ft-art.js` (`FTA`) with parameters (lamp, attic, door, inner, hall, figAttic, figDoor, dim).

## 5. Typography

- OSD: VT323 (SIL OFL, embedded by `ft-font.js`), 48 to 56 px, white with a 6 px black stroke and a red/cyan 2.2 px bleed. Labels never under 34 px.
- Captions: JetBrains Mono 52 px, 700, white on `rgba(0,0,0,.94)` plate, spoken word `#F2E7A0`.
- Bulletin card: a heavy rounded sans, command 172 px, title 66 px, source 36 px, detail 38 px, all white on blue (contrast above 8:1).

## 6. Composition

Drawn place in the upper 2/3, OSD in the corners (left column above the clock, clock and date right at y 722 to 784), captions at the bottom third on their plate. Shots alternate wide, close, interior, extreme close; the bulletin is dead centre and full frame. The centre of every shot carries the subject (house, lamp, wall, window, card, door).

## 7. Motion

Locked tripod rig (`vfMotion.rig`) with one cut per line; the digital zoom steps (3 steps in about 1.5 s, 1 to 3x or 1 to 4.4x) are the only camera move, jerky on purpose with a 1-frame blur. Subject motion carries the rest: crow off at 0.4 s, lamp flicker (about 2 Hz, shallow), moths, window glow-up, tally strokes on the spoken count, figure appears 0.5 s before the tear. Never a constant slow zoom; the camera rests between steps. Flashes stay at or under 3 a second.

## 8. Transitions

Hard cut one hair (0.12 s) before each line starts, with a short tear on the cuts into and out of the bulletin and a white flash (0.5 to 0.85) at the card. Every cut also lands on a new drawn place.

## 9. Sound

Pure python `make-bed.py` (no downloads): tape hiss, 60 Hz hum with harmonics, wind, wow-and-flutter drones (A1, E2), plus cues from `make-cues.js`: a 1 s timecode tick, zoom clicks, a lamp buzz that stops at the bulb death, a pop, tear crackle, attic hum, three rising invented chimes (587, 740, 880 Hz; not a real alert tone), a thud, a 0.7 s hole of silence after the card, and three knocks. Voice `kokoro:bm_george` at 0.9, bed at -15 dB under it, whole mix -14 LUFS, peaks under -1 dBTP (encode with a 0.82 limiter).

## 10. Shot plan template (30 to 40 s, one shot per line)

| # | Type | Line does | Picture |
|---|---|---|---|
| 1 | field | states the rule | wide night farm, lamp lit, crow flies off |
| 2 | porch | the ritual | digital zoom 1 to 3x on the lamp and door |
| 3 | hall | the count | wall, note, switch, tally strokes on the number word |
| 4 | bulb | it fails | lantern close-up flickers, dies on the word, moths fall |
| 5 | attic | the first wrong thing | zoom to a dark window; it lights; a tear; a figure |
| 6 | bulletin | the broadcast | blue card, STAY INSIDE., colour bars |
| 7 | doorway | the return | seen from inside the dark hall: lit open door, a tall figure in it, light spilling on the floor |
| 8 | knock | the tail | door shut, attic lit, three knocks, noise rises, clock fails |

## 11. Reference frames

`ref-1.jpg` field (frame 0 look), `ref-2.jpg` attic zoom with D.ZOOM, `ref-3.jpg` bulletin, `ref-4.jpg` doorway. Poster `found-tape.jpg`, preview `found-tape.mp4` (7 s loop).

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` is the film's scene with the `CFG` block on top (shot types, cue words, texts, times). It loads `ft-font.js`, `ft-base.js`, `ft-art.js`, `ft-vhs.js`, `ft-scenes.js` (all shipped here). Start: `npx vfrey styles start found-tape <folder>`, edit `CFG`, write a script with one line per shot, then run `make-cues.js` and `make-bed.py` for the sound (`helpers.md`). `example-script.json` and `example-script-2.json` are the two scripts it was proven on.

## 13. Do / Don't, and the final checklist

Do: staged drawn shot per line; a spoken year if the date is on screen; a faceless figure; a silent gap after the card; credit "Original fiction".
Don't: gore, faces, real alert tones or real agencies, a real place presented as haunted fact, black-silhouette noir, green terminal text, constant zoom, caption wrapping, digits the voice does not say.

Checklist: frame 0 shows the OSD over a drawn place; 8 staged shots; captions 52 px, labels at least 34 px, contrast 4.5:1; under-caption area is scene; `ebur128` at -14 LUFS, peaks at or below -1 dBTP; flashes at most 3 a second; fiction stated in the credit; fonts licensed (VT323 OFL in `assets.json`).

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start found-tape scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path found-tape)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey found-tape style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
