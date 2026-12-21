---
name: vfrey-style-text-story
description: "Use when the chosen video style is Text Story (vfrey-style-text-story), or the person asks for a text-message story, a chat between family members, a first text from a grandparent, a conversation told through bubbles on a phone held in a hand, or a warm short with typing dots, read receipts and a phone on a desk, kitchen table or train table. Teaches how to draw, stage, move and sound that look; the script and the story are yours."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Text Story
  style-summary: A phone in two illustrated hands tells a story in messages, with typing dots and receipts.
  style-best-for: stories told in chat, fiction
  style-poster: text-story.jpg
  style-preview: text-story.mp4
---
<!-- style-bible: v2 -->

# Video style: Text Story

This file teaches a look, never a topic. Apply it in `scenes/<idea>/index.html` (copy `starter.html`, with `ts-art.js` and `ts-events.js` beside it); the script and story are yours; the vfrey skill's `scenes/craft.md` still holds the rules for every scene.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's `window.CFG` block is a different tiny story (a missing cat); the names, chip, messages and drafts are placeholders. Delete `CFG` to get the Grandpa demo. Say in your NOTES.md when a story is fiction.

Script pace: `lineGap` 0.4, `kokoro:af_heart`, 9 lines of 8 to 13 words give 36 s and 9 shots; 4 short lines give about 10 s.

## Plan before coding
1. One staged shot per line: who holds the phone, which room, keyboard up or not, where the light is.
2. Only spoken numerals appear on screen (`frames.numbers`): say "11:52" and "6:05" in the script, or write times in words.
3. Frame 0 already shows the messenger, a chip and two messages.
4. Fiction is stated in NOTES.md; no brand, no real app's look.

## 1. Look and signature traits
A cream chat on a teal header inside a dark phone, held by warm hands over a lit prop-filled table.
1. Teal `#1F5A5E` header with avatar, name, "online" or "typing...".
2. Incoming bubbles cream `#FFF8EA`, outgoing terracotta `#C9432B`, radius 26, a tail corner.
3. Bubble text 37 px bold caps for Grandpa, mixed case for Lena (at 720x1280).
4. Time chips (teal pill) such as "11:52 PM" and "A minute later".
5. Receipts under the owner's last bubble: "Sent" or "Seen" with check marks.
6. Typing dots bubble with three bouncing dots.
7. A cream keyboard with white keys, a pop on the pressed key, a red send button.
8. Thick side-entering thumbs and one typing finger with a nail; hand shadow shrinks on press.
9. Three set planes: walnut desk with clock and lamp, gingham kitchen with cake, slate train table with sunrise window.
10. Light by phase: midnight lamp, late, dawn, sunrise (multiply tint plus vignette per `AMB`).

## 2. Palette
| Role | Hex |
|---|---|
| Header | `#1F5A5E` |
| Chat ground | `#F3E9D2` |
| Incoming / outgoing | `#FFF8EA` / `#C9432B` |
| Ink | `#2B2218` |
| Skin Lena / Grandpa | `#C98B63` / `#E3B08C` |
| Desk / gingham / slate | `#5A3B28` / `#C84B3C` and `#F4EBDD` / `#3A4650` |
| Lamp glow | `255,196,120` |

## 3. Shapes and line
Radius 26 bubbles, 14 px gap, soft drop shadow under the phone (alpha 0.35, offset shrinks on lift), highlights on thumbs, no outlines thicker than 3 px.

## 4. Characters and objects
No faces. Hands via `TSA.limb`, props by set: textbook, mug with steam, alarm clock with moving hands, lamp, laptop, cake and flame, ticket, backpack, window sky.

## 5. Typography
One family, Baloo-style rounded bold (the scene loads it); max two sizes on a card; captions on a dark plate with the spoken word white and keyed words warm gold; mono only for none.

## 6. Composition
Frame 720x1280; the phone about 450 px wide; chat shots at zoom 0.95, keyboard shots at zoom 1.2 with the camera offset sideways to show props; caption plate y 886 to 986 over the phone's lower input row.

## 7. Motion
Cuts 0.12 s before each line (locked rig plus `rig.cut`), a calm camera (zoom drift under 4 percent), subjects move: bubbles scale 0.72 to 1 with 0.045 overshoot, dots bounce, keys press, deleted letters vanish, chat scrolls in eased whole-message steps, phone buzz 0.6 s on an urgent message. Never scale from 0, never fade-only.

## 8. Sound
Warm electric-piano chords at 72 bpm (Fmaj7, Em7, Dm9, G7sus, Fmaj7, Cmaj9), soft bass, brushed tick, vinyl dust; phone accents: pop (by sender), send swish, dots, key tick, delete tick, tap thump, buzz, clock tick, heart sparkle. Integrated -14.1 LUFS, true peak -1.2 dBTP.

## 9. Shot kinds
chat (no keyboard, header visible), keyboard (header hidden, thread bottom-anchored), set change (cut to another phone and room), hearts end.

## 10. Checks to run
`frames.numbers`, `safe-area`, `off-frame`, `text-overlap`, `motion` (no dead run over 1.5 s), contrast of captions, starter text.

## 11. Reference frames and mistakes seen
Hands under the phone (isolate the screen), half bubbles above the frame, steam gradient ids shared across sets, a set hidden by a folio, an empty chat above the keyboard.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Rules used
vfrey-motion: cuts first, calm camera, subject moves, arrivals ease out, no fade-only, no slop. vfrey-physics: baked pure-function motion, shadows shrink on lift.

## 13. Files
`starter.html`, `ts-art.js`, `ts-events.js`, `make-cues.js`, `make-bed.py`, `reference.md`, `helpers.md`, `ref-1..4.jpg`, `text-story.jpg`, `text-story.mp4`.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start text-story scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path text-story)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey text-story style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
