# Late Hours: setup and helpers

## 1. Install
Nothing to install. The scene is one HTML file with inline SVG; no three.js, no bundler.

## 2. Copy
```
npx vfrey scene init scenes/<idea> --script scripts/<idea>.json
cp starter.html scenes/<idea>/index.html
```
`scene init` needs a script of 4 to 30 lines. It creates the `vfrey/` support folder (timing is written on the first render).

## 3. Content you change
The `CFG` block at the top of the script: `story` (clock minutes after midnight per line), `labels` (the pill text per line, each said by the voice in that line), `hoursOn`, `hoursOff`, `source` (the thought bubble), `episode`, `alarm`, `work`, `shout`. The script shape: line 1 hook with a time, 2 to 4 time jumps, 5 a sourced fact, 6 the payoff number, 7 morning, 8 alarm, 9 moral. The thought bubble words and the splat are fired by words found in `vfrey.timing` (the first "7" and "CDC" in line 5, the first "0" in line 6).

## 4. Sound
```
python3 make-bed.py --timing scenes/<idea>/vfrey/timing.json --out music/<idea>-bed.wav
```
Run it after the first render (it reads the real timing), set `music.file` in the script, then tick again with `--rerender`.

## 5. Gotchas
- SVG `font-family="Baloo 2"` falls back to serif; write `font-family="&quot;Baloo 2&quot;, sans-serif"`.
- Extend foreground rects below the visible floor, or the root background shows as a band at the bottom.
- Keep the pill clear of the hero's head in close shots; move the camera, not the pill.
- Draft ticks wrap captions at 480p; judge captions on the full-size render.
- Merge adjacent beats into one shot: more than 10 shots in 32 s grades slop.
