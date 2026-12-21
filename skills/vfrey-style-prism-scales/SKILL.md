---
name: vfrey-style-prism-scales
description: "Use when the chosen video style is Prism Scales (vfrey-style-prism-scales), or the person asks for macro photography of iridescent butterfly-wing scales, structural colour, thin-film interference, a shimmering blue that shifts with the light, shallow depth of field with a focus pull, or a fact story told on one macro subject (butterflies, beetles, feathers, opals, soap films, CDs). Teaches a look, not a topic."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Prism Scales
  style-summary: Macro iridescent wing scales shift from blue to violet to green as the focus racks.
  style-best-for: structural colour, optics, butterflies
  style-poster: prism-scales.jpg
  style-preview: prism-scales.mp4
---
<!-- style-bible: v2 -->

# Video style: Prism Scales

This file teaches a look, never a topic. Start from `starter.html` + `scene.js` + `cfg.js` (engine `vfrey-render`, plain WebGL2, no libraries); see `helpers.md`. The script, facts and voice are yours.

## 1. The look
Macro photograph of a butterfly wing at 20x to 100x: rows of overlapping scales like roof tiles, each a slightly different tilt, shining blue, then violet, then green as a soft band of light sweeps over them. The lens is wide open: only a thin slab is sharp, the rest melts into round, soft discs. A water drop and a few bright specks sit on the wing. One shot pulls out to the whole wing.
Signature traits (each checkable on a frame):
- scales are shingled with visible rounded tips, per-scale tilt, fine ridge lines in the focus band
- colour is thin-film, not a flat tint: the same wing goes blue, violet, teal, green inside one shot
- a bright glint on some scales that twinkles as the light moves
- depth of field is thin: sharp band, then disc bokeh with a cat's-eye squeeze near the edges
- a dewdrop that refracts the scales (upside-down, bright pinpoint highlight)
- the focus rack is slow and visible (blurred to sharp over 2 to 4 s)
- the photo grain, vignette and slight chromatic fringe of a real macro lens
- whole-butterfly wings are curved sheets, not flat planes: each wing is displaced along its normal by a camber (about 0.34 u^2 near the tip, a drooping leading edge and a slight ripple, amplitude growing as the wing lifts), solved by three fixed-point iterations in the pixel shader, and the surface normal follows the camber so the sheen bends across the wing
- the whole-butterfly shots show a real butterfly outline (forewing, hindwing, body, antennae) seen from above on a dark green blurred ground with bokeh specks, tilted in 3D so the blue shifts to violet and dark
- eyespot close-ups are made of visible scales arranged into rings (scale beads, depth of field like the macros), never a flat print

## 2. Palette
Structure blues #2A3FD8 to #3FD0F0 (violet #6A2BD8 at grazing tilt, green #2EEA6A for thicker scales), ground #07140E, scale shadow #0A1030, specular white #F4F8FF, ink black #0E1014, eyespot ring yellow #E8B82A, peacock wing red #8E1E1E. Captions: plate rgba(6,10,24,0.82), text #F4F8FF. Never: flat single-hue fills, neon outlines, pure white backgrounds, more than 3 hue families in a shot.

## 3. Shapes and light
A wing is a 2D lattice of scales: rows offset by half a cell, each scale an SDF (rounded tip, pointed base) with a per-scale tilt and ridge normal. Colour: multilayer reflectance (N=6 layers, n_eff 1.25) evaluated at 15 wavelengths with a CIE to linear-sRGB table; the reflectance peak lam0 shifts toward blue by cos(theta_t) as the tilt grows. Light: one soft key whose direction is mirrored to the camera (`Lrel`) so glints reach the lens; it sweeps 40 to 80 degrees over a shot. Anisotropic half-vector lobe along the ridge direction. Dewdrop: a small circle that refracts the scale colour. Optics: pass A scene HDR with the circle of confusion in alpha; three 2x box downsamples; pass B disc gather with neighbour-CoC weighting; pass C ACES, vignette, chromatic aberration, dither.

## 4. Objects
Shot params (`params(t)` in `scene.js`): P (centre in cell units), az and el of the viewing tilt, lam (peak wavelength nm), W (view width in cells), K (focus slab sharpness), fo (focus offset), L (light), tilt, twink. Shots: `macroA` (dewdrop, focus creeps), `macroB` (low raking angle, shingles), `macroC` (ridges and veins), `wideM` (whole wing, light sweeping), `eyeE` (eyespot racks into focus), `eyeF1`, `eyeF1b`, `eyeF2` (eyespot variants with an ink wipe), `wideP` (whole peacock wing). Whole butterflies (`FS_BF`): `wideM` is a Morpho and `wideP` a peacock butterfly (Aglais io), both drawn from outline polygons (Chaikin smoothed), lifted wing planes (`phi`), tilt `a`, yaw `b`, in-plane rotation `rho`; the peacock has four eyespots and opens its wings (the flash). Small props: drops (up to 4), bokeh specks, border dots, veins, the ink wipe. Eyespot ring radius is about 1.5 mm and the eye shots use W of 2.8 to 3.9 so each scale is 17 to 24 px wide.

## 5. Typography
Playfair Display, 92 px captions at 1080 base (about 61 at 720), one line, max 3 words and 16 characters per caption, dark plate #06101C at 82 percent, text #F4F8FF. Chips (numbers the voice says): sub label 58 px, big numbers 150 px weight 900, unit label 60 px (all at least 34 px at 720 wide), dots 30 px; dark glass card at the top. Never fewer than 48 px at 1080 for text.

## 6. Composition
Caption band is the bottom 22 percent; the lower third of each frame still has scale texture (no empty band). Macro subject is the whole frame; the sharp slab sits in the upper-middle. In the whole-butterfly shots the butterfly fills the frame width and sits above the caption band (centre about 45 percent from the top).
```
macro:  [ sharp band ]   wide:   (  wing  )   chip (top)
        [ bokeh      ]           (  eye   )   [eyespot]
        caption                  caption      caption
```

## 7. Motion
The camera rests or creeps (W drifts under 1 percent a second). Light, focus and tilt move: the light band sweeps, tilt breathes with a 0.26 rad amplitude at 5.7 Hz only during the peacock "flick", focus racks over 2 to 4 s, glints twinkle, specks drift. Hard cuts on spoken beats, one shot per 2 to 5 s. Forbidden: constant zoom, shake, spin, camera reversals, dissolves.

## 8. Transitions
Hard cut only, on a spoken word or a line start, between held framings. One reveal: the last shot pulls from macro to the whole wing (a cut, not a zoom).

## 9. Sound
Pure-python synthesis (`make-bed.py`), 32 kHz, no samples. Lydian pad (low, slow), air noise, sparse high bells as shimmer, and picture cues from `make-cues.js`: sweep (filtered noise follows the light), drop (a soft plip), snap (focus lands), ping (a number lands, pitch per number), ink (low filtered swish), bloom. Run: `node make-cues.js scenes/<idea>/vfrey/timing.json > cues.json; python3 make-bed.py --timing ... --cues cues.json --out music/<bed>.wav`; the script sets music volume -15, duck false; the CLI normalises to -14 LUFS, true peak at most -1 dBTP.

## 10. Shot plan (34 s)
| Time | Line | Shot | Event |
|---|---|---|---|
| 0 to 6 | 1 | macroA | drop sharp, specks drift, hook |
| 6 to 11 | 2 | macroB | shingles come into focus |
| 11 to 15 | 3 | macroC | ridges, sheen sweeps |
| 15 to 18 | 4 | wideM | the whole Morpho tilts in 3D: blue, violet, dark |
| 18 to 22 | 5 | eyeE | eyespot racks into focus |
| 22 to 31 | 6 | eyeF1, F1b, F2 | chips, ink wipe, intact again |
| 31 to 34 | 7 | wideP | the peacock butterfly flashes its wings open, four eyespots |
Shots are keyed to line starts and words in `cfg.js`; change the plan, not the code.

## 11. Reference frames
- `ref-1.jpg` blue macro with dewdrop: copy the sharp drop, the soft fall-off and the gradient from blue to teal
- `ref-2.jpg` shingled scales: copy the scale shape, the shadows between rows and the green
- `ref-3.jpg` eyespot with chip: copy the ink-black rings, the yellow and the chip card
- `ref-4.jpg` whole wing: copy the dark ground with bokeh and the wing size

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation
`starter.html` loads `cfg.js` (the plan) and `scene.js` (everything else). It renders with `vfrey render --frame T out.png` or `vfrey tick`. Edit `cfg.js`: `plan` (shot per line or word), `paint` (the word where the ink wipe starts, or null), `chips` (number cards on spoken words). Limit: the shot parameters for eyespots (EYE cell, ring colours) are for the peacock wing, and the two whole-butterfly outlines are in `MORPHO_*` and `PEA_*`; for a different subject edit the `classify` function (rings, veins, dots), the outline arrays and `params(t)`. `make-cues.js` also keys its sounds to line numbers; edit it with the plan.

## 13. Do and Don't
Do: keep the sharp band narrow and moving; let thin-film colour change inside a shot; use mirror-geometry light so glints reach the camera; hold each framing 2 s or more; put numbers on screen only when said (split a number into its own element so the check does not read a counter); keep the lower third full of scale texture; render at 1080 and check every 0.5 s.
Don't: flat tint; one hue for the whole film; a leaf or blob silhouette for a butterfly (use a real outline, body and antennae); eyespots as flat rings (keep scale texture and depth of field); a bright blob drop; empty caption band; zoom; claim facts the voice does not say.
Final checklist (see `checklist.md`): scales read as shingles? colour moves blue to green? bokeh discs round and soft? one visible rack focus? drop refracts? whole-wing reveal? caption one line, 48 px or more? numbers voiced? loudness -14 LUFS, peak at most -1 dBTP?

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start prism-scales scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- The only numeral on a frame is the one that line says.
- Frame 0 already shows a whole word and a picture of the first noun: nothing is still entering.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path prism-scales)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey prism-scales style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
