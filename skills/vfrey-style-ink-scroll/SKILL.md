---
name: vfrey-style-ink-scroll
description: "Use when the chosen video style is Ink Scroll (vfrey-style-ink-scroll), or the person asks for a Chinese ink-wash film about a real saying, proverb or classical text: rice paper, brush strokes that thin to dry tails, ink bleeding into paper, mist bands, a red seal and real brush calligraphy, with a lone traveller, pine and boat."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Ink Scroll
  style-summary: Ink-wash brush strokes bleed softly on cream paper, with mist bands and one red seal.
  style-preview: ink-scroll.mp4
  style-best-for: sayings, proverbs, slow reflection
  style-poster: ink-scroll.jpg
---
<!-- style-bible: v2 -->

<!-- vfrey style bible v2 -->
# Video style: Ink Scroll

This teaches a look, not a topic. Scene = `scenes/<idea>/index.html` (starter.html is one self-contained file; split it into util.js ink.js gl.js art.js shots.js main.js if you like), engine `vfrey-render`, 1080x1920.

<!-- vfrey-demo-text -->
**Demo text to replace.** The saying, the slips text, the calligraphy columns and the seal character in `shots.js`, the Chinese numerals, the shot subjects (pine, hugger, pagoda, road), and `font.js` (subset to the demo glyphs: re-subset for new Chinese text with pyftsubset).
<!-- vfrey-keep -->
**Keep as is.** Paper, ink baker, GL reveal, mist, captions and the sound bed.

Script pace: `kokoro:bm_george`, speed 1.0, lineGap 0.5, 7 lines = 34 s.

## Plan before coding
1. One staged shot per line, subject plainly shown. 2. One real saying with a verified source, attribution worded "attributed to". 3. Check the Kokoro reading of every name and unit (it says "Lau tsoo" for "Lao Tzu", not "Laozi"; "li" reads wrong, so say "Chinese miles"). 4. Check glyph coverage of the brush font before choosing the text. 5. Frame 0 already shows ink.

## 1. Look and signature traits
Cream rice paper with fibres and a vignette. Ink only: black to pale grey washes, thick-to-thin strokes with dry-brush tails and soft bleed halos, mist bands between planes, one red seal. Traits: pressure strokes; a wash with a wet edge; bleed that lags the brush; paper tooth showing in dry strokes; calligraphy in a real brush font.

## 2. Palette
Paper #efe9da, ink #16161a to #3c3b3f, washes 8 to 30 % black, seal red #b3261e, captions #151515 spoken and #5c574d unspoken (contrast over 3:1 matters: the checker fails lighter greys).

## 3. Shapes and line
Mountains: a wash body, shade planes, raindrop-stroke clusters, a thin ridge stroke. Pine: S-curved trunk, drooping branches, flat needle clouds. Road: one tapering stroke. Reeds: curved thin strokes. No outlines on washes.

## 4. Characters and objects
Traveller: side view, conical hat, robe, bundle, staff, two-bone legs, 7.5 heads tall; must read in silhouette; only walk phases that do not overlap legs. Pagoda tier: box, posts, door, curved roof with upturned corners. Bamboo slips with cords. Seal: rounded square, character knocked out.

## 5. Typography
Brush CJK (Ma Shan Zheng) for the saying, 172 px columns. English captions Playfair Display italic 76 px (51 px at 720 wide; minimum is 48 at 720). Labels 54 to 66 px. Max two sizes per card.

## 6. Composition
Subject centre or on a third, clear band at y 1320 to 1600 (mist) for captions, rocks and reeds below. Do not leave the area under the caption empty.

## 7. Motion
Camera rests; ink moves. One slow cosine pan (shot E, 560 px in 4.7 s). Strokes arrive in 1 to 3 s with ease-out; the traveller walks at constant speed. No zoom. Motion check: grade maxxed, dead run 1.5 s.

## 8. Transitions
Hard cuts on the line start minus 0.08 s. The first shot starts 0.7 s already drawn (frame 0 must not be empty).

## 9. Sound
`make-bed.py` (stdlib, seeded): D-pentatonic guqin-like plucks, a breathing drone, brush, dab and paper rustle on stroke cues, counting plucks as the nine tiers rise, a seal thump and a closing chord. `python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --out music/bed.wav`, then `vfrey tick ... --music music/bed.wav --music-source generated:make-bed.py`. Tick ducks and normalises to -14 LUFS, true peak under -1 dBTP. Cue shot indices live in the `CUES` table.

## 10. Shot plan template (30 to 40 s)
A hook walker on a mountain path (line 0) | B the source: bamboo slips and title (1) | C the first image, tree and sprout (2) | D second image, pagoda tiers counted (3) | E third image, long road with the pan (4) | F the caveat, two lengths then the large walker and 足下 (5) | G the saying in brush and English plus seal and source (6).

## 11. Reference frames
ref-1..4.jpg (540x960): hook, slips, pagoda, closing seal frame.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation
starter.html (self-contained), script-example.json. starter-proof-sheet.jpg shows it running with another script.

## 13. Do / Don't, final checklist
Do: verify quote and source from primary text; say "attributed to"; keep digits spoken; keep captions one line (maxWords 3, maxChars 17); check glyphs. Don't: copy a real painting; show unit conversions you cannot defend; use lighter caption greys; let a shot start empty. Checklist: motion maxxed, checks 40 clean, -14 LUFS, true peak at or below -1, file at most 3 MB.

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start ink-scroll scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit at `top: var(--vf-caption-at)`.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Check the film on a contact sheet before you call it done: `ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and stills at the beat times with `--frame <t>`.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path ink-scroll)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey ink-scroll style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
