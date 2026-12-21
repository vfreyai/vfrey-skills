---
name: vfrey-style-cold-case
description: "Use when the chosen video style is Cold Case (vfrey-style-cold-case), or the person asks for an unsolved mystery, a cold case, a missing ship, plane or person, a storm-night case file, typed evidence, circled clues, or a red CASE stamp. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: a drawn storm sea at night with slanting rain and a shadowed vessel, a typewriter year and place, clues circled by a hand-drawn pen ring with a leader line and a typed tag, taped paper cards for a route, a head count and a last-seen map, one lightning flash and a red ink stamp, and a generated rain, wind and key-tap sound bed."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Cold Case
  style-summary: A drawn ship in a night storm, with evidence typed, circled and stamped like a case file.
  style-best-for: unsolved mysteries, case files
  style-poster: cold-case.jpg
  style-preview: cold-case.mp4
---
<!-- style-bible: v2 -->

# Video style: Cold Case

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, canvas 2D sky, sea and rain under SVG ship and HUD, GSAP and `vfMotion.rig`, engine `vfrey-render`); the script, voice and facts are yours, and the vfrey skill's `scenes/craft.md` still holds. **Start from `starter.html` next to this file: `npx vfrey styles start cold-case scenes/<idea>`.** It is the whole film scene with one `CFG` line (`const CFG = /*CC_CFG*/{...}/*END*/`). Change the `CFG` line, keep the structure.

Idea credit: LumReels style 004 (MIT), see `reference.md`. Facts in the example film are checked on source pages; check yours the same day.

## 1. The look and the signature traits
A drawn ship in a night storm, told as a case file. Traits:
1. Eight shots, one per spoken line, each with its own camera move. Shots A and H (open and close) are the ship in a storm: canvas clouds, moon, waves, slanting rain, a close foreground swell with spray, hull planking shading, wet highlights and a lightning rim light.
2. The ship side view appears at most twice. The shots between are staged scenes you swap per case: a route chart card on a desk (B), an index-card head count with ghost outlines (C), a lit hold with barrels (D), empty davits with swaying cut falls (E), a cabin desk with chalk outlines of missing things (F), a full-frame log page with a typed entry and a drift chart (G).
3. A case-file layer on every scene: typed index cards with paper clips, white pen rings and arrows drawn on, and one red stamp.
4. A clue is `{at, scene, a:[x,y,r], lp:[x,y], label:[a,b]}`; the card types its label, the second half in red or amber.
5. The header (a mono year and a place line) shows only on the opening and closing ship shots, typed.
6. No halftone, no masthead: this is not the noir silhouette look or the vintage newspaper look.

## 2. Palette
Ink blue-black sky and sea, steel grey hull and cloud edges, lamp brown for wood and rope, paper cream for cards, one red (the stamp), one amber (the word that matters). Lightning is a single cold white-blue flash. The values are in `starter.html` (`CFG` and the scene groups).

## 3. Shapes and line
Hand-drawn SVG: heavy dark outlines on the ship and props, loose white pen rings (a 44-segment loop of 1.09 turns with a seeded wobble) and straight leader lines to the cards. Cards are plain rectangles with a tape strip or a paper clip. Sea and sky are canvas 2D, never a repeating wave strip.

## 4. Characters and objects
No faces. The subject is the ship and the things left behind: barrels, davits with cut falls, a cabin desk, a chart, a log book, chalk outlines of missing objects, ghost outlines of missing people. Ropes sway from a seeded verlet bake (`rope.js`).

## 5. Typography
One font for words, mono (JetBrains Mono 500) only for typed evidence and the year. Labels at least 34 px at 720 wide, captions 48 px, the header year about 112 px. Typed text is seek-safe: `floor((t - t0) * cps)`.

## 6. Composition
The subject takes the space between the top safe area and the caption band; cards are about 640 px wide at x 40 when they are the subject. The stage is 720x1280 and the caption band sits near y 900 to 1000. Captions sit on a plate over the sea or the desk, never over a ring or a card. Fill the lower third to the bottom edge with spray, rail, barrels or desk, so it is not an empty bar.

## 7. Motion
- Each staged scene has a camera `{s:[a,b], x:[a,b], y:[a,b]}` and per-layer parallax `k`; keep the scale at most 1.05 for card and page scenes, zoom at most 7 percent a second, no reversals.
- The ship shots use `vfMotion.rig` with `FRAME.A` and `FRAME.H`.
- A ring sits on the thing it names and stays fully on screen; put its card inboard (x 40 to 680).
- Rope and sway come from a fixed 1/60 s bake. No `Math.random`, no `Date.now`.
- Forbidden: a camera that zooms in and out for the whole film, a ring on something off screen.

## 8. Transitions
Hard cuts on the line starts, with a short whoosh. One lightning flash at the turn of the case. The red stamp lands once, near the end, with a thud.

## 9. Sound
`make-cues.js` writes one accent per picture event, then `make-bed.py` renders the bed. The bed is rain, wind with a whistle, a 3.1 s swell and a D minor drone, plus key taps, pen scratch, paper, pin, whoosh on cuts, thunder and a stamp thud. Run: `node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json`, then `python3 "$(npx vfrey styles path cold-case)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`. The script's `music` is that file, volume -15, duck false. Measure -14 LUFS and peaks at or under -1 dBTP.

## 10. Shot plan template (35 to 40 s, four to eight lines)
| Line | Scene | Event |
|---|---|---|
| 1 hook | ship (A) | header typed, rain and swell, the case is stated |
| 2 to 7 | route, roster, hold, davits, cabin, log | one staged scene and one ring and card per line |
| last | ship (H) | pull-out, the red stamp |
`CFG.plan` maps lines to scene kinds, for example `["ship","route","roster","hold","davits","cabin","log","ship"]` or the short `["ship","hold","davits","ship"]`; a scene whose event is `null` never shows.

## 11. Reference frames
`ref-1.jpg` the opening ship in the storm; `ref-2.jpg` a staged scene with a pen ring and a taped card; `ref-3.jpg` the log page with its typed entry; `ref-4.jpg` the closing ship with the red stamp. The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start. Copy from them: the blue-black value range, the lamp warmth, the cream of the cards and the thin white pen.

## 12. Reference implementation
`starter.html` is the film scene with one `CFG` line; `schedule.js` turns the spoken lines into shots and event times, `rope.js` bakes the rigging, `make-cues.js` writes the sound accents and `make-bed.py` renders the bed. `helpers.md` explains the `CFG` keys, typed text, the pen ring, cards, the camera, the rope bake and the cue types. Proven on a 4-line clip about a ship left in ice.

## 13. Do / Don't, and the final checklist
Do: one staged scene per line, a ring on what the line names, typed evidence, a lit subject under the captions. Don't: repeat the ship side view between open and close; ring something that is off screen; leave the area under the captions empty; show a number nobody says (put the spoken words in `CFG.keys`); use the noir silhouette or the vintage newspaper look. Check the film on a contact sheet before you call it done.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- The only numeral on a frame is the one that line says.
- Frame 0 already shows a whole word and a picture of the first noun: nothing is still entering.
- Captions sit at `top: var(--vf-caption-at)`.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- The contact sheet uses `tile=6x2`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey cold-case style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
