# Parchment War: helpers

Everything here is seek-safe: a pure function of the frame time, no timers, no `Math.random` at draw time (seeded `PW.rng` only).

## 1. Projection (pw-base.js)
`const f = PW.mk({ lon, lat, P })` returns `f(lon, lat) -> [x, y]` in 720x1280 design px. East is up: `x = 360 - (lat - cam.lat) * P`, `y = 610 - (lon - cam.lon) * P * 0.81`. `P` is px per degree of latitude. `PW.drawMap(ctx, f, { K, mac, per, chan })` draws parchment, sea, coast, rivers, mountains and (when `mac` or `per` is above 0) the two territory tints and dashed borders; `PW.vignette(ctx, K)` last.

## 2. Camera (pw-scenes.js `camPath`)
`camPath([{ t, lon, lat, P }, ...])(p)` eases (sine) between keys, `p` is seconds into the shot. A cut inside a shot is two keys 0.0001 s apart. Keep P changes under 8 % in a shot; move the subject, not the camera.

## 3. Route and pen
`PWS.setNodes(nodes)` then `PWS.setupRoute(timing)`; each node `{ ll: [lon, lat], at: [line, fraction] }` becomes a time. `PWS.penAt(t)` gives the pen tip; `PWS.drawRoute(ctx, f, t)` draws the cream underlay, the red dashes and the arrow.

## 4. Sprites
`put(list, y, y, fn)` queues a draw, `flush(ctx, list)` sorts by y. `at(c, x, y, scale, fn, flip)` places a sprite. `phalanx(c, list, f, x, y, cols, rows, dx, dy, scale, side, t, march, seed)` lays out soldier blocks. The shot kinds in `PWS.shot(spec)`: `hook`, `march`, `clash`, `place` (options in the starter).

## 5. Seals, tags, title (starter.html)
Seals are DOM wrappers around a cached wax canvas (`waxCanvas(glyph)`), stamped by `sealFrame(t)`; `year` seals add Playfair text. Tags are pooled `.tag` elements positioned from `f(lon, lat)` each frame. The title box uses `CFG.title`, the end ribbon `CFG.ribbon`.

## 6. Captions
Plate behind the words: `#capplate`, bottom aligned to `vfrey.captionBox` bottom + 12 px, shown only while a caption group is live. Keyed words (digits and `CFG.keys`) get `data-k` and turn gold.

## 7. Timing hooks
`wordAt(/regex/, line)` returns the spoken start of a word; use it to time a beat to a word (`X.then`, the Persepolis cut, the 330 seal). Always provide a default so the first estimated render still works.

## 8. Post-render checks
Read the film every 0.5 s (`strips`), check no frame is empty under the caption plate, no tag covers a face or the seal, every digit on screen is spoken (`frames.numbers`), and the sound with `ffmpeg -af ebur128=peak=true`.
