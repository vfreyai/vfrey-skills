---
name: vfrey-style-amphora
description: "Use when the chosen video style is Amphora (vfrey-style-amphora), or the person asks for a Greek myth or ancient story told on a black-figure vase, a museum pot turning under a spotlight, painted figures that move on a 3D vase, a faceless mythology or ancient-history short in a dark gallery, or any legend with a few clear scenes (a journey, a gift, a fight, a return). Teaches how to build, light, paint, move and sound that look; the myth, its version and the script are the person's."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Amphora
  style-summary: A black-figure vase turns under one spotlight while its painted frieze acts out the myth.
  style-best-for: myths, ancient history
  style-poster: amphora.jpg
  style-preview: amphora.mp4
---
<!-- style-bible: v2 -->

<!-- vfrey style bible v2: look, palette, shapes, characters, type, composition, motion, transitions, sound, shot plan, refs, starter, do/dont -->
# Video style: Amphora

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html` plus a bundled `scene3d.js`, one WebGL canvas in 1080x1920, engine `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds the rules for every scene.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's words belong to the example film: `CFG` in `cfg.js` (title "THESEUS AND THE MINOTAUR", end plate "THE THREAD AND THE MINOTAUR", keys, slots, shots) and the `KEYS` list in `starter.html`. Replace them with your own and keep one shot per script line. The painted scenes are a small library (see helpers.md section 2): pick the ones that fit your story and set `slots`, or add a `sceneN` function to `paint.js`.

<!-- vfrey-keep -->
**Keep as is.** The vase, the materials, the light rig, the dust, the grain, the plinth and gallery, the caption plate and the sound bed. They are the style.

Script pace: the film uses `kokoro:bm_george` at speed 0.92 and `lineGap` 0.7 (2 words a second on that voice): seven lines of 8 to 13 words make 31 s. A 4-line clip of 10 s works too (the starter proof).

## Plan before coding

1. **One staged shot per script line**: each line has its own painted scene on the vase and its own camera. The vase turns to the next scene in the last second of each line, the cut comes with the next line.
2. **Only spoken numerals appear**; the style needs none. Never paint digits on the pot.
3. Frame 0 already shows the vase, the plinth, the spotlight and the title plate.
4. Retell one real myth in one named ancient version, and keep the picture inside it (what the source says, nothing more). Say the source in the credit line.

## 1. The look in three sentences, and the signature traits

A near-black museum gallery with a single warm spotlight falling on a black-figure amphora that turns slowly on a stone plinth; dust drifts in the beam. The painted band on the vase belly is an animated frieze of black silhouettes with incised detail, white skin for women, a little red, on orange clay, drawn onto a canvas texture that wraps the curved surface. The camera moves around the vase and in to the band for each line; type is a quiet museum serif.

Signature traits (each checkable on one frame):
1. Background nearly black warm brown (`#080604` to `#2a1f14` at the glow), never a lit room, never blue.
2. One spotlight from upper right front; a faint wall glow at 0.06 and a visible cone with haze, never a flat sky.
3. A hand-lathed amphora: round belly, narrow neck, flaring lip, two handles, foot ring; black glaze glossy, clay band satin.
4. The painted band is orange clay `#e0884a` with a meander border above, red-and-black tongue rays at the shoulder, ground line and foot rays below.
5. Figures are black silhouettes `#17100b` with incised lines `#e8a164`, women and one hero cloak in `#d2c6a8` and `#8c2a1c`, profile eye, spare hands.
6. The vase turns (a slow drift on each line, a full turn to the next slot in the last 1.0 s).
7. Dust motes in the beam, small and crisp; no big bokeh discs.
8. A stone plinth with a recessed panel under the vase, lit only at the top.
9. Captions in Playfair Display on a dark plate; the title plate is Playfair caps with a hairline rule.
10. Fine film grain and a soft vignette over everything.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Gallery black | `#080604` `#2a1f14` | page, wall, vignette |
| Glaze black | `#17100b` | figures, neck, foot, handles |
| Clay | `#e0884a` | the painted band ground |
| Incision | `#e8a164` | lines scratched through the black |
| Red | `#8c2a1c` | cloak, tongues, hems |
| White | `#d2c6a8` | women's skin, dots (was `#e9dfc6`, reduced so highlights never burn out) |
| Stone | `#4a4236` `#4b4032` | plinth, columns |
| Light | `#ffdc9e` | spotlight and beam, warm |
| Text | `#f1e6cf` | title; captions `#e9dfc9`, spoken `#ffffff`, keyed `#f0a67a` |

Ratios: clay band at most 35 % of a wide frame, black or near-black at least 55 %; red under 6 %. Never use a bright white background, saturated colours, neon, or a blue rim light stronger than 9.

## 3. Shapes and line

- Vase profile: `SplineCurve` through about 14 points (foot 0.1, belly 0.34 radius, neck 0.1, lip 0.13); lathe 96 segments; the painted v range is y 0.14 to 0.763. Triangles must wind (a, a+1, b) and (b, a+1, b+1) so faces point outward.
- Handles: tubes along a curve, same glaze as the neck.
- Painting: figures 0.5 to 0.6 of the band height, incisions 2 to 3 px at 6144 wide, one outline weight, no gradients.
- Corners: the caption plate and title plate are sharp rectangles with hairlines; nothing rounded.
- Light: spot 105, angle 0.34, penumbra soft, shadow map 2048; rim light 9; roughness follows painted luma (glaze 0.2 to 0.3, clay 0.72).

## 4. Characters and objects

Built in `figs.js` as puppets, `drawFig(c, pose, opts)`:

```js
drawFig(c, stand({ lean: 0.1, hN: [0.2, -0.1] }), { kind: "theseus", cloak: true });   // hero with petasos and red cloak
drawFig(c, walk(phase, { stride: 0.23, swing: 0.07 }), { kind: "woman" });
drawFig(c, pose, { kind: "minotaur", s: 0.9, flip: true, tail: 0.7 });
```
Kinds: `man`, `woman`, `ariadne`, `theseus`, `minos` (crown), `minotaur`. Sizes: leg 0.222, arm 0.16 + 0.15, torso 0.31, head scaled 1.22; hands r 0.024. The Minotaur is drawn at 0.9 to 1.0 so it reads as the biggest silhouette. Props are plain shapes: a door box (wid 0.22, h 0.78), a labyrinth box, a ball of thread and a red dotted thread, rosettes. Fights are two jabs and a fall, never blood.

## 5. Typography

- Captions: Playfair Display 700, 72 css px at 1080 (48 px at 720), `maxWords: 3`, `maxChars: 16`, uppercase, `letter-spacing: 0.02em`, unspoken `#e9dfc9`, spoken `#fff`, keyed `#f0a67a`; never wrap.
- Title plate: line 1 Playfair 700, 66 css px, tracking 0.1em; hairline rule; line 2 Playfair 600, 52 css px, `#e8a27a`, tracking 0.14em. Placed at `top: var(--vf-safe-top)`; the vase lip stays below it (hook D 5.0, y 0.47).
- Caption plate: `rgba(9,6,4,0.78)` with 2 px `rgba(232,162,122,0.55)` top and bottom hairlines, full width, 166 px tall, shown only while a group is live.
- One family (Playfair); at most two sizes on a card; no mono.

## 6. Composition

Design frame 1080x1920 css (720x1280 at export). Hook: the whole vase small and centred (D 5.0), plinth below, title plate above (y 130 to 290), caption band over the plinth. Close shots: the band fills the width, the figures sit above the caption band (y 560 to 1150 at 1920), the vase foot and a pool of floor light below it, so the area under the captions is always scene. End: pull-out to the wide shot with the end plate.

```
hook                 close (per line)        end
 [title plate]        meander band            [end plate]
   vase small          figures acting          vase small
 ---- caption ----    ---- caption ----       ---- caption ----
   plinth              foot + floor light      plinth
```
Camera per line from `CFG.shots`: D 1.5 to 1.95 for close shots (1.5 for a fight so both fighters are in frame), az swing of 4 to 10 degrees, el 3 to 7, look height 0.37.

## 7. Motion

- Feel: slow, 30 fps, sine in-out. The vase drifts at 0.045 rad per second on each line and turns during the last 1.0 s; the camera pushes in only 5 to 8 % per shot.
- Painted motion is stop-motion at 10 Hz (poses held 1/10 s); walks use two-bone IK; strikes are a two-frame lunge and a recoil; the fall takes 1 s.
- Dust: seeded points drift slowly through the beam, twinkle 0.6 to 1.0.
- Title plate: fades in 0.2 s and out before shot 2; the end plate in at T-1.5 s (after the pull-out, so the vase lip never sits behind it).
- vfrey-motion: one hard cut per line with a camera change on that cut, never a constant zoom, subject moves and the camera mostly rests; vfrey-physics: weight shifts on the lunge, the Minotaur's fall has a slide and settle.
- Forbidden: constant zoom, shake, fade-only entries, a static vase with the picture changing underneath, count-up numerals.

## 8. Transitions

1. The default: the vase turns to the next slot during the last 1.0 s of a line (sine in-out) and the camera cuts on the line start.
2. The end: the camera pulls out to the wide shot and the end plate fades in.
Forbidden: crossfades between shots, wipes, whip pans, page curls.

## 9. Sound

Quiet museum: a low D and A pad (slow saw voices through a moving low-pass), a plucked lyre in D Dorian (Karplus-Strong) between lines, a bronze gong on each line start, a soft thump on each punch and the fall, a shimmer on the thread, wind as the vase turns, a small comb reverb. No drums.

```
python3 make-cues.py scenes/<idea>/vfrey/timing.json > music/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues music/cues.json --out music/<name>-bed.wav
```
Script field: `"music": {"file": "music/<name>-bed.wav", "source": "generated:make-bed.py (vfrey amphora style)", "volume": -13, "duck": true}`. Target -14 LUFS integrated, true peak at most -1 dBTP; measure with `ffmpeg -af ebur128=peak=true` and look at a `showspectrumpic`. In the example film the bed sits below the voice (energy under 1.5 kHz) and the voice fills 150 Hz to 10 kHz.

## 10. Shot plan template (30 to 40 s, one shot per line)

| Shot | Line | Length | Picture |
|---|---|---|---|
| hook | the claim | 5 s | wide vase, title plate, procession on the band |
| the problem | who or what | 4.5 s | the beast in its walled room, king beside |
| the hero | who comes | 3.5 s | the hero steps out of the wall edge |
| the gift | what helps | 4.5 s | a hand-over, the thread ball and thread |
| the entry | the bold step | 4 s | door, tie, walk in |
| the fight | the big beat | 5 s | two jabs, the fall, a pause |
| the return | the way back | 5 s | walk out of the door, pull-out to the end plate |

## 11. Reference frames

- `ref-1.jpg` (hook, 1.2 s): copy the dark gallery, the amphora small on the plinth, the museum title plate, the caption plate.
- `ref-2.jpg` (7 s, the beast): copy the close band with meander and tongues, the beast in its walled room, the king and the procession at the sides, glossy foot with floor light.
- `ref-3.jpg` (15 s, the gift): copy the hand-over with the red thread, the two puppets facing each other, rosettes in the field.
- `ref-4.jpg` (22 s, the fight): copy the two silhouettes, the fall, the vase curve at the edges and the peach keyed caption.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` is the page shell (fonts, vignette, grain, title plate, caption plate, captions with a locked rig); the skill folder holds `cfg.js` (the only file to edit), `figs.js`, `paint.js`, `scene.js`. Bundle with esbuild (helpers.md section 1) to `scenes/<idea>/scene3d.js`, rename `starter.html` to `index.html`, then `vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 1 out.png` and `vfrey tick --now --rerender ...`. The proof in `starter-proof.mp4` swaps `cfg.js` and the script for "Heracles and the Cretan bull" (4 lines, 10.5 s).

```js
// cfg.js
slots: [0, 1, 2, 3, 4, 5, 4],       // painted scene shown on each line
shots: [{ D: [5.0, 4.7], az: [-6, 0], el: [4, 4], y: [0.47, 0.44], shift: 0.0 }, ...],   // one per line
```
The scene is a pure function of time (`vfrey.onFrame`): no `Date.now`, no unseeded `Math.random`, no requestAnimationFrame.

## 13. Do / Don't, and the final checklist

Do:
1. Do give every script line its own scene on the vase and its own camera.
2. Do keep the gallery dark and light only the vase.
3. Do keep the knees almost straight (leg 0.222, pelvis 0.455); crouching figures look broken.
4. Do keep roughness painted from luma, clearcoat off.
5. Do cap dust at 22 px and fade the beam near the camera.
6. Do place the title plate above the lip and the end plate with the pull-out.
7. Do keep captions 48 px or more at 720, labels 34 px or more.
8. Do name the ancient source and version in the credit line.
9. Do cue each line by cumulative word index.
10. Do render on the mini one at a time and review every 0.5 s.

Don't:
1. Don't paint digits or modern words on the pot.
2. Don't let the title plate sit behind the vase lip on the hook.
3. Don't wrap a caption group.
4. Don't use clearcoat above 0 or a wide bloom (white glare patches).
5. Don't use a room-lit scene, a space glow or a toy world (that is real-3d or low-poly).
6. Don't draw gore; a lunge and a fall is the hit.
7. Don't invent myth events (the film does not say what happened to Ariadne).
8. Don't zoom constantly or shake.
9. Don't leave the band empty during a line.
10. Don't search the first word of a line to find its start.

Final checklist on the contact sheet:
- [ ] near-black gallery, single warm spotlight and visible dust
- [ ] a glossy black glaze neck and foot, satin clay band
- [ ] the frieze acts the line, readable silhouettes with incisions
- [ ] the vase curves at the edges of every close shot
- [ ] title plate clear of the lip on frame 0
- [ ] captions on the plate, Playfair, no wrap, keyed words in peach
- [ ] floor light and plinth under the captions in every frame
- [ ] -14 LUFS, true peak at most -1 dBTP

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start amphora scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path amphora)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
