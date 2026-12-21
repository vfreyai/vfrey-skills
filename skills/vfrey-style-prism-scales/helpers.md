# Prism Scales: setup and helpers

## 1. Install
No packages: plain WebGL2 in the vfrey render browser. A 34 s film at 1080 x 1920 took about 2 minutes on an Apple M-series mini with a software GL (SwiftShader). Never the cloud render.

## 2. Copy
```
mkdir -p scenes/<idea>
cp starter.html scenes/<idea>/index.html
cp scene.js cfg.js scenes/<idea>/
```
(the `vfrey/` helper folder is added by the engine on first render)

## 3. Config (`cfg.js`)
`plan`: `[{ shot, t }]`, `t` is 0 or `{ line, word?, off? }` (line start, or a spoken word matched by regex, plus an offset in seconds). `paint`: `{ line, word }` for the ink wipe, or null. `chips`: `{ a, b, n1, lab, n2, sub, dots: [total, filled, columns] }`, shown from a to b. Numbers on screen must be spoken.

## 4. Gotchas (all hit while making the showcase film)
- A counter-like number (digits that change) in one element trips the `frames.numbers` check; put each number in its own `<b>` and keep words between them.
- Do not name a variable twice across the shot plan (a `T1` clash broke the whole scene silently).
- Light direction must be mirror-aligned to the camera (`Lrel`) or glints never reach the lens and the wing looks matte.
- Structural colour at a grazing angle goes violet; keep tilt under about 0.6 rad for blues.
- Never let the wide wing overlap the caption band; push `P` up or widen `W`.
- A drop that is a flat bright disc reads as a neon blob; it needs a dark rim and a small highlight.
- Disk gate: the CLI pauses renders under 5 GB free and leaves `queue-paused.json` in the desk; delete it after freeing space.

## 5. Preview and checks
`npx vfrey render --scene scenes/<idea> --engine vfrey-render --script scripts/<idea>.json --frame 4 out.png`; the final with `tick --rerender`; strips every 0.5 s at full size (`ffmpeg -vf fps=2,tile`); `ffmpeg -af ebur128=peak=true`; `showspectrumpic`.
