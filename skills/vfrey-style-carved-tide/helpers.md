# Carved Tide: helpers

Everything is a pure function of the frame time; randomness is seeded.

## 1. Print engine (ct-base.js)
`CT.ink(c, path2d, "indigo", lw)` fills a plate colour with its offset and strokes the black key line twice. `CT.setReg(n)` picks the misregistration offsets for shot n. `CT.P(svg)` caches a Path2D. `CT.bake(W, H, K)` returns the two overlay canvases (normal, multiply); `CT.border(c, x0, y0, x1, y1)` draws the print border last.

## 2. Figures (ct-art.js)
`CTA.person(c, { kind, x, y, s, t, expr, look, armR, armL, walk, flip, held })`. `armR: [shoulderDeg, elbowDeg, "open"|"fist"]`.

## 3. Animals (ct-beasts.js)
`CTB.elephant/rooster/horse/crab/shrimp(c, { x, y, s, t, walk })`. Entrances: `x` offset by `(1 - e) * 560` with `e = out3((p - t0) / 0.7)`.

## 4. Sea and scenery (ct-sea.js)
`CTS.waveRow(c, { t, y, bottom, uw, h, fill, band, speed, seed, lw, claws })`: one row of crests that scroll; use `noBand: true` for a lone crest. Rows alternate `speed` sign. `CTS.mountain`, `cloud`, `sun`, `house`, `hall`, `bamboo`, `palm`, `rain`, `bolt`.

## 5. Tally tags
To make a number countable draw nine small glyphs with a stagger of 0.13 s after the word (see shot 3 in `ct-shots.js`).

## 6. Shots
`SH[i] = { cam(p) -> {z,x,y}, draw(c, t, p, X) }`; `X.st[i]` is the shot start, `wordAt(/re/, line, default)` gives a word time. `CTKINDS` offers four parameterised shots for the starter.

## 7. Post-render checks
Strips every 0.5 s at full size; nothing empty under the plate; no tag over a face; every digit spoken; `ffmpeg -af ebur128=peak=true`; `showspectrumpic`.
