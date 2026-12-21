# Cave Wall helpers

## cfg.js, the one file you edit
- `panels`: world origin of each painted panel (`horses lions bison marks mammoth`), art centres: horses (920, 1330), lions (1830, 1450), bison (3250, 1290), marks (4000, 1400), mammoth (5075, 1330).
- `torch`: `{ x: 92, y: 1090, h: 215, lz: 260 }` the flame base on screen, flame height, light height off the wall.
- `cues`: `{ fall: lineIndex|null, lamp: lineIndex|null, sweep: lineIndex|null, tags: [[line, "text"], ...] }`. `null` turns the rockfall, the headlamp or the torch sweep off.
- `path`: `[line, seconds after the line starts, camX, camY, zoom]`. Camera y for an art centre at screen y 780: `artY + 180 / zoom`.

## Checks
- Speed: print `Math.hypot(dx, dy) * zoom / dt` between stations; keep it under 190.
- Zoom: `abs(dz / z) / dt` at most 0.16 per second.
- Numbers: every digit on screen must be spoken (`frames.numbers` check).
- Dark: no frame darker than mean luma 4 for more than about 1 s.

## Seek-safe
Everything is derived from `t`. `vfrey.onFrame(t)` must be registered, with the dummy tween that gives the timeline its length.
