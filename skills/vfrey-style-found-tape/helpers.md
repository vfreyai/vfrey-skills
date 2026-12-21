# Found Tape: helpers

## Files
- `starter.html`: the scene. Edit only the `CFG` block at the top.
- `ft-font.js`: VT323 as an embedded font (SIL OFL 1.1, `OFL.txt`; `assets.json` lists it). `VT323.ttf` is the source.
- `ft-base.js` helpers (clamp, lerp, smooth, rng, hash) and palette `FT.PAL`.
- `ft-art.js` (`FTA`): all drawing (sky, farmland, house, lamp, figure, hall, lantern, window).
- `ft-vhs.js` (`FTV`): `setup(K, W, H)`, `compose(cx, S, t, o)` (ghosts, bands, tears, flash), `finish(cx, t, o)` (grain, scanlines, vignette).
- `ft-scenes.js` (`FTS`): the eight shot types in `FTS.TYPES` (field, porch, hall, bulb, attic, bulletin, doorway, knock), each `draw(ctx, p, t, X, O)` returning `{zoom, step, since}`.
- `make-cues.js`, `make-bed.py`: sound.

## CFG
`type` picks a shot; `clock` is `eve` or `late`; `rec: true` shows REC; `cue` ties a beat to a spoken word (`count`, `out`, `lit`, regex source matched against that line's words); `lamp: 0|1` overrides the lamp. `tally`, `note`, `bulletin`, `clocks`, `tape`, `date`, `sfx` are the visible texts. Shot i is script line i.

## Sound
```
npx vfrey tick --now --script scripts/x.json --scene scenes/x --duration 1   # makes vfrey/timing.json
node make-cues.js scenes/x/vfrey/timing.json field,porch,hall,bulb,attic,bulletin,doorway,knock > scenes/x/cues.json
python3 make-bed.py --timing scenes/x/vfrey/timing.json --cues scenes/x/cues.json --out music/x-bed.wav
```
Use the same type list in `make-cues.js` as in `CFG.shots`. Then render; the bed is `music.file` in the script, `volume -15`, `duck false`.

## Gotchas
- Every digit drawn must be spoken (`frames.numbers` reads canvas text): the clock is h:mm only, the year must be in the script.
- Flicker faster than 3 flashes a second fails `frames.flashing`.
- Keep a "Listen. . . ." last line if you want a silent tail; the dots are hidden in the captions.
- List new fonts in `assets.json` with their licence.
