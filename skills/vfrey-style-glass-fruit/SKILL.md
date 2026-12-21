---
name: vfrey-style-glass-fruit
description: "Use when the chosen video style is Glass Fruit (vfrey-style-glass-fruit), or the person asks for ASMR cutting of glass fruit, a transparent glass lemon or strawberry sliced by a knife, refraction, caustics, light bending, or a fact story where each cut reveals the next idea (optics, glass, sand, light, lenses, rainbows, diamonds). Teaches a look, not a topic."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Glass Fruit
  style-summary: Glass fruit on dark walnut is cut with a steel knife while light bends through it.
  style-best-for: optics, light facts, satisfying cuts
  style-poster: glass-fruit.jpg
  style-preview: glass-fruit.mp4
---
<!-- style-bible: v2 -->

# Video style: Glass Fruit

This file teaches a look, never a topic. Start from `starter.html` + `scene-starter.js` + `schedule.js` (engine `vfrey-render`, three.js 0.187 bundled by esbuild); see `helpers.md`. The script, facts and voice are yours.

## 1. The look
Clear coloured glass fruit sits on dark walnut in a black room lit by one warm spot from the upper left. A steel knife cuts it, the halves part slowly, and bright coloured caustic webs with colour fringes glow on the wood under each piece. Between cuts small white light-ray tubes run through the glass to show the idea being said.
Signature traits (each checkable on a frame):
- fruit is translucent glass with a visible tint (not opaque plastic), a bright long highlight, and a thin rim glint
- the cut face shows inner structure (segments, seeds, ring of kiwi, strawberry achenes) seen through the glass
- a coloured Voronoi caustic web with red/blue fringes sits under every piece, same hue as the fruit
- wood is dark walnut with grain, a warm pool of light, black falloff at the top
- polished steel knife: dark spine, brushed body, bright edge, sliding streaks, dark handle with rivets, constant speed
- 4 to 10 glass shards or beads tinted like the fruit, one bounce, never confetti
- a few star sparkles flicker on the rims
- one fruit per idea; the fruit colour changes with the idea
- light-ray tubes: white capsules with a round start dot, dashed normal line for angle demos
- a rounded chip that says what the number means ("light: 2/3 speed in glass"), only when the voice says it
- one caption plate in the bottom band, cream with brown text

## 2. Palette
Ground #0b0705 (fog and vignette), wood mid #59331b to #7a4a28 (procedural), key light #ffd7a6, rim #ffdcae weak. Glass tints: lemon #F4E21A, strawberry #E8142E, kiwi #6FD62A, orange #FF7A12, grapefruit #FF4F78. Steel #9aa3ad to #eef2f6. Caption plate #FFF3DE, text #2A1A10, highlight #B4570F. Never: blue or grey wood, white backgrounds, neon outlines, more than one hue family per cut, caustic white core above 10 percent.

## 3. Shapes and light
Fruit are lathe solids (profile by cosine-spaced samples), split into pieces at the cut planes; the shell is a thin single-sided glass, inner parts are opaque emissive. Glass: MeshPhysicalMaterial transmission 1, ior 1.52, thickness 2.4, roughness 0.05, near-white colour, attenuation colour desaturated (0.55 x tint + 0.28) with attenuationDistance 1.05 so thick edges darken like real glass, dispersion 0.45, clearcoat 0.3, env 1.5, FrontSide only. Flesh emissive stays low (0.42 walls, 0.3 core) and caustic gain 1.35 so the colour reads as glass, not candy; for the dome halves the walls are 2.6 x thicker and the dome cameras look down at 52 to 54 degrees so the segment wheel shows through the glass. Flesh colour comes from opaque inner walls and core (per fruit), not from a solid tint. Tone mapping Neutral, exposure 1, fog 9 to 19. Environment: PMREM of a dark room with 4 to 6 emissive softbox panels. Caustic: additive ShaderMaterial under each piece, two Voronoi layers, per-channel scale for fringes. Key SpotLight intensity 520, angle 0.5, penumbra 0.95. Light never inside the frame: the key sits upper left off screen.

## 4. Objects
Fruit: lemon (a .95, r .62, 9 segments), strawberry (a .86, r .66, 14 seeds ring), kiwi (a .72, r .52, 24 radial lines), orange and grapefruit (dome halves, 10 to 11 segments). Knife: extruded blade 2.4 long with emissive streak texture, capsule handle, 3 rivets. Props: sand dish (lathe bowl, heap, falling grains), light-ray tubes, dashed normal, shards (instanced, closed-form arc), star sparkles. All built in code; see `scene-starter.js`.

## 5. Typography
Baloo 2, 92 px captions at 1080 base (46 at 540), weight 800, one line, max 3 words and 15 characters per caption, plate #FFF3DE with 20 px padding and radius 20, highlight word #B4570F. Chip: 104 px (34 px minimum at 720 is satisfied), dark glass pill. Only numbers the voice says go on screen. No other labels.

## 6. Composition
Caption band is the bottom 22 percent; nothing important under y 1500 of 1920. Hero sits in the upper two thirds (view offset 9 percent). Subject scale 30 to 45 percent of frame height in wides, 55 to 70 in macros. Named shots with camera az/el/d/fov: wide (10), face (9.4), sideLow (10.5), dish, macro (6.4), top (9.5, up x), top2, slabSide (az 55, el 30), section, domeTop, low, wide2, macro3, wide3.
```
wide: ....   top-down: ..|..    macro: [ big fruit ]
     [fruit]        --[slab]--          [  glass   ]
     caption         caption             caption
```

## 7. Motion
Camera rests; hard cuts on the beat, one shot per 2.2 to 3 s; no zoom, no pan, no shake. Knife descends at constant speed (0.5 to 2.1 s), lifts out. Halves part with ease-out over 1.2 s and settle. Shards: gravity arc, one bounce, fade after 1.6 s. Sparkles flicker at 6 Hz. Ray pulses move at constant speed and slow to 2/3 inside glass. Forbidden: bounce easing on the camera, constant zoom, spinning fruit, reversals.

## 8. Transitions
Hard cut only, on a spoken beat, to a new camera and a new fruit. Optional: the previous fruit stays in frame for the first 0.3 s of the next cycle as pieces. Forbidden: dissolves, wipes, zooms.

## 9. Sound
Pure-python synthesis (`make-bed.py`), 32 kHz, no samples. Quiet pad (A minor, very low), sparse glass plinks, small room reverb. Cues from `make-cues.js`: slide (knife), crunch (cut, pitch per fruit), clink x5 (pieces settle), lift, flip, ping (ray pulses), pour (sand), glow, flare. Run: `node scripts/make-cues.js scenes/<idea>/vfrey/timing.json > scripts/cues.json; python3 scripts/make-bed.py --timing ... --cues scripts/cues.json --out music/<bed>.wav`; the script sets music volume -15, duck false; the CLI normalises to -14 LUFS, true peak at most -1 dBTP.

## 10. Shot plan (34 s)
| Time | Line | Shot | Event |
|---|---|---|---|
| 0 to 3.5 | hook | wide, face | lemon cut, halves part |
| 3.5 to 9 | line 1 | sideLow, dish | strawberry cut, sand pours, chip |
| 9 to 17 | line 2 to 3 | macro, top, slabSide | kiwi slab, ray pulses, bend |
| 17 to 25 | line 4 to 5 | section, domeTop, low | orange dome, rays gather; grapefruit |
| 25 to 34 | line 6 | macro3, wide3 | lemon slices, payoff |

## 11. Reference frames
- `ref-1.jpg` wide opening cut: copy the knife angle, glass tint and the caustic web
- `ref-2.jpg` strawberry and sand dish: copy the pour and the glass dome
- `ref-3.jpg` kiwi slab top-down with ray tubes: copy the tube thickness and dashed normal
- `ref-4.jpg` caustics frame with halves: copy the web under pieces and the glints

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation
`starter.html` loads `scene3d.js` bundled from `scene-starter.js` (+ `schedule.js`, `cfg.json`). It renders with `vfrey render --frame T out.png`. Edit `schedule.js` (cycles, shots, events keyed to line starts) and replace the script; chips appear only when the voice says the number. Limit: the sand dish and ray demos are keyed to script lines 1 to 5; for another topic rewrite `ev` and drop the demos you do not need.

## 13. Do and Don't
Do: keep glass FrontSide; make inner parts opaque; use env panels; keep the wood dark; tint shards like the fruit; cut on a spoken beat; one fruit per idea; use real caustic colour of the fruit; hold each camera at least 2.2 s; put numbers on screen only when said; render at 1080 and check every 0.5 s; keep caption one line.
Don't: DoubleSide glass; transparent inner parts; white caustic cores; fruit bigger than the frame; light source in frame; zoom; shake; dissolve cuts; bounce on the camera; more than 3 words per caption; claim facts the voice does not say; wood glare at grazing angles (low env intensity).
Final checklist (12-frame sheet): tinted translucent glass? cut face shows inner structure? caustic web under each piece in fruit hue? wood dark with grain? knife steel with streak? shards tinted? caption one line, 46 px or more at 540? only spoken numbers on screen? camera still within a shot? hard cuts only? hero above caption band? loudness -14 LUFS, peak at most -1 dBTP?

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start glass-fruit scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- The only numeral on a frame is the one that line says.
- Frame 0 already shows a whole word and a picture of the first noun: nothing is still entering.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path glass-fruit)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey glass-fruit style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
