---
name: vfrey-style-parallax-25d
description: "Use when the chosen video style is 2.5D Diorama (vfrey-style-parallax-25d), or the person asks for a 2.5D, pixel diorama, 'pixel sprites in a 3D world', tilt-shift miniature, 'like a modern pixel-art role-playing game' or lit miniature town look. Teaches how to build that look in a vfrey HTML scene for any topic with the shipped WebGL toolkit (no packages): a real 3D stage of boxes, roofs and props with pixel-art textures, flat pixel sprites only for characters, one low warm sun with soft shadow maps against cool shade, tilt-shift depth of field, bloom, haze, dust, a perspective camera with one slow move, captions on a flat card and a generated music bed."
allowed-tools: Bash Read Write
version: 2.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: 2.5D Diorama
  style-summary: Pixel-art characters in a lit 3D miniature town, with long sun shadows, a tilt-shift blur and a slow camera move.
  style-best-for: history, a day in the life, places, villages and cities, how things were made, travel, folklore, explainers set somewhere
  style-poster: parallax-25d.jpg
  style-preview: parallax-25d.mp4
---

<!-- style-bible: v2 -->

# Video style: 2.5D Diorama

**The one rule that makes this style: everything in the world is real 3D geometry, and only the characters are flat.** The ground, buildings, roofs, walls, stairs, fountains, trees, barrels, crates, carts, stalls, bells and every other prop are meshes, lit by the sun, casting and receiving real shadows, seen through a perspective camera. ONLY people (and animals, if any) are flat 2D pixel sprites, standing in that 3D world as camera-facing billboards and casting shadows on the 3D ground. The 3D surfaces carry pixel-art textures (drawn on small canvases, nearest-neighbour filtering) so the world and the sprites match, but the volumes are real. Never build scenery or props from flat sprites or stacked 2D layers.

Call it "2.5D" or "pixel diorama". Do not name or copy any game: no names, characters, sprites, maps, logos or music from existing games. Every sprite and texture is drawn by you for the video.

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, engine `vfrey-render`); `scenes/craft.md` holds for everything not said here. **Start from `starter.html` next to this file (`npx vfrey styles start parallax-25d scenes/<idea>` creates the folder with it as `index.html` and the `diorama.js` it loads, whichever agent folder this skill was installed in; without diorama.js the render stops with `scene.page-error`)**. `diorama.js` is the toolkit (plain WebGL2, no install, no network); `helpers.md` lists every call; the music script is `make-bed.py` next to this file. **Read `reference.md` (camera numbers, motion beats, shot plan, pitfalls) before you write scenes.**

<!-- vfrey-demo-text -->
**Demo text to replace.** The `vfrey-demo` comment at the top of `starter.html` lists the example video's words: "YOUR TITLE", "ONE LINE UNDER IT", "THE FOUNTAIN". Replace each with words from your script, or remove it (`frames.starter-text` rejects leftovers). The `vfrey-keep` comment names the style's own chrome, which may stay: "Diorama error:".

## When to use it, when not

- Use it for anything that happens in a place: a day in a village or city, history told through streets, workshops and towers, how a thing was made, travel, folklore.
- Not for charts and numbers (use data-story), fast kinetic text, a real product or a face, ideas with no place, or deep space (use real-3d).
- **It needs a graphics chip.** It draws with WebGL2 in vfrey's headless Chrome (a 33 s film renders in about 40 s on an Apple Silicon Mac). Without a GPU, Chrome draws in software and a render is many times slower or fails. Never send it to a cloud render.

## Plan before coding

1. Write 5 to 8 spoken lines, a hook in line 0, a payoff in the last. Pace as `voice.md` says (`lineGap`; `npx vfrey voice sample <voice> --script <file> --no-browser`; size the script by the words a second that sample prints for your voice).
2. One place per one or two lines: 3 or 4 places in a 30 to 40 s film, each its own `world` with its own light.
3. Beat list: per line, the words where the hero picture changes. Cue every beat from a word with `cue(line, /^word/)`, never from fixed seconds.

The three rules every vfrey style follows (`frames.still` fails an 8-second hold, `frames.numbers` a number the script does not say):
1. **Change the hero picture on every script line, and finish the change before that line ends.** No hold past 3 seconds; a long line gets a second or third beat. One line, one change at least.
2. **The only numeral on a frame is the one that line says.** A tag with a figure ("6 YEARS") shows only while its line says it, and no counter runs through other values.
3. **Frame 0 already shows a whole title and the lit place.** Nothing is still entering at the start.

## 1. The signature traits

1. Real geometry: every building, roof, wall, tree, prop and piece of ground is a mesh with depth, seen in perspective.
2. Characters, and only characters, are flat pixel sprites with crisp square pixels and a 1 px dark outline.
3. Pixel-art textures on every surface, about 16 texels a metre, hard edges.
4. One low warm sun (elevation 8 to 30 degrees) from one side; long shadows; the shadow side cool blue-violet, never grey or black.
5. Soft shadows from the shadow map under and behind everything, characters included; a dark contact blob under anything that stands.
6. Tilt-shift: the middle band sharp, the foreground and background strongly blurred; a blurred foreground object (a wall top, a tree, a barrel) partly framing the shot.
7. Bloom on lamps, windows, fire and sunlit pale walls; haze or light shafts; floating dust catching the light.
8. A warm grade and a vignette.
9. One camera move per shot (a crane, a dolly or an orbit of a few degrees), eased in and out, never static, never shaking for long.
10. The picture fills the frame to the bottom edge; captions sit on a plate, a flat cream card in the caption band.

## 2. Palette

Pick per video from the topic: warm lit walls and ground, one strong roof colour, a few saturated accents, a cool blue-violet ambient. Example:

| Role | Example | Use |
| --- | --- | --- |
| sunlit walls | `#e3b47c`, `#dc9a7c`, `#ead2a8` | stucco, plaster (base, darker, crack) |
| roofs | `#b8583a` / `#8e3f2c` / `#5e2a24` | tiles: lit row, gap, shadow |
| ground | `#a88c70` to `#b89c7c`, joint `#5e4a44` | cobbles, dirt, planks |
| foliage | `#4a6230`, `#5f7a3a`, `#7c9446` | tree crowns, cypresses |
| sun | `#ffc68c` (morning), `#ff9a6a` (dusk) | `world({ sun: { color } })` |
| ambient | sky `#6a78e0`, ground `#5a4870` | the cool shade; never grey |
| accent | `#c8743a` | the spoken word on the caption card, tag edges, awnings |
| card / ink | `#f6ecd8` / `#2b2028` | caption card, title card, text |

The grade pushes shadows toward blue and highlights toward orange (`grade.cool`, `grade.warm`). No pure black, no pure white surfaces. Dusk: a red low sun, a violet sky, warm window light.

## 3. Shapes and line

- Build the stage in metres from the toolkit's real volumes (`helpers.md` lists them). Never a sprite for scenery.
- Textures: draw every surface on a small canvas with `Diorama.pix` or the stock `TEX` set, from the palette. `D.mat(canvas, { density: 16 })` keeps 16 texels a metre; nearest-neighbour filtering makes each texel a crisp square.
- Detail on walls is geometry standing proud of the wall (windows, shutters, sills, doors, beams, a balcony), so it casts small shadows.
- Moving parts are nodes: `w.node(build)` gives geometry its own position, rotation and scale every frame. `{ castOnly: true }` makes a roof that shades a cut-away room without hiding it from the camera.

## 4. Characters and objects

- Characters are 16 x 26 px pixel sprites (`Diorama.person(look, pose)`, or your own strings with `Diorama.sprite` and `strip`), shown with `w.sprite(img, { height })`. Height about 2.4 to 2.8 m so the pixel grid stays readable at the camera distance: one sprite pixel at least 4 px on screen.
- Sprite textures never get mipmaps and use nearest filtering: their pixels stay crisp. They face the camera, flip when walking left, step 7 to 8 frames a second while moving and stand still otherwise; their shadow is drawn from the sun's side so it has the full figure's shape.
- Give a character a job. Three to six per place; one walks while the line is spoken. Objects the line names are big and in the sharp band.

## 5. Typography

| Role | Font | Size (px at 1080 wide) | Colour |
| --- | --- | --- | --- |
| title card | Google Sans Flex 680 | about 90, two lines, plus a JetBrains Mono line under it | ink `#2b2028` on `#f6ecd8` |
| tag beside a thing | JetBrains Mono 700 | about 39, uppercase | `#ffe2b0` on `#2b2028`, a hard accent shadow |
| captions | vfrey `box` captions | vfrey's size | ink on a cream card, the spoken word on the accent |

Cards are flat and square-cornered with a hard offset edge (`box-shadow: 6px 6px 0`); the title card in the upper band at frame 0. Tags follow a 3D point with `D.project([x, y, z])`, one at a time, in the upper half, never over the caption band. Caption card: `top: var(--vf-caption-at)`, `height: var(--vf-caption-h)`, side insets `var(--vf-safe-left)` and `var(--vf-safe-right)`, max 4 words.

## 6. Composition

- 9:16: background buildings in the top third, hero object and characters in the middle band (y 30% to 62%), open ground under the caption band to the bottom edge, a blurred foreground object at one bottom corner.
- Camera: perspective, field of view 32 to 38 degrees, pitch 22 to 40 degrees down, distance 20 to 40 m; more in `reference.md`.

## 7. Motion

- One camera move per shot (a shot every 2 to 4 s) with `D.move(a, b, t0, t1, t)` (ease in and out): a crane, a dolly (distance 15 to 25% shorter), or an orbit of 10 to 20 degrees of yaw. Never static; a 0.25 s impact shake is fine, never a long one; never two overlapping moves.
- Beats on words (`pop`, `ease`, a light up over 0.5 s, a swinging bell), one at a time, each done in under a second. Walks are linear in position and finish at a mark; idle characters breathe at 2 frames a second.
- Everything is a pure function of `t` in `vfrey.onFrame`: no clock, no state from the last frame, seeded random only.

## 8. Transitions

A focus pull between places: the whole picture blurs out over about 0.35 s, the place changes at the peak, and the next one comes back into focus (`D.render(world, cam, t, { blurAll, dim })`), about 0.3 s before the next line starts. The camera moves through the cut. Forbidden: fades to black, wipes, spins, a cut with no blur.

## 9. Sound

Bed: a gentle little-town theme at 92 bpm, a plucked lute arpeggio over a pad and a drone. Accents: a whoosh at each focus pull, a chime when something is revealed, a church bell, a thud or rumble rarely. Mix: `volume: -17`, `duck: true`. vfrey has no built-in music; it mixes a track you give it (`music.md`). `make-bed.py` needs only `python3` (standard library, no downloads) and is deterministic.

1. Make the video once without music, so `vfrey/timing.json` holds the real voice times.
2. Write `scenes/<idea>/cues.json` (format at the top of `make-bed.py`), then from the project folder: `python3 "$(npx vfrey styles path parallax-25d)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<idea>-bed.wav`
3. Add to the script `"music": {"file": "music/<idea>-bed.wav", "source": "generated:make-bed.py (vfrey 2.5D pixel diorama style)", "volume": -17, "duck": true}` and make it again with `--rerender`.

One pass instead: `--duration 60` with no `--timing` writes the bed with no accents. No `python3` on the machine: leave `music` out, say the video has no music and why, and do not install anything unasked.

## 10. Shot plan template (30 to 40 s)

Four shots (square, workshop, cut-away room, tower at dusk): the table is in `reference.md`.

## 11. Reference frames

In this style's package folder, not installed into projects: `ref-1.jpg` market square at frame 0, `ref-2.jpg` the village oven, `ref-3.jpg` a painter's workshop (cut-away room), `ref-4.jpg` the bell tower at dusk (details in `reference.md`).

## 12. Reference implementation

`starter.html` renders out of the box and passes every vfrey check (a village square, a title card, a tag, a caption card, one slow 8-second crane). Replace `INPUTS`, palette, stage and beats; keep the plumbing (`create`, `world`, `onFrame`, the error box). Check a still: `npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`; a green text box is the scene's own error: fix the line it names.

## 13. Do, don't and the final checklist

Do: real geometry for everything but characters (flat sprites with crisp pixels and an outline, large enough that the pixel grid reads); a perspective camera with a field of view of 32 to 38 degrees, raised three-quarter view; one low warm sun and a cool ambient per place; a blurred real object in the foreground of every place; one camera move per place; the hero picture changes on every line, from a spoken word.

Don't (what not to do):
1. Flat layers with a drop shadow, or scenery made of sprites or stacked 2D cut-outs.
2. An orthographic (parallel) camera: the world reads flat and isometric. Always perspective.
3. A static camera, or a long-shaking one.
4. Blurry upscaled pixels: no smoothing, no mipmaps on sprites.
5. Plastic default 3D lighting: a grey ambient, a high noon sun, no colour in the shade.
6. No shadows, or shadows only under some things.
7. Names, characters, maps, sprites, logos or music from existing games, or a trademarked name for this kind of look: call it 2.5D or pixel diorama.
8. `Date.now`, `requestAnimationFrame`, an unseeded random or state carried between frames.

Final checklist on the contact sheet (`ffmpeg -v error -y -i "videos/<file>.mp4" -vf "fps=12/<seconds>,scale=270:480,tile=6x2" -frames:v 1 -update 1 contact.jpg`, and one frame a second for the 3-second rule):
- [ ] Every building, prop and tree is a lit volume; only people are flat.
- [ ] Long sun shadows, characters included; the shade is blue-violet.
- [ ] Middle band sharp, the rest blurred; a blurred near object in every place.
- [ ] Bloom, haze and dust in the light; warm grade and vignette.
- [ ] One camera move per shot, never still; focus pulls between places.
- [ ] The picture changes on every line and at least every 3 s; frame 0 shows the title and the place.
- [ ] Numerals only while their line says them; captions on the card in the band.
