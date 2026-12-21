---
name: vfrey-style-parchment-war
description: "Use when the chosen video style is Parchment War (vfrey-style-parchment-war), or the person asks for an ancient war or campaign told on an old parchment map, chibi armies, toy soldiers marching on a map, a battle explained with wax seals and a dashed route, or any history story with two sides, a route and a few dated beats. Teaches how to draw, compose, move and sound that look; the topic, dates and script are the person's."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: style
  style-name: Parchment War
  style-summary: Toy armies march a dashed red route across an old parchment map, sealed with wax each year.
  style-best-for: ancient wars, campaigns, empires
  style-poster: parchment-war.jpg
  style-preview: parchment-war.mp4
---
<!-- style-bible: v2 -->

# Video style: Parchment War

This file teaches a look, never a topic. Apply it to the scene you write (`scenes/<idea>/index.html`, one 2D canvas drawn in 720x1280 design units, a DOM HUD of tags, seal, title box and caption plate, GSAP, engine `vfrey-render`); the script, voice and facts are yours; the vfrey skill's `scenes/craft.md` still holds the rules for every scene.

<!-- vfrey-demo-text -->
**Demo text to replace.** The starter's own words are the example video's: the whole `CFG` block (route nodes, seals "490", tags MARATHON and ATHENS, the keyed caption words, the title box "Marathon, 490" and the four shots). Replace the route, years, place names and keyed words with your own, keep one shot per script line, and delete what you do not use (`title: null`, `ribbon: null`).

Script pace: size the script from a voice sample (`lineGap` 0.4; the film uses `kokoro:am_adam`, 2.3 words a second on that voice). Nine lines of 8 to 13 words give 36 to 40 s and nine shots. A 4-line clip of about 9 s works too (the starter proof).

## Plan before coding

1. **One staged shot per script line**, never one hero shot with the line changing under it. Each shot has its own camera, its own placed figures and a beat that lands on a spoken word.
2. **Only spoken numerals appear**: years are on the wax seal, stamped on the word. `frames.numbers` fails a digit the voice does not say. Other seals carry a picture (ship, tower, sword, gate, crown, arrow), not a number.
3. Frame 0 already shows the title box, a seal, both sides and a tag. Nothing is still entering.
4. Every fact is true and sourced; the map is real land (Natural Earth 10 m in `land.js`); figures are drawn small and sit on real coordinates, so a camera move carries them.

## 1. The look in three sentences, and the signature traits

A warm parchment sheet drawn as an old inked map, east at the top (so a march runs up and to the right), with grey-blue sea, woodcut mountains and thin rivers. Two toy sides stand on it as glossy chibi figures, big round heads, big eyes, tiny hands, a thin warm outline and a plastic highlight, and a dashed red route is drawn by a moving pen. A red wax seal slams down in the top right corner each time the story jumps in time.

Signature traits (each checkable on one frame):
1. Parchment ground `#D9B98A` with cloth-like noise, stained edges and a dark vignette; never white, never blue.
2. Sea is a washed grey-teal `#5E8C99` with a lighter halo `#9DBDBF` along every coast, wave dashes, inked coast line `#4A3520` with a slight hand wobble.
3. East-up map: north is to the left, a compass rose (red north mark) in the lower left at (104, 1160).
4. Woodcut mountains: small cream triangles with hatch shading, walked along ranges at pixel spacing (never a repeated tile that looks like a zip).
5. A dashed red `#B3262E` route, 5.2 px, 18/12 dash, on a 9 px cream underlay, with an arrow head at the pen tip; the pen moves, the dashes crawl.
6. Chibi figures: head about 60 % of the body height, eyes 13 px wide with a white spark, 1.5 to 2 px outline `#3a2417`, gloss from a radial gradient, hands drawn (not mitts), a soft contact shadow under each.
7. Two readable sides by colour: red tunic, gold helmet and round shield for the hero side; purple headband, bronze shield and tan tunic for the rival; the leaders are twice the size of soldiers (hero and a bearded king with a crown).
8. A red wax seal `#A51E2A` (200 px, melted drips, embossed year in Playfair 900 or a glyph) in the top right at (612, 232), stamped on each beat with a slam (scale 1.7 to 1, rotate -26 to -8 degrees, a small bounce).
9. Paper place tags: ivory `#F4EEDF` card, italic Playfair 38 px, a red pin dot, rotated 2 to 3 degrees, pinned to a real place.
10. A title box on frame 0: ivory card, gold border, four gold diamond rivets, a dark pill label, one headline and an italic line wiped in.
11. A dark caption plate under the words (`rgba(43,29,20,0.9)`, gold border), words in Playfair 800, spoken word white, keyed words gold, never wrapped.
12. A procession of small toy soldiers along the lower edge, a compass and bushes, so the area under the captions always has scene content.

## 2. Palette

| Role | Hex | Use |
|---|---|---|
| Parchment | `#D9B98A` `#E6CFA4` | ground, light patches (battlefield, causeway) |
| Stain and burn | `#B58B57` `#7A5A35` | edges, shadows, mountain hatch |
| Ink | `#4A3520` `#2B1D14` | coast, text, outlines |
| Sea | `#5E8C99` `#9DBDBF` | water, coast halo |
| Ivory | `#F4EEDF` `#F3ECDD` | tags, title box |
| Gold | `#D4A23C` `#F2C46B` `#C28A2B` | helmets, keyed caption words, borders |
| Wax red | `#A51E2A` `#B3262E` | seal, route, red accents |
| Side colours | `#9AA34A` moss and `#D98B4B` orange hatch | territory tint of each side (low alpha 12 to 18 %) |
| Rival purple | `#5B2A86` | headbands, tent, robes |
| Skin | `#F2C9A0` | faces and hands |

Ratios: parchment and map 80 %+ of any frame; wax red and route at most 8 %; purple at most 6 %. Never use white backgrounds, flat neon, blue-black space, comic outlines thicker than 2 px, or a violet gradient (that is another style).

## 3. Shapes and line

- Outlines: figures 1.5 to 2 px `#3a2417` at 720; coast 2.2 px ink; rivers 2 px `#5E8C99`; route 5.2 px red over a 9 px cream underlay.
- Corners: tags radius 4, title box 6, caption plate 12, plates carry a hard offset shadow `0 8px 0 rgba(48,28,10,0.35)`.
- Edge treatment: coast wobble from seeded low-frequency noise (a close shot reads hand drawn); territory borders dashed 4 px red, clipped to land.
- Texture: a cached cloth noise plus soft blotches and a 1 px crease cross at the sheet centre; a vignette at 0.45 alpha.
- Light: one soft light from the upper left; figures get a radial highlight at (-0.3, -0.35) of the head and a darker lower rim; shadows are 25 to 30 % ellipses under the feet.
- Gloss recipe: `A.gloss(c, x, y, r, color)` returns a radial gradient lighter at the top left; `A.shade(color, k)` darkens.

## 4. Characters and objects

Built in `pw-art.js` (`window.PWA`). A figure is 100 to 130 design px tall at scale 1 (leaders drawn at scale 1.6 to 1.9, soldiers at 1.0 to 1.15):

```js
A.alexander(c, { t, moving: 1, expr: "grin", pose: "sword", cloak: 1 });   // hero leader
A.darius(c, { t, expr: "shock", scepter: false });                         // rival king
A.soldier(c, { side: "g" | "p", t, ph, march: 1, spear: true, shield: true });
A.horse(c, { t, gait: 1, star: true, rider: (cc) => A.alexander(cc, {...}) });
A.chariot, A.ship, A.noble, A.family;                                       // props with figures
A.house, A.column, A.flame, A.smoke, A.tent, A.bush, A.palm, A.bang, A.swords;
```
Expressions: `neutral grin shock sad grit`. Faces: eyes at y -63, 13 px wide, white spark, brows by expression, a small mouth. March is a hop (leg swing 6 px, body bob 3 px) from `t` and `ph`.

Stock props (all in `pw-art.js`): the hero leader with a plumed gold helmet and red cloak, the king with a crown and beard, soldiers (two sides), horse and rider, scythed chariot, galley ship, house, fluted column with capital, flame and smoke, royal tent with banner, bush, palm, crossed-swords flash, exclamation bang.

## 5. Typography

- Captions: Playfair Display 800, `vfrey.captions("#captions", { style: "plain", font: '"Playfair Display", Georgia, serif', size: 72, maxWords: 4, maxChars: 20, align: "center" })` (72 css px at 1080 = 48 px at 720); unspoken `#e6dcc4`, spoken `#ffffff`, keyed `#f2c46b`; lining numerals (`font-variant-numeric: lining-nums`) so "21" never reads "2I".
- Tags: Playfair italic 700, 38 px, `#2B1D14` on `#F4EEDF`. Seal year: Playfair 900, 68 px, `#f6dcc0` with an embossed shadow; "BCE" 34 px.
- Title box: pill 34 px caps tracking .16em, headline 52 px 900, italic line 40 px.
- One family (Playfair Display), at most three sizes on a card; never a mono font.
- Caption plate: bottom at caption box bottom + 12 px, left and right 12 px beyond the safe area, 3 px `#c28a2b` border.

## 6. Composition

Design frame 720x1280. Top 130 px free of figures except the title box (y 140 to 308, hook only) and the seal (centre 612, 232). Caption band y 813 to 979 (`--vf-caption-at`); the procession and compass sit under it (y 1100 to 1280). Hero leader at 1.6 to 1.9 scale, about 22 % of frame height; soldiers 8 to 10 %. Depth: background map, midground sprites sorted by y, foreground procession lower edge with a fading alpha at the left and right. Named shot types, one per line:

```
hook          march         clash          place         siege
 [title][seal]  [seal]        [seal]         [seal]        [seal]
   king          hero+4        army | army    tent/house    causeway
 hero+2 tag     route arrow    swords flash   hero          hero+tower
 ----caption--  ----caption--  ----caption--  ----caption-  ----caption--
 procession     procession     procession     procession    procession

crossing: ship + route over water      flight: king runs, route follows
```

## 7. Motion

- Feel: smooth, 30 fps, sine-eased. The camera drifts slowly (P changes by 5 to 8 % over a shot) and mostly rests; the subjects move (march hop, charge, flee, route pen).
- Cuts: the shot changes (a hard cut with a seal slam) 0.12 s before each line starts; the rig is mounted locked and `rig.cut` per line so the motion report sees one cut per line.
- Seal: 300 ms slam, `out4`, scale 1.7 to 1, rotation -26 to -8, bounce amplitude 0.045; leaves 100 ms before the next seal.
- Tags: 320 ms `out4` rise with a 14 px drop, hold, 200 ms smooth fade.
- Title box: pop in 300 ms at 0.35 s, wipe of the italic line over 1 s, exits 0.25 s before shot 2.
- Route pen: moves along nodes timed by `[line, fraction]`, sine ease; the dashes crawl at 26 px a second.
- Ambient: soldiers hop on the spot, flames flicker, smoke rises, foreground procession drifts 24 px a second.
- Forbidden: a constant zoom in and out, shake, stepped animation, a lone static hero, count-up numerals, fade-only entries for tags or seals.

## 8. Transitions

1. Cut on the line start with the seal slamming on the same frame (default).
2. A same-shot camera jump between two places is a hard cut inside the shot (`camPath` key at the same time + 0.0001), used when a word names a new place (Alexandria, Persepolis).
3. The end: a ribbon banner drops in (400 ms `out4`) 1.3 s into the last shot.
Forbidden: crossfades, wipes, whip pans, page curls.

## 9. Sound

Light epic: slow low taiko heartbeat every 1.4 s (stronger with double strokes in a clash), a D minor string pad (saw voices softened by a moving low-pass, chord change in four sections), a horn at the open and the close. Accents land on picture events: a deep wax thud as each seal lands, a paper rustle as the title box pops, a whoosh on each cut, a sting on the shock beat, a taiko roll and a sword clang at a clash, fire crackle on burning places.

```
node make-cues.js scenes/<idea>/vfrey/timing.json scenes/<idea>/index.html > scenes/<idea>/cues.json
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --cues scenes/<idea>/cues.json --out music/<name>-bed.wav
```
`timing.json` exists after the first `vfrey tick`. Add `"music": {"file": "music/<name>-bed.wav", "source": "generated:make-bed.py", "volume": -15, "duck": false}` to the script. Target -14 LUFS, peak at most -1 dBTP (the final AAC encode may need `alimiter=limit=0.82`).

## 10. Shot plan template (30 to 40 s, one shot per line)

| Shot | Line | Length | Picture | Seal |
|---|---|---|---|---|
| hook | the claim | 5.5 s | title box, hero with 2 soldiers on the left, rival king on the right, tags, rival shock bang on the key word | year |
| march | first move | 3.5 s | the sea crossing: horse and ships, route arrow, place tag | glyph |
| face-off | the defeat or flight | 5 s | camp tent, rival family runs, hero arrives | year |
| siege | the clever trick | 5.5 s | tower and causeway, cut to a new city | glyph |
| battle | the big battle | 6 s | cleared ground, two armies, chariots charge | year |
| clash | the charge | 3 s | cavalry wedge, swords flash, rival flees | glyph |
| fall | the capital falls | 5 s | gate, then a burning hall (smoke, flames, crackle) | glyph then year |
| end of the rival | the twist | 3 s | rival in a cart, a traitor throws a javelin, crown rolls | crown |
| onward | the road on | 3 s | hero marches off up the route, ribbon banner | none |

## 11. Reference frames

- `ref-1.jpg` (hook, 1.8 s): copy the ivory title box with rivets and pill, the wax seal "334 BCE", the rival king with a name tag, the hero with two soldiers, the dark caption plate.
- `ref-2.jpg` (siege, 12.4 s): copy the causeway across the sea, the toy tower, the ink coast with its pale halo, the red route with arrow, the tag under the city.
- `ref-3.jpg` (battle, 23.6 s): copy the cleared parchment ground with soft edges, the armies in rows, the scythed chariots, the king on his chariot, the year seal.
- `ref-4.jpg` (end, 33.4 s): copy the gate with a wax seal glyph, the hero at the gate, the red route on parchment with hatch territory, the caption plate.

The reference frames are not installed with the skill: they stay in the vfrey package, so look at them before you start.

## 12. Reference implementation

`starter.html` renders with `vfrey render --scene <folder> --frame 2 out.png` and, with a script of 4 to 10 lines, `vfrey tick`. It loads `land.js` (Natural Earth 10 m land clipped to lon 4 to 80, lat 8 to 58, public domain; rebuilt by `data/gen-land.mjs`), `pw-base.js` (parchment, sea, coast, mountains, rivers, projection), `pw-art.js` (the toys) and `pw-scenes.js` (route, procession, compass and `PWS.shot(spec)`). Copy the folder next to `index.html` (rename `starter.html` to `index.html`). Edit only the `CFG` block:

```js
nodes: [{ ll: [lon, lat], at: [lineIndex, fractionOfLine] }, ...]          // the route pen
seals: [{ shot, year: "490", at: 0 }, { shot, g: "ship|tower|sword|gate|crown|east", at: 0.05 }, { shot, year, w: ["^330", lineIndex] }]
tags:  [{ shot, text, ll: [lon, lat], dx, dy, rot, from, to }]
shots: [{ kind: "hook|march|clash|place", cam: [{ t, lon, lat, P }], terr: { mac, per }, ...kind options }]
```
`P` is design px per degree of latitude (30 shows an empire, 200 a region, 450 to 550 a battlefield); the map is east-up so x = 360 - (lat - cam.lat) * P and y = 610 - (lon - cam.lon) * P * 0.81. Land outside lon 4 to 80 and lat 8 to 58 is not in `land.js`; regenerate with `data/gen-land.mjs` (needs `npm i world-atlas topojson-client`).

The scene is a pure function of time (`vfrey.onFrame(t)`): no `Date.now`, no unseeded `Math.random`, no `requestAnimationFrame`; all randomness is `PW.rng(seed)`. Custom shots follow the pattern in `pw-scenes.js` (`SH[i] = { cam(p, X), flags(t, p, X), draw(c, f, t, p, X) }`, `f(lon, lat)` returns design px).

## 13. Do / Don't, and the final checklist

Do:
1. Do give every script line its own staged shot with its own camera and figures.
2. Do stamp a wax seal on every beat, a year only when the voice says it.
3. Do keep both sides readable by colour and keep the leaders twice the soldiers' size.
4. Do draw the route with a moving pen and tie nodes to spoken lines.
5. Do keep captions at 48 px or more and tags and seal text at 34 px or more at 720x1280.
6. Do fill the area under the caption plate (procession, compass, bushes).
7. Do use lining numerals in Playfair.
8. Do sort sprites by y and cast a contact shadow under each.
9. Do vary the foreground per shot (side and spacing) so it never looks like a loop.
10. Do cite the facts in the notes and say what is drawn, not measured (armies are symbols, not counts).

Don't:
1. Don't show a numeral the voice does not say.
2. Don't leave the map empty: add a prop, soldiers or terrain in every frame.
3. Don't zoom constantly or pump the camera.
4. Don't use faces on real people beyond the chibi toys, and don't draw gore (a flash or a bang is the hit).
5. Don't put a tag over a face or the seal; slide it to the nearest free side.
6. Don't wrap a caption group over two lines.
7. Don't use white, blue-black, violet gradients or comic halftone.
8. Don't draw an army's size as a claim; say "symbolic" in the notes.
9. Don't put sprites at the caption band's height without a plate behind the words.
10. Don't merge two beats into one shot to save work.

Final checklist on the 12-frame contact sheet (one line per trait):
- [ ] parchment ground with stains and vignette, no white
- [ ] east-up map with grey-teal sea, halo coast, woodcut mountains
- [ ] a compass rose lower left on every frame
- [ ] a dashed red route with a pen arrow
- [ ] chibi figures with gloss, outline, contact shadow, two readable sides
- [ ] a red wax seal top right on every frame, stamped on each beat
- [ ] paper tags with pin dots for every named place
- [ ] a title box on frame 0
- [ ] the dark caption plate, Playfair 800, gold keys, no wrapped groups
- [ ] a toy procession along the lower edge
- [ ] one staged shot per line, nothing empty

## Style rules
- Pace the script as `voice.md` in the vfrey skill says: `lineGap`, and size the script by a voice sample (`npx vfrey voice sample <voice> --script <file> --no-browser`, then use the words a second that sample prints for your voice).
- Size the script by the words a second that sample prints for your voice, never by a fixed figure.
- Start from the starter: `npx vfrey styles start parchment-war scenes/<idea>` copies it, and for a three.js style prints the bundle commands.
- Change the picture on every script line and finish the change before the line ends: no hold past 3 seconds.
- Captions sit on a plate, never over the subject.
- Fill the lower third to the bottom edge with scene content, so it is not an empty bar under the captions.
- Keep every on-screen label and caption large: at least 34 px at 720 wide, captions 48 px.
- The contact sheet uses `tile=6x2`.
- Make the sound bed from the project folder: `python3 "$(npx vfrey styles path parchment-war)/make-bed.py" --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav`.
- If python3 is missing, leave `music` out of the script: the film still renders, with the voice only.
