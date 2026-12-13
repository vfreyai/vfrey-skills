# Shots, pacing, easing and depth

## Shot grammar

Cuts first: a cut has no travel, so it cannot pump. Moves are for beat changes, one per beat.

| Shot | Rig call | Use it for | Length |
|---|---|---|---|
| Cut / match cut | `cut(t, { x, y, zoom })` | A new framing on a spoken word; same place on screen, new world | one frame |
| Hook push | `push(t, { zoom: 1.1 })` | The first line: a slow 10 % push while the title lands | 1.4 s, sine.inOut |
| Push | `push(t, { zoom: 1.3, dur: 3 })` | One slow push into a detail that proves the beat (15 % a second at most) | 1.4 s (15 %) to 3 s (30 %) |
| Pull-out | `pull(t, { zoom: 0.95 })` | The payoff, once. Not within 4 s of a push | 2.4 s to the end |
| Dolly / truck | `dolly(t, { x, y })` | Travel between two things on one plane, parallax by depth | 2.4 s, sine.inOut |
| Whip | `whip(t, { x })` | A real change of subject, once or twice a film (a cut is calmer) | 0.15 to 0.3 s |
| Orbit | `orbit(t, { yaw: 8 })` | Show a thing has depth; a few degrees | 3 to 4 s |
| Rack focus | `rack(t, 1.5)` | Move the eye from background to foreground without a cut | 0.8 s |
| Settle | `settle(t, { seed })` | After a hard landing: the camera comes to rest | 0.8 s |
| Shake | `shake(t, { seed })` | A real impact the voice names, once or twice a film | 0.25 s at most |
| Hold | `hold(t, dur)` | A title landing, a number the viewer must read | 0.8 to 1.4 s |

## Pacing

- Hook: something arrives in the first 0.3 s; the camera adds one slow push at most.
- Body: a framing lasts 2.5 to 4 s or longer, cued on the word it proves. A beat sooner than 2.5 s after the last cut keeps the framing; the subject carries it (a step lights, a part moves).
- Between cuts the camera rests or creeps (`fill`, under 2 % a second). The camera moves under 55 % of spoken time; 30 % is better.
- Keep one direction: after a push, no pull for 4 s, never within 2 s. A film has at most one reversal per 10 s. A cut resets this.
- Nothing sits still past 1.5 s: the subject moves (a crank turns, a flow runs, a bar fills), not the camera.
- Payoff: one slow pull to the whole picture; the subject runs to the final frame. No frozen end card over 1.4 s.
- Count it: duration divided by shots is 2.5 s or more (1.5 at the very least).

## Easing

| Move | Ease |
|---|---|
| Something arrives | `power4.out` or `expo.out` (fast, then slow) |
| Something leaves | `power3.in` (slow, then fast, gone) |
| Camera push, pull or dolly | `sine.inOut` (never `expo.out`: the first frames outrun 15 % a second) |
| Whip | `power3.inOut` |
| A mechanism, a flow, a clock | linear (never eased) |
| Overshoot | `back.out(1.4)`, on fewer than one move in ten |

## Depth

Three planes at least, each a layer with `data-depth` in the rig's world:

| Plane | data-depth | Holds |
|---|---|---|
| Far | 0.2 to 0.4 | The ground: light pool, horizon, haze, grid |
| Subject | 1 | The diagram, the characters, the labels |
| Near | 1.3 to 1.6 | Dark foreground shapes that slide past and frame |

The camera scales each plane by zoom to the power of its depth and moves it by its depth, so a dolly gives parallax for free. Keep text on the subject plane (depth 1) or outside the world, in frame with `rig.keepInFrame`. Rack-focus blur is at most 8 px, off in drafts.

## Arrivals

Enter from an offset (`x`, `y`, `xPercent`), unmask with `clipPath: "inset(...)"`, draw a stroke on, or scale from 0.85 (or from 1.3 down). Never from scale 0, and never a fade alone. A bar may grow from `scaleY: 0` because its height is the data.

## A shots.json line

```json
{ "line": 3, "cue": "power", "shot": "cut", "subject": "#spark", "zoom": 1.5, "why": "the spark is the power stroke" }
```

Write the list before the scene.
