---
name: vfrey-motion
description: "Use when designing or fixing the motion of a vfrey HTML scene: the shot list, camera moves (push, pull, dolly, whip, orbit, rack focus), pacing, kinetic type, or a diagram or mechanism that must run (an engine, a cycle, a flow, a split comparison), or when a draft looks static, sways, reads like slides, or the motion report grades it slop or mid. Not for physics (falling, bouncing, stacking: vfrey-physics), a real 3D world (vfrey-style-real-3d), or choosing a look (the style skills)."
allowed-tools: Bash Read Write
version: 1.0.0
license: Proprietary
metadata:
  product: vfrey
  category: technique
  companion: vfrey
---

# Motion in a vfrey scene

A short that sways is a slide. Every vfrey video moves, but **the subject moves and the camera mostly rests**: the diagram runs, the mechanism turns, a step lights, and the camera changes framing only on a beat. A camera that pushes and pulls on every word makes viewers dizzy (the A/B test). This skill is on for every video, but **the chosen style's Forbidden rules win over it.** Read them first. A style that forbids whips, shakes or world rotation (Isometric) gets push, pull and dolly only; no `rack` where blur is forbidden. The style's own element (Isometric's stage label) stays, marked `data-vfrey-style-element`; where the style wants nothing entering at frame 0, set `ASSEMBLE = false` in engine-2v4.

## The rule under everything

vfrey seeks the timeline to a time, out of order, in parallel workers. Every frame must be a pure function of t: no `Date.now`, no `requestAnimationFrame`, no `Math.random`, no CSS animations, no drawing in a GSAP `onUpdate`. Draw from `vfrey.onFrame((t) => ...)` or tweens on `vfrey.timeline()`; seed randomness: `vfMotion.rng(seed)`, `vfMotion.noise(seed, x)`.

## Workflow

1. **Beat sheet.** One belief per beat: what the viewer must believe after each line. A line with two ideas is two beats.
2. **Shot list.** Write `shots.json` in the scene folder: one entry per beat, `{ "line": 2, "cue": "intake", "shot": "cut", "subject": "#valve", "why": "..." }`. Grammar, pacing and easing are in shots.md. One framing per beat at most, 2.5 s or longer each.
3. **Energy curve.** Energy comes from the subject: something arrives in the first 0.3 s, the payoff keeps the subject running to the last frame; the camera adds at most one slow push on the hook and one slow pull at the end.
4. **Build.** Start from a starter (below) or `npx vfrey scene init`, inside the style the person chose. Cue every cut on a spoken word.
5. **Draft and grade.** Render a draft; `frames.motion` prints slop, mid or maxxed with the numbers. Quote them; never call a mid draft finished. A camera move never fixes a finding about change.
6. **Critique loop** (below), at most two rounds.

## Starters

```
npx vfrey motion list
npx vfrey motion start engine-2v4 scenes/<idea>
```

| Starter | What it shows |
|---|---|
| `compare-split` | A vs B on one shared clock; the first-named side reads first (right in Arabic and Hebrew) |
| `process-cycle` | A loop whose steps light on the words that name them |
| `kinetic-hook` | The title punched in word by word, then a station per line whose bar fills as it is spoken |
| `engine-2v4` | A 2-stroke and a 4-stroke engine that run, framed by cuts (`ASSEMBLE = false`: no assembling hook) |

Each reads its words from `vfrey.script`; replace the subject, keep the calm camera.

## The rig: `vfrey/motion.js`

Every HTML scene gets `vfrey/motion.js` beside `vfrey.js`. Load it after `vfrey.js`, then:

```js
const rig = vfMotion.rig({ world: "#world" });       // layers inside #world carry data-depth
rig.shot(0, { x: 0, y: 0, zoom: 1, dur: 0 })
   .push(0.05, { zoom: 1.1 })                        // hook: 10 % in 1.4 s, eased
   .cut(cue, { x: 0.3, zoom: 1.4 })                  // a new framing on its word: a cut, not a travel
   .cut(cue2, { x: -0.3, zoom: 1.4 })
   .pull(lastLine, { zoom: 0.95, dur: end - lastLine + 1 }) // payoff: one slow pull
   .fill(0, end)                                     // a creep wherever no cue moves the camera
   .mount();                                         // BEFORE keepInFrame
rig.keepInFrame(".label");
```

- x and y are in vmin from the frame centre. Zoom is exponential. Aim at a point of a 1080 x 1920 drawing with `vfMotion.space(1080, 1920).aim(x, y)` (`.px(x, y)` places a label): nothing is measured, so a draft frames like the full render.
- `fill(t0, t1)` fills every span no cue covers with one very slow creep (0.6 % of zoom a second, in the direction of the move before it, never back): rest to the eye. `{ rate: 0 }` locks the camera. Call it last, before `mount()`.
- `cut` (a new framing; a match cut keeps the subject's place), `dolly` (a truck, parallax by depth), `whip` (a sideways blur, 0.15 to 0.3 s), `orbit` (yaw and tilt; add `data-turn` to turn a layer), `rack(t, depth)` (focus pull, blur 8 px at most, none in drafts), `settle`, `shake` (a real impact only, 0.25 s at most), `hold(t, dur)` (a planned still: a title landing).
- Depth: `data-depth` 0.3 far, 1 the subject, 1.4 to 1.6 near; three planes at least.
- `mount()` registers the frame hook and `window.__vfCamera(t)` (the report reads it). Mount before `vfrey.keepInFrame`.
- Right to left: `vfMotion.rig({ dir: "auto" })` mirrors x, whips and orbits; `rig.side(v)` mirrors your offsets; `vfMotion.sides(dir)` names A's side.

### Kinetic type

`vfMotion.kinetic(el, text)` splits with `Intl.Segmenter` (words; characters for Chinese, Japanese, Thai). `vfMotion.typeIn(tl, spans, t, { style: "punch" | "rise" | "blur" })` lands them 2 to 12 frames apart.

### Moving diagrams

A diagram that sits there is a slide. Make it run:

- `crankAngle(t, { rpm })`, `crank(theta, { r, l })` for a piston; `stroke4(theta)` and `stroke2(theta)` give the stroke, valve or port lifts, spark and the cam at half speed. A mechanism never eases: its angle is linear in t.
- `cycle(t, starts)` lights the step being spoken; `flow(t, { seed, count, speed })` and `flowOn(t, path, o)` move seeded particles along a path.
- `split(t, { t0, rate })` is one clock for both sides of a comparison; `counter(t, o)` and `bindCounter(el, o)` count, only to numbers the script says.
- `build(tl, el, t, { label })` draws a figure: strokes, then fill, then its label.

## Calm camera

Measured defaults (the grade checks them). Fast zooms and in-out oscillation make viewers sick.

- A framing lasts **2.5 to 4 s or longer**, never under 1.5 s on average. Cue it on a beat, not a word.
- The camera is **locked or creeping** (under 2 % zoom a second) most of the time: moving under 55 % of spoken time, 30 % is better. **At most one camera move per beat**, only on a beat change.
- **No reversal**: after a push, no pull for 4 s (never within 2 s); one reversal per 10 s at most. A cut between two moves is not a reversal.
- **Zoom 15 % in a second at most**, eased in and out (`sine.inOut`; no `expo.out` on the camera): a 15 % push takes 1.4 s, 30 % takes 3 s or more. Zoom stays within 1.0 to 1.5; close detail is a cut to a closer framing. Pan 0.15 vmin a second at most.
- **Cut rather than push, pull or whip.** Whip and shake: a real subject change or impact, once or twice a film.

## Elements and grounds

- An arrival decelerates (`power4.out`, `expo.out`); a leave accelerates (`power3.in`). An element move is 0.25 to 0.45 s.
- Nothing grows from zero: enter from an offset, an unmask, a scale from 0.85 or from 1.3 down, or a draw-on. A fade alone is not an entry.
- Overshoot (`back.out`): one move in ten at most.
- Titles land still and hold (`rig.hold`) while the world behind moves.
- A built ground: a lit space with depth, never a flat swatch with a card on it. Real material only: numbers the script says, real names and assets.

What never ships (page chrome, deck layouts, colour-flood wipes, a frozen end card...) is in unslop.md. Read it before the first draft.

## The motion report: `frames.motion`

A warning in this release, never a failure. It reads the draft at 4 frames a second, caption band left out, plus the camera from `__vfCamera` (or, with no rig, from the pictures):

| Number | Target |
|---|---|
| Spoken time with a real picture change (not the camera's) | 85 % or more |
| Longest dead run, holds excepted | 1.5 s or less |
| Spoken time with the camera moving | 55 % or less (rig only) |
| Seconds per shot | 1.5 or more, none under 1 s (rig only) |
| Zoom reversals | none within 2 s, 1 per 10 s at most |
| Fastest zoom | 15 % in one second |
| End card frozen | 1.4 s or less |
| Fade-only entries | half or fewer |
| Grows from scale 0 | none |
| Flat one-colour ground | under half the samples |
| Page chrome (counters like 02 / 05, timecodes, "scene 3", a corner label) | none |

Grade: maxxed with no findings, mid with one or two, slop with three or more, any page chrome, two kinds of camera churn, or heavy pumping (2 reversals per 10 s). A sway, or the camera's own move, does not count as change.

With no rig the camera is read from the pictures, and only a move of the whole picture counts: the zoom or shift must explain most of the textured pixels and spread over most of the frame. Many small things moving on their own (confetti, sparks, rain, falling dice) are the subject, not the camera: over a still camera they add change, never camera motion, zoom reversals or shots.

## Critique loop

After the draft, at most two rounds:

1. Look at a contact sheet (`ffmpeg -i out.mp4 -vf "fps=1,scale=270:-1,tile=6x4" sheet.png`), 12 stills from `npx vfrey render --scene scenes/<idea> --engine vfrey-render --frame <seconds> out.png`, and one at 360 px wide.
2. Score each framing 1 to 10: does it prove its beat, does the subject move, does the small still read.
3. Fix the three worst and the findings; render again and quote the new grade. Tell the person what is still mid.

## Other languages

The rig and starters read the script's language (RTL mirrors); diagram labels are words the script says.
