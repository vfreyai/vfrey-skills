---
name: vfrey-style-kinetic-type
description: "Use when the chosen video style is Kinetic type (vfrey-style-kinetic-type), or the person asks for a kinetic typography, title-sequence, words-fill-the-screen or lyric-video look. Teaches how to draw, compose, animate and score that look in a vfrey HTML scene, for any topic: giant serif words that slam, stretch, rotate, stack and fill with marble in time with the voice, three colours, two typefaces, vfrey's own captions switched off and a generated drone and hit bed."
allowed-tools: Bash Read Write
version: 2.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Kinetic type
  style-summary: Huge words that fill the screen and move with the voice, like the opening titles of a film.
  style-best-for: motivation, quotes, philosophy, poetry, book summaries, opinion, speeches
  style-poster: kinetic-type.jpg
  style-preview: kinetic-type.mp4
---
<!-- style-bible: v2 -->

# Video style: Kinetic type

Start from `starter.html` next to this file (`npx vfrey styles start kinetic-type scenes/<idea>` creates the folder with it as `index.html`{W}): replace its demo words (the `vfrey-demo` comment at the top of the starter lists them all), run `npx vfrey styles measure scenes/<idea>`, then build the shots. Code to copy is in `helpers.md` the sound script is `make-bed.py`. `reference.md` next to this file holds the stock moves, drawn shot types, motion numbers and the shot plan template: read it before you write scenes. This file teaches a look, never a topic: apply it to the scene you write (`scenes/<idea>/index.html`, HTML + GSAP, engine `vfrey-render`). `scenes/craft.md` in the vfrey skill still holds for everything not said here. Use it for ideas that live in the sentence (a quote, a principle, an opinion, a speech, a book's argument; six to ten words a shot). Not for anything that needs a picture of a thing, a chart, a map, a product or a face.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's, not yours. The `vfrey-demo` comment at the top of `starter.html` lists every one: replace each with your script's words and figures, or remove it; vfrey rejects the scene (`frames.starter-text`) with all leftovers named.

## Plan before coding

The three rules every vfrey style follows (a film that breaks them reads as dead air; `frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. Do not plan in acts of several lines: one line, one change.
2. **The only numeral on a frame is the one that line says.** A count-up must not pass through other values while a different number is spoken: show the figure whole, on its line, and take it away before the next.
3. **Frame 0 already shows a whole word and a picture of the first noun.** Nothing is still entering: no half-typed title, no cut-off glyph, no counter at 0.

## 1. The look in three sentences, and the signature traits

The words are the picture: giant condensed serif lettering in ink, bone and one hot red slams, stretches, rotates and stacks to the beat of the voice on flat colour grounds. No illustration; every frame works as a poster, like film opening titles. Marble inside the biggest letters is the only texture, and vfrey's own captions are switched off.

Signature traits (each one checkable on a frame):
1. Exactly three colours: ink `#0e0d0c`, bone `#ece6d8`, red `#e8391d` (plus marble made from them).
2. One giant word per shot, 60 to 100% of the frame width, stretched vertically up to about 3x, against one small mono line.
3. Playfair Display 900: upright caps for slams, italic lowercase for soft words; nothing else in the headline.
4. Flat colour grounds, one per shot, alternating ink, bone, red so no two cuts in a row look alike.
5. Words stacked in a block of 3 to 5 rows, each fitted to the same width and a different height, filling the frame.
6. Outline copies (3 to 5 px stroke) as echoes of a solid word.
7. Marble fill (veins) inside at most one or two huge words per shot, never on small type.
8. A small JetBrains Mono caps tag (tracked wide) with a counter (`01`, `02`) or a source.
9. Solid rectangles (plates, bands, bars, square corners) behind lines of type.
10. Slanted double-slab wipes between shots (10 degrees); a slam with a jolt of the whole shot on every landing word.
11. No caption band (`"captions": "off"`); faint paper grain over everything (multiply, opacity .10).

## 2. Palette

| Role | Hex | Use |
| --- | --- | --- |
| Ink | `#0e0d0c` | ground, solid type, plates and bands |
| Bone | `#ece6d8` | ground, solid type, outline strokes |
| Red | `#e8391d` | ground, one accent row or word per shot, blocks, rings |
| Marble red | base `#e8391d`, vein `#5a0f06`, highlight `#ff8a6a` | huge words only |
| Marble ink | base `#14110f`, vein `#e8391d`, highlight `#6b6459` | huge words on bone or red |
| Marble bone | base `#ece6d8`, vein `#2a2420`, highlight `#e8391d` | huge words on ink |

- Ratios per frame: the ground is 35 to 100% of the frame; type is 40 to 70%; the third colour (neither ground nor main type) is at most 25%.
- Type on a ground is one of the other two colours (bone on ink, ink on bone, ink or bone on red; red on ink or bone). Red type on a red ground never.
- If `brand.json` has an accent it replaces the red everywhere, still only one accent.
- Never: gradients on grounds (they band), drop shadows, glows, a fourth colour, pure `#000` or `#fff`, translucency over type other than the ghost echoes at .25 to .8 opacity.

## 3. Shapes and line

- Outline type: `-webkit-text-stroke` 4 to 5 px (3 px for small echoes), `color: transparent`, repeating the solid word at the same width and height. Blocks: flat-fill rectangles, a plate tight behind one line. More numbers in `reference.md`.
- Edge treatment: none; letters are crisp vector.
- Texture: marble (`marble(base, vein, hi, seed)` in the starter, `background-clip:text`) and the paper grain, both drawn once with a seeded random.
- Light: none. Depth comes only from scale, overlap and the tunnel.

## 4. Characters and objects

Letters are the characters: `W()` in `helpers.md` builds each word so `y` is the visual centre of the caps.
- Cap height is `0.708 * font-size` (Playfair) or `0.73 * font-size` (mono). `sy = targetCapHeight / capHeight`. Font size comes from `targetWidth / measuredWidth * 100`.
- Stretch limits: upright caps up to 3x; italic lowercase up to 2.1x; beyond that split the word (TOR / MENT) or rotate it 90 degrees. Letter-spacing: `-.02em` caps, `-.025em` italic, `.14em` mono.
- Stock moves (stack, wall, rotated word, outline echo, numeral as shape, spiral, tunnel, split screen) are in `reference.md`.

## 5. Typography

- Giant words: Playfair Display 900 caps, fitted width 880 to 940 px (full-width) or 430 px (a short word beside a plate), cap height 235 to 540 px; colour bone, ink or red (or marble). Soft words: 900 italic lowercase, width 880 to 1760, `sy` 1.1 to 2.1.
- Labels, tags, counters, sources: JetBrains Mono 500, caps, tracked .14em, `fs` 36 to 62 px (counters `01` at 54), wide lines fitted to 900 px. Colour: the ground's opposite.
- Numbers: Playfair caps with `lining-nums`, giant, marble if one per shot.
- Caption plate: none (captions off). If the person turns captions on: a solid ink or bone block 1000 x 190 px at y 1336 to 1526, centred, padding 40 px, one or two lines, the spoken word on a red chip; never over a giant word.

## 6. Composition

There is no caption band (`"captions": "off"`), but `--vf-caption-at` still marks the lower zone; the giant words stay large and run to the bottom edge of the frame.

- Safe area: x 60 to 1020, y 150 to 1750 for type; small text stays out of the right 13% in the lower half.
- Grid: a 5-row grid at y = 245 + 300 i (rows 268 px high) or a 3-row grid at y 330 / 760 / 1180. Full-width words span x 70 to 1010.
- The giant word is a third to a half of the frame height (640 to 960 px) and 80 to 100% of its width.
- Frames more than half flat colour for over 0.7 s need a ghost, an outline echo or a colour block growing under the next word.
- Shot types (STACK, WALL, NUMERAL, ROTATED ECHO, TAG+PLATE) are drawn in `reference.md`.

## 7. Motion

- Everything is a GSAP tween on the one `vfrey.timeline()`, smooth and snappy; helpers in `helpers.md`, numbers in `reference.md`.
- Holds: a word holds for its spoken duration (0.3 to 1.2 s) and must have a second motion (push or drift) during pauses.
- Camera: `push` on every shot: scale 1 to 1.05 or 1.08 over the shot, `power1.inOut`, origin near the key word; a hook punch goes to 1.15 in 0.6 s. Titles land dead still; the world moves around them. Camera and shots: use the vfrey-motion rig (`vfrey/motion.js`) inside these rules.
- Cut on the voice: a word lands 0.04 s before it is spoken (with a jolt of the whole shot); a shot starts at its first word minus 0.1 s.
- Forbidden: a fade (opacity-only) as the main entrance, a linear tween on anything but marble drift, bounce on type except the shake, rotation of small tags.

## 8. Transitions

Allowed (code in `helpers.md` and the starter): the slab wipe (default), a colour flood, a whip, a band grow. Never crossfade, never a zoom blur, never a page flip.

## 9. Sound

vfrey has no built-in music; it mixes a track you give it (the vfrey skill's `music.md`). `make-bed.py` next to this file writes the bed (drone, pad, air; accents `slam`, `whoosh`, `tick`) with `python3` and `ffmpeg` only and no downloads. Mix: bed volume -12, duck under the voice; about -14 LUFS, true peak under -1 dBTP.

1. Make the video once without music, so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path kinetic-type)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey kinetic type style, ffmpeg)", "volume": -12, "duck": true}` and render again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes the bed without accents. No `python3` on the machine: leave `music` out, say so, install nothing.

## 10. Shot plan template (32 to 40 s, 6 to 9 shots)

The 6 to 9 shot template table is in `reference.md`.

Script rules: pace it as `voice.md` in the vfrey skill says (`lineGap`; sample with `npx vfrey voice sample <voice> --script <file> --no-browser` and size the script by the words a second that sample prints for your voice); Set `"captions": "off"`. Words on screen are the script's words; a source, name or date goes in a mono tag only if you can cite it; never invent a quote or statistic.

## 11. Reference frames

Saved in this style's package folder, not installed into projects (the recipe in your project is `starter.html`): look at them before drawing.
- `ref-1.jpg`: STACK on ink, with the red plate and mono tag.
- `ref-2.jpg`: WALL on bone, one red row, red source bar at the bottom edge.
- `ref-3.jpg`: outline echo on ink, `01` counter with its mono line.
- `ref-4.jpg`: marble words, red plate behind a white word, mono line beneath.

## 12. Reference implementation

`starter.html` is a working three-shot scene (stack, numeral with marble and band, wall) with the slab wipes and grain. Replace its placeholder strings, add shots by copying a block, and check it with `npx vfrey render --scene scenes/<idea> --script scripts/<idea>.json --frame 3 out.png`. Run `npx vfrey styles measure scenes/<idea>` again whenever a string changes (no render needed); strings that reach `W()` from a list go in a `/* meas U: A | B */` comment. The starter clamps `ws(i)` indices, but cue each shot to the real word numbers.

## 13. Do and Don't, and the final checklist

Do:
1. Do fit every giant word from the measured table, never at run time.
2. Do keep the last row or tag in the lower third, where a caption band would be.

Don't:
1. Don't add illustrations, icons, images or photos.
2. Don't use a fourth colour, gradients on grounds, shadows or glows.
3. Don't crossfade between shots.
4. Don't put marble on small words.
5. Don't measure fonts in the scene (they load after the build).
6. Don't stretch upright caps past 3x.
7. Don't turn on vfrey's captions over giant words.
8. Don't tween opacity on 3D tunnel layers that an `onUpdate` also writes.
9. Don't leave a wipe slab on screen after its use.
10. Don't use a mono line bigger than a fifth of the giant word's height.
11. Don't invent quotes, dates or statistics.

Final checklist: render, make a 12-frame contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`), look at it phone-sized, and tick each line:
- [ ] Only ink, bone, red (and marble made of them) in every tile; grounds alternate.
- [ ] Each tile has one giant word at 60 to 100% width and one small mono line; condensed serif caps or italic lowercase, stretched at most 3x.
- [ ] No tile is more than half flat colour for over 0.7 s.
- [ ] At least one stack, one outline echo, one marble word and one block or band across the film.
- [ ] No illustration, no caption band; mono tags are caps, tracked wide, with a counter or a source.
- [ ] No word is cropped by the frame; nothing past the safe edges.
- [ ] Every word on screen is in the script; every source or date can be cited; `"captions": "off"` and the `.srt` is written.
- [ ] Every number on screen matches the number the voice says (digits, units and rounding); read the contact sheet against the script.

## Pitfalls

- A missing string logs `no meas`: rerun `npx vfrey styles measure scenes/<idea>` after any text change.
- Wipe slabs need `tl.set` back afterwards; `yPercent` does nothing on a zero-height wrapper (tween `y:"-=N"` in px); GSAP opacity tweens and an `onUpdate` that writes `style.opacity` fight, so 3D layers get only the updater (also called from `vfrey.onFrame`), rotated layers about 80% of the frame width.
- A `frames.text-overlap` warning on stretched stacked words is expected (their boxes overlap, the glyphs do not). `captions.style` does nothing when captions are off.
