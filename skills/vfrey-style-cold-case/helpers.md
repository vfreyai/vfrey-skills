# Cold Case: helpers

## 1. The CFG line
`events` name -> `[line, "wordRegex", offsetSec]` (a spoken word time plus an offset, or `null` for never). `keys` word regexes highlighted in amber. `clues[i]`: `at` (event name), `until` (`["shot","hold",-0.05]` or `["ev","pap",-0.08]`, when the ring goes), `scene` (`hold`, `davits`, `cabin`; none = ship), `a` `[x, y, r]` in ship space or scene space, `lp` `[x, y]` card position, `label` `["HULL - ","SEAWORTHY"]`, `seed`. `year`, `coord`, `close`, `stamp`, `plan` (scene kind per shot), plus the log strings `head`, `logt`, `place`, `dist` (use `|` for a line break).

## 2. Typed text
`typedN(t, t0, cps)` returns `max(0, floor((t - t0) * cps))`. Cursor block shows while the count is less than the length. Group `display` toggles for anything that appears and goes.

## 3. Pen ring (`circlePath`)
A 44-segment loop of 1.09 turns (a small overshoot) with a seeded wobble of the radius, drawn with `stroke-dasharray` progress over 0.45 s. The leader line is a straight stroke from the tag corner to the ring edge, drawn over 0.25 s.

## 4. Cards (`card`, `place`)
`card(x, y, w, h, rot, tape)` returns `{g, inner}`. `place(card, t, t0, t1)` sets display, slides in from 46 px above over 0.42 s, fades out over the last 0.2 s and returns whether it is visible. Cards in B, C and G are 640 px wide at x 40; in scenes the stage is 720x1280 and the caption band sits at about y 900 to 1000.

## 5. Camera
Ship shots A and H use `vfMotion.rig` with `FRAME.A` and `FRAME.H`. Each staged scene is a `makeScene(kind, mv, rain)` group in `<svg id="scn">`; `S.layer(k)` makes a parallax layer, the move is `translate(360+x*k,640+y*k) scale(1+(s-1)*k) translate(-360,-640)` with ease 0.4u + 0.6 sine(u). `buildClue(parent, o, getC)` draws the ring, arrow and paper-clipped card.

## 6. Rope bake (`rope.js`)
`RopeBake.bake({ ropes:[{ax,ay,n,seg,seed,fixed}], anchorAt(t,i), duration })` runs verlet at a fixed 1/60 s from t = 0 with lateral sway, and `RopeBake.pose(bake, i, t, into)` looks the rope up by time. Anchors are in ship space.

## 7. Sound cue types
key, pen, tick, whoosh, paper, pin, tap, thunder, stamp, bloom, creak. Add one per new picture event in `make-cues.js`; add the synth in `make-bed.py` if the type is new.
