# Scale Ladder: helpers

Everything here is seek-safe: a pure function of the frame time, no timers, no `Math.random` at draw time (seeded `rng` only).

## 1. The camera (sl-camera.js)
`const CAM = SL.camera(timing, { levels, lag: 0.5, creep: 0.025, firstHold: 2.7, early: 0.8, dscale: 1 })` returns `{ at(t), e, d, D, cutT, cutI, shots, levels, ppm(L) }`.
- `levels[i] = { id, L, ax, ay, dim?, cut? }`: `L` is log10 of the frame width in metres at the hold; `(ax, ay)` is where the YOU pin sits; `cut: true` marks the payoff hill.
- `at(t)` gives `{ L, ax, ay, u, k, trans, hold, repr }`; `u` is the level index as a float (the ladder row reads it); `ppm = 720 / 10^L` is design pixels per metre.
- `d[i]` is when the transfer to level i starts, `e[i]` when it ends, `D[i]` its length `(1.3 + 0.28 x decades) x dscale`. The transfer starts `early` s before the previous line ends (never before `firstHold` for the first one) and never closer than 0.6 s to the previous arrival.
- Run `node sched.js timing.json` (in the build folder; or paste the six lines of `sched.js`) to print the schedule against the real line times before rendering.

## 2. True sizes and labels (sl-base.js)
`C.R_EARTH`, `C.D_MOON`, `C.AU`, `C.LY`, `C.R_SUN`, `C.R_GALAXY`, `C.D_SUN_GC`, `C.R_UNIVERSE` are metres. `SL.lenLabel(m)` writes "384,000 km", "150 million km", "4.5 billion km", "4.2 light-years" (km below 1.4 AU, AU out to one light-year, then light-years). `SL.niceBar(ppm)` returns a 1, 2 or 5 times a power of ten between 100 and 300 px, with its label.

## 3. Draw order (index.html `drawWorld`)
space background and stars, power-of-ten rings (L above 3.6), cosmic web (L above 21.4), galaxy, nearby stars, solar, light pulse (L 11 to 12.6), Moon, Earth, terrain wash, town medallion, hill bubble. Each layer fades by its own pixel size, so the order never changes between levels. Overlays last: ruler, bar, dimension line and plate, pin, ladder row. Call `ctx.reset()` at the start of each frame.

## 4. Dimension kinds (CFG.levels[i].dim.kind)
`earth` (a line under the globe), `moon` (along the pin to Moon line, 62 % along), `sun` (Sun to pin, offset), `neptune` (Sun to Neptune plus its name), `proxima` (pin to Proxima plus its name), `galaxy`, `universe` (a line under the disc). `dim.word` is a regexp matched against the spoken words to raise the plate on that word; `dim.text` is what the plate says (write it with the same rounding as the voice).

## 5. Time-lapse rates
`YEAR = 60` s per year in the planet views (planets in a frame that keeps the Sun-Earth line still), `MOON_S = 13.7` s per lunar orbit (1 s = 2 days). Change both only together with the notes.

## 6. Adding a scale
Write a `drawX(ctx, cam)` that returns at once when its pixel size is out of range and fades by `smooth(px, a, b)`; add its level to `CFG.levels` and its emblem to `RUNGS` in the starter; add a `dim.kind` branch in `drawDim` if it needs a line. Keep any ring or arc under 760 px or skip it when it is wholly off screen.

## 7. Post-render check
After every render, make sure no frame is blank: the ladder row (y 1650 to 1790 at 1080x1920) has contrast on every real frame. `ffmpeg -i film.mp4 -vf "crop=1080:140:0:1650,signalstats,metadata=print" -f null -` and look for YMAX minus YMIN under 10.

## 8. Memory emblem and labels
`drawMemory` uses `OBJ_M` (the diameter in metres of each scale's object) and `cam.u`: the previous level's object, once under about 9 px, becomes its rung emblem (radius 33 px) on the pin. `putName(el, {t, x, y})` places a name beside a marker at one of eight offsets that avoids the pin, the dimension plate, the bar and the earlier names; use it for any new label.

## 9. Ground between scales
`drawWash` draws crisp cells (900 m fields, 9 km blocks, rotated 0.42 rad) with a darker hairline edge, rivers from a noise ridge and hillshade; a cell fades out under 4 px so nothing aliases. The cosmic web shows an octave only while its tile is large (a tile under about 400 px repeats visibly), except at the final hold (L above 26.6) where the small octaves are allowed.
