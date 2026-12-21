---
name: vfrey-style-scale-ladder
description: "Use when the chosen video style is Scale Ladder (vfrey-style-scale-ladder), or the person asks for a scale of the universe video, a cosmic zoom out, how big is X compared to Y, powers of ten, distances from a hill to the galaxy, or any one subject pulled back through nested sizes with a readable scale bar. Teaches how to draw, compose, move and sound that look; the topic, numbers and script are the person's."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Scale Ladder
  style-summary: One continuous pull-back from a kid on a hill to the visible universe, with a scale bar.
  style-best-for: scale, distance, powers of ten
  style-poster: scale-ladder.jpg
  style-preview: scale-ladder.mp4
---
<!-- style-bible: v2 -->

# Video style: Scale Ladder

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, one 2D canvas drawn in 720x1280 design units, a small HUD of DOM plates, GSAP, engine `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds the rules for every scene.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's: the `CFG` block (level ids, `L` values, dimension texts "12,742 km", "384,000 km", "150 million km", "4.5 billion km", "4.2 light-years", "100,000 light-years", "93 billion light-years", the keyed words) and the ten script lines. Replace the dimension texts and the `word` that raises each one with your own numbers and units, keep one level per spoken line, and delete a level you do not use (the ladder row at the bottom redraws itself for the levels you keep). `SL.lenLabel` writes every unit for you (km, AU, light-years), so a bar always reads true.

Script pace: size the script from a voice sample (`lineGap` 0.6; the film uses `kokoro:af_heart`, 2.6 words a second on that voice). Ten lines of 6 to 11 words give 36 to 40 s and ten shots; 4 lines work too (`CFG.cam` speeds the pull for a clip of 6 s, see the starter proof).

## Plan before coding

The rules every vfrey style follows (`frames.still` fails an 8-second hold and `frames.numbers` a number the script does not say):
1. **Change the picture on every script line and finish the change before the line ends.** Here the change is the next scale arriving; the YOU pin stays put and the world is what moves.
2. **The only numerals on a frame are the ones the voice says**, in the dimension plate, raised on the spoken word. The scale bar shows the frame's own size, not a claim, and never has a "?" or "...".
3. Frame 0 already shows the hill, the kid, the pin, the bar and the ladder row; nothing is still entering. No page chrome: no corner label, no episode pill, no logo.
4. Compute every size from a constant with a source (the `C` table in `sl-base.js`); say it true; round only the way the voice rounds.

## 1. The look in three sentences, and the signature traits

A midnight-blue atlas where one red YOU pin stays fixed on the screen while the world around it shrinks through nested scales: a dusk hill, a town medallion, a raster Earth, the Moon's bead chain, the Sun and its orbits, nearby stars, the galaxy, the cosmic web. Every scale is a richly drawn layer with cream linework and one gold highlight; the old scale shrinks into a round medallion in the middle of the next one. A scale bar and a dimension line with a plate keep the true size readable the whole way.

Signature traits (each checkable on one frame):
1. A red `#ff5a4a` YOU pin with a cream 3 px outline and a tail, in the same place in every scale (it only drifts a few dozen px between levels), label 34 px, 800 weight.
2. A scale bar top right: a cream line with end ticks and a label (1 m, 200 km, 5 light-years ...) that is always a 1, 2 or 5 times a power of ten and 100 to 300 px long.
3. A vertical log ruler at the left with a coral flag showing where this scale sits between 1 m and 93 billion light-years.
4. A ladder row at the bottom (y 1148, under the caption band): nine round emblems joined by a line that fills gold as you climb; the current rung is larger and ringed in gold.
5. Midnight palette (`#060c1c` to `#12274d`), cream `#f7ecd4` linework, gold `#ffcf6b` for the one thing to read, coral only for the pin, flag and Neptune-like accents.
6. Earth is a raster globe sampled per pixel from a land mask, day side, dusk band, night side with city lights, clouds, an atmosphere rim; the pin sits on a real place.
7. The Moon is shown as 30 Earths laid in a line (a bead chain), the Moon at its true size at the end, a dashed orbit with 12 ticks, rings every 100,000 km.
8. The solar system is drawn with true orbit radii, asteroid belt (2.2 to 3.2 AU) and Kuiper belt (30 to 50 AU) as real dots, planets as marker rings when they are smaller than a pixel.
9. A dimension line with a rounded plate (dark `rgba(6,12,30,0.84)`, cream border, 38 px) that fades up on the spoken number and is never on top of the pin.
10. Faint dotted rings, one per power of ten, around the pin so a pull through empty space still reads as a pull.
11. Every hold fills the frame between the top safe area and the captions with its scale's subject, large and drawn in full: the lit Earth globe (clouds, terminator, the pin on a real place) about 500 px wide, Earth and Moon both named and ringed, the Sun with the four inner planets as discs on their orbits, all eight planet orbits with the Kuiper band and Pluto's eccentric orbit at 110 AU, the whole spiral galaxy with the Sun ringed, the cosmic web inside a cream-rimmed disc. No hold is a dot on black.
12. When a scale's own drawing shrinks below about 9 px it becomes a round emblem on the pin, so the viewer always sees what they came from as a small object.
13. Captions in Google Sans Flex 800, 74 css px at 1080 (49 px at 720), cream, the spoken word white and numbers or units gold, never wrapped.
14. A calm, continuous pull with eased holds; the camera never zooms in and out.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Night | `#060c1c` `#0b1630` `#12274d` `#1b3a63` | page, space, vignette, plates |
| Cream | `#f7ecd4` | all linework, bar, labels, plate border |
| Paper | `#efe0bd` | rims of medallions |
| Gold | `#ffcf6b` | keyed caption words, ladder fill, the current rung, dim emphasis |
| Pin red | `#ff5a4a` | the YOU pin, flag |
| Coral | `#ff6b57` | accents (orbit arcs, light pulse trail) |
| Hill | `#1b2250` `#5a3f78` `#c8647a` `#f6b27a` | dusk sky |
| Earth | `#1d5f8f` `#0f3566` sea, `#6fa571` `#4c8561` land, `#d9bd82` sand | globe and terrain wash |
| Mint, ice | `#7ee0c0`, `#9cc8ff` | town water, cosmic web filaments |

Ratios: night blue is 60 to 90 % of every space frame; gold at most 8 %; pin red at most 3 %. Never use violet backdrops (that is gravity-well and neon), Baloo type, or an amber monospace HUD (real-3d).

## 3. Shapes and line

- Linework: cream hairlines, 1.3 to 2 px at 720 (orbits 1.3, the Earth orbit 2), round caps, dashed only for orbits and the Moon ring.
- Medallions: the finished scale shrinks into a circle with a paper rim (`#efe0bd`, 4 px) and a dark inner ring, placed at the pin. A medallion fades only by its size (smoothstep on its pixel radius), never by time.
- Plates: radius 16, 2 px cream border at 60 % alpha, padding 9x18.
- Emblems: a 50 px circle with a night fill and a tiny drawing of the scale (hill at dusk, town streets, half Earth, Moon on an orbit, sun, planet rings, stars, spiral, web).
- Light: one sun direction on Earth; one warm Sun glow on the solar view; no other glows (a mild bloom on the galaxy core only).
- Ground between town and Earth: crisp rotated field and block cells with a dark hairline edge, rivers as a thin noise ridge, hillshade; never a blurred green wash.
- Texture: the cosmic web is filaments from a periodic Zel'dovich-style tile; Earth carries noise clouds; nothing else is textured.

## 4. Characters and objects

The kid on the hill: round head, yellow beanie with a red bobble, mint scarf, a red coat, raised left arm, right arm resting on a white-and-red brass-capped telescope on a tripod, a lantern at the left, fireflies and flowers in the grass. It is drawn once, procedurally, in `sl-human.js` (`drawHill`); it faces the camera, blinks and talks (mouth open by `t`), never mirrors.

```js
SLx.human.drawHill(ctx, { t, night: 0, wave: 0 });   // night 1 and wave 1 for the reprise at the end
SLx.human.drawTown(ctx, { ppm, t });                // a procedural town in metres, 1000 m radius
SLx.space.drawEarth(ctx, cm);                       // raster globe, pin at Da Lat
SLx.space.drawMoon(ctx, cm);  SLx.space.drawSolar(ctx, cm);  SLx.space.drawNearby(ctx, cm);  SLx.space.drawGalaxy(ctx, cm);
SLx.web.drawUniverse(ctx, cm, L);
```

The memory emblem (`drawMemory` in the starter) draws the previous scale's rung emblem, 66 px, on the pin once that scale's real drawing is under 9 px (it fades in over 1.5 to 9 px); labels (Moon, Earth, Neptune, Pluto, Proxima) are placed by `putName`, which tries eight positions and avoids the pin, the dimension plate and the scale bar.

Stock props (all in the starter): the hill and kid, the town, the globe and terrain wash, the bead chain Moon, the solar view, the nearby star chart, the galaxy, the cosmic web, the pin, the ruler, the bar, the dimension plate.

## 5. Typography

- Captions: Google Sans Flex 800, `vfrey.captions("#captions", { style: "plain", size: 74, maxWords: 4, maxChars: 22, align: "center" })`, 74 css px at 1080 = 49 px at 720 (minimum 48). Unspoken `#e3d8c0`, spoken `#ffffff`, keyed (`CFG.keys`) gold `#ffcf6b`.
- Labels: Google Sans Flex 700 at 36 to 38 px in design space (never below 34): the bar label, the dimension plate, the object name. The YOU pin is 34 px, 800, tracking .06em.
- One family only; never a mono font and never a fourth size on a card.

## 6. Composition

Design frame 720x1280. Safe area: top 130, caption band y 813 to 979 (the film's `--vf-caption-at`), the ladder row at y 1148 (under the band, so the area under the captions always has scene content). The pin sits at `ax, ay` per level (x 300 to 470, y 450 to 665), never in the caption band. The scale bar sits top right at y 120 to 150. The plate is always above y 840; it slides sideways past the pin or below it if it would overlap. Named shot types, one per level:

```
hill        town          earth        moon         sun           solar
 (kid)      (medallion)   ( globe )    ( orbit )    ( Sun )       ( rings )
  YOU        YOU           YOU plate    YOU plate    plate YOU     YOU plate
 ladder     ladder        ladder       ladder       ladder        ladder

stars        galaxy       universe     reprise (hill at night, the cut)
 (stars)     ( spiral )   ( disc )      (kid waves under the Milky Way)
  YOU plate   YOU plate    YOU plate     YOU
 ladder      ladder       ladder       ladder
```

## 7. Motion

- Feel: smooth, never stepped. The scale is a staircase in log10 space: each transfer eases in and out by `sine`, each hold creeps at 0.025 decades a second so a hold is never frozen.
- Transfer length `D = (1.3 + 0.28 x decades) x dscale` seconds, leaving 0.8 s before the end of the previous line (so every number is read on a held level) and arriving 0.5 s into the next.
- The pin does not move; the world scales around it. Between levels the pin drifts to its new `ax, ay` while the world is in transit.
- Time-lapse where something orbits: the Moon at 1 s = 2 days, the planets at 1 s = 3 days (a sun-earth frame that keeps the Earth line still). Nothing else animates faster than 0.4 turn a second.
- Dimension plates rise 0.4 s on the spoken number (`out4`) and fall away 0.6 s before the next transfer.
- Forbidden: a constant zoom in and out, a pump, a shake, a transfer longer than the line allows, count-up numerals, fade-only entries.

## 8. Transitions

1. The pull-back is the transition: no cut and no crossfade between scales. LOD by on-screen size makes the previous scale shrink into a medallion inside the next (a medallion fades only by its pixel radius).
2. The only cut is the payoff: back to the hill at night, the kid waving under a Milky Way, with a soft thud and a chord (`thud`, `bloom` cues).
3. The rig is mounted locked (`rig.shot` plus `rig.cut`, zoom 1) so the checks see cuts per line; the picture itself scales on the canvas.
Forbidden: crossfades, wipes, whip pans, a pull and a push within 4 s of each other.

## 9. Sound

Warm and rising: a D major add9 pad whose root climbs a whole tone over the film (the pull-back rising), a faint wind, a sparse glassy shimmer. Every sound lands on a picture event: a soft pluck when the YOU pin lands, a rising filtered-noise sweep over each transfer, a glockenspiel note when a level is reached (one step higher on a pentatonic scale each level), a high bell on each spoken number, a soft thud and an open chord on the cut back to the hill.

```
node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<name>-bed.wav
```
`timing.json` exists after the first `vfrey tick`. Make the bed after the voice is timed and before the final render. Target -14 LUFS, peak -1 dBTP; the bed rides under the voice.

## 10. Shot plan template (30 to 40 s, one shot per line)

| Shot | Line | Length | Picture | Plate |
|---|---|---|---|---|
| hill | the hook question | 4 s | kid, telescope, dusk, bar 1 m | none |
| town | the first scale back | 4.6 s | the hill shrinks into a town medallion | none |
| earth | the first number | 4.4 s | lit globe 500 px wide with clouds and terminator, pin on it | 12,742 km |
| moon | the second number | 4.6 s | Earth and Moon ringed and named, 30 Earths bead chain, dashed orbit | 384,000 km |
| sun | an AU | 3.5 s | the Sun and Mercury to Mars as discs on their orbits | 150 million km |
| solar | the far planet | 3.4 s | eight orbits, Kuiper belt band, Pluto's ellipse, two names | 4.5 billion km |
| stars | the nearest star | 3.7 s | stars at true distance and bearing | 4.2 light-years |
| galaxy | the galaxy | 3.4 s | the full spiral with dust lanes, the Sun ringed | 100,000 light-years |
| universe | the visible universe | 3.5 s | the disc with its cosmic web | 93 billion light-years |
| payoff | the hill again | 3.5 s | cut back, night, waving | none |

With fewer lines delete levels in `CFG.levels` (keep the first and the `cut` level); `SL.camera` and the ladder row follow. With `CFG.cam = { firstHold, early, dscale, lag }` a 4-line clip fits 6 s (the starter proof does).

## 11. Reference frames

- `ref-1.jpg` (hill, 1.2 s): copy the kid with the telescope on a dusk hill, the red YOU pin over the head, the 1 m bar top right, the log ruler left, the ladder row of nine emblems along the bottom.
- `ref-2.jpg` (Earth and Moon, 12.0 s): copy the dashed orbit with its ticks, the 30-Earths bead chain, the Moon and the Earth both ringed and named, the dimension plate on the line, the bar "200,000 km".
- `ref-3.jpg` (50 AU, 20.8 s): copy the eight tinted planet orbits around the Sun, the Kuiper belt as a pale band of dots, Pluto's dashed ellipse, the Neptune and Pluto names off the pin, the bar "20 AU".
- `ref-4.jpg` (galaxy, 29.0 s): copy the full spiral with its arms and dark dust lanes, the bright core, the gold ring on the Sun's place, the plate under the disc.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` renders with `vfrey render --scene <folder> --frame 2 out.png` and, with a script of 4 to 10 lines, `vfrey tick`. It loads `land.js` (Natural Earth 1:110m land, public domain, rebuilt by `data/gen-land.mjs`), `sl-base.js` (helpers, palette, true constants), `sl-camera.js` (the staircase), `sl-human.js` (hill, kid, town), `sl-space.js` (Earth, Moon, solar, stars, galaxy) and `sl-web.js` (cosmic web). Copy the folder next to `index.html` (rename `starter.html` to `index.html`). The CFG block is one line of JSON; `make-cues.js` reads it too.

The scene is a pure function of time (`vfrey.onFrame(t)`): no `Date.now`, no unseeded `Math.random`, no requestAnimationFrame; every random shape comes from `rng(seed)`.

Level framing that fills the frame: `L` is log10 of the frame width in metres, so pick it from the object's size (Earth 500 px wide is `L` 7.263, Mars's orbit across the frame `L` 11.71, 110 AU wide `L` 13.22); the pin's `ax, ay` is the object's centre for a globe and a point on the orbit for the Sun views.

Renderer note (cost many renders): a ring or arc whose radius is thousands of pixels and lies wholly off the frame makes the renderer drop whole frames to blank. Skip any ring whose radius minus the distance to the farthest corner is above 30 px (the solar orbits do). After a render, check for blank frames: the ladder row is flat on a blank one.

## 13. Do / Don't, and the final checklist

Do:
1. Do keep the pin in the same place and let the world move.
2. Do compute every size from a sourced constant and round it only the way the voice does.
3. Do draw each scale richly (the town has roads and lake, the Earth has clouds and city lights), and shrink it into a medallion in the next.
4. Do keep a scale bar and a ruler readable on every frame, labels at 34 px or more and captions at 48 px or more at 720x1280.
5. Do raise a dimension plate on the spoken number and keep it off the pin and above the caption band.
6. Do ease every transfer and let a hold creep so nothing is frozen.
7. Do mark bodies smaller than a pixel with a ring and say so in your notes (true size, drawn marker).
8. Do state in notes that the scale change is drawn, the rig is locked.
9. Do time-lapse orbits and say the rate in the notes (Moon 2 days a second, planets 3 days).
10. Do make a bed whose root climbs and put a sound on every level change.

Don't:
1. Don't zoom in and out, shake, or pump the scale; one pull-back only.
2. Don't show a numeral the voice does not say, or any "?" or "..." placeholder.
3. Don't wrap a caption group over two lines or put text under the caption band; the ladder row sits under it on purpose.
4. Don't use a violet backdrop, Baloo type or a mono HUD font.
5. Don't leave a scale empty: if the view is dark space, show the power-of-ten rings, the star dust and the ruler.
6. Don't stroke huge off-screen circles (see section 12).
7. Don't draw bodies at a false size; if it is a marker, ring it.
8. Don't claim the arms of the galaxy are measured: they are a schematic spiral, the Sun's distance (26,700 light-years) is the only true placement.
9. Don't move the plate over the pin.
10. Don't fade a thing in from nothing: it rises, grows from its medallion or cuts in.

Final checklist on the 12-frame contact sheet (one line per trait):
- [ ] a red YOU pin at the same place in every frame
- [ ] a scale bar top right and a log ruler at the left on every frame
- [ ] nine round emblems along the bottom with a gold progress line
- [ ] each scale is a finished drawing, and the earlier one shrinks into a medallion
- [ ] a raster Earth with day, dusk, night and city lights
- [ ] the Moon as 30 Earths in a line
- [ ] true-distance stars and the Sun's orbit rings
- [ ] a dimension plate on each number, never over the pin
- [ ] midnight blue, cream line, one gold, no violet, no Baloo
- [ ] captions at 49 px, gold numbers, no wrapped groups
- [ ] the last shot is the hill again at night

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start scale-ladder scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path scale-ladder)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- Add to the script: `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey scale-ladder style)", "volume": -14, "duck": true}` and render again with `--rerender`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
