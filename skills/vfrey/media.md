# Pictures & clips (`--engine pictures`)

Read this only when the person gives you their own photos or footage, or asks for a photo story, a slideshow or a "video from my pictures" (or asks you to make the pictures for one). Offer Pictures & clips (engine `pictures`; not "Made by your agent", engine `agent`) when your agent has its own image or video tool or the person asks for pictures or clips; otherwise use the series' engine or the default. Main steps: `SKILL.md`.

You make the pictures; vfrey adds motion, timing to the voice, captions, covers, subtitles and checks. The id `vfrey-media` is the same engine. It is free, runs on this machine with ffmpeg alone (no Chrome), and costs no credits.

## The steps

1. **Script** as usual. Each spoken line is one beat (over eight lines share beats, so keep to eight when placing shots by beat).
2. **Shot list: 12 to 20 shots for 45 s**, a new picture every 2 to 3 s (two or three per beat, `"beat": N`). One sentence of what the viewer sees per shot; open on the most striking picture. Do not reuse one picture for most of the video (`media.variety` warns), and keep the average shot under 3.5 s (`media.pacing` warns). **Few pictures:** set `"cutEvery": 2` (each beat is re-cut into new crops), or write 5 or more short lines and reuse photos across beats with different `motion` and `focus` (no photo in over half the shots). Do not stretch 3 photos over 15 s with `still`.
3. **One look, varied shots.** One style line (medium, palette, light, lens) at the end of every stand-alone image prompt (a set video style is the look of scenes instead). Describe a recurring character word for word each time and pass the first good picture as reference. **Keep character and style line constant; vary location, props, time of day and camera between videos**, and give each shot its own distance: wide, medium, close-up, detail (wide, medium, close-up, detail, medium works). Add a text card or object close-up now and then. If your tool makes clips from a picture (3 to 5 s), use clips for shots that need real movement. Clips cost more; use them for the hook and the turning point.
4. **Generate the pictures** with your agent's own image tool, or use the person's files, at the video's shape (9:16 for 1080x1920, 4:5 for 1080x1350) or larger, saved in the project (`media/01.png`).
5. **Write the media plan.** One picture-based script: `scripts/media.json` is found by itself. More than one: `scripts/<idea>.media.json` and `--media scripts/<idea>.media.json` (a shared `media.json` is read by every script).
6. **Make it.** `npx vfrey tick --now --about "<subject>" --script scripts/<idea>.json --engine pictures [--aspect 4:5] [--thumbnail]` (`--override engine` / `--override aspect` are needed only when the series itself names a different engine or shape in the desk and the person asked for a one-off; when `series kit` marks the engine or shape `[default]` the series leaves it open, and `--engine pictures` or `--aspect 4:5` is accepted as it is; a series set to Pictures & clips needs no `--engine`). Add `--media FILE` for a plan not named `media.json` next to the script. **Preview** (`render --frame` needs `--scene`): `npx vfrey render --engine pictures --script scripts/<idea>.json --media <plan> --output check.mp4` (silent unless an earlier run made the voice), then `ffmpeg -ss 2.5 -i check.mp4 -frames:v 1 frame.png`.
7. **Look at it**; fix every `✗`/`Fix:` line and warning.

## `media.json`

```json
{
  "cutEvery": 2,
  "shots": [
    { "beat": 1, "file": "media/01.png", "source": "generated:grok-imagine", "motion": "push-in", "focus": { "x": 0.5, "y": 0.4 }, "text": "Honey never spoils" },
    { "beat": 1, "file": "media/02.png", "source": "generated:grok-imagine", "motion": "punch-in", "focus": { "x": 0.3, "y": 0.5 }, "transition": "whip" },
    { "beat": 2, "file": "media/03.mp4", "source": "own", "keepAudio": false, "start": 1.5, "fit": "contain", "duration": 2 },
    { "beat": 2, "file": "media/04.png", "source": "generated:grok-imagine", "motion": "pan-right", "transition": "fade" }
  ]
}
```

- `shots`, in order. Without `beat`: exactly one per beat (otherwise a `✗` lists the beats). With `"beat": N` (from 1) on **every** shot: several per beat, at least one each; the beat's time is split between them.
- `duration`: a weight, not seconds (`3` beside `1` gets three times the time).
- `cutEvery` (seconds): a beat with fewer shots than its length divided by `cutEvery` re-uses them as new crops (punch-in near `focus`, push, pull-out); clips continue where they left off.
- `file` (required): PNG, JPG, WebP, or MP4, MOV, WebM. Relative paths are read from the **project root**, then the folder of `media.json`. It must be inside the project; a path outside it, a link out of it or a web address is refused. vfrey never downloads media.
- `source` (required): `generated:<tool>`, `own` or `licensed:<where>`, recorded with the run. Use only your own, generated or licensed media; never scrape.
- `motion` (stills): `push-in`, `pull-out`, `pan-left`, `pan-right`, `pan-up`, `pan-down`, `still`, `punch-in` (a quick 0.3 s zoom to `focus`, then a slow creep). Default alternates push-in and pull-out; clips ignore it.
- `focus` `{ "x", "y" }` (0 to 1): kept in frame when cropped, the move leans toward it. Put it on the subject.
- `transition` into the next shot, centred on the beat change: `cut` (default), `fade` (0.4 s), `dip` (0.6 s through black), `whip` (0.25 s sideways blur).
- `text`: a string or `{ "text", "position": "top|middle|bottom" }`, a title or label up to 120 characters, in the safe area; dropped on beats under 0.8 s.
- `fit`: `cover` (default) or `contain` (whole picture over a blurred copy; wide pictures in a tall frame).
- `keepAudio` (clips, default off). `start`: seconds into the clip. A short clip is slowed (at most 10 %), then holds its last frame with a warning.
- `character`: a series kit character (`"mia"`); generate from the Image prompt line of the kit's STYLE.md with the character's sheet as reference and say so in `source` (`"generated:grok-imagine (STYLE.md, sheet mia)"`), or the run warns `media.character`.
- `cover`: `true` on the shot the covers use (default: the shot at the hook).

## Motion, size, checks

- Wide scene or reveal: `push-in` (set `focus`); detail then context: `pull-out`; tall subject: `pan-up`/`pan-down`; wide row: `pan-left`/`pan-right`; busy picture or text graphic: `still`. Alternate directions. `cut` for energy, `fade` for time passing, `dip` for a new topic. Do not put a transition on every shot.
- A picture smaller than the frame is scaled up with a warning; under half the frame size the run stops. Frames: 1080x1920, 1080x1350, 1080x1080, 1920x1080, plus other shapes and `--size`.
- In 9:16 keep faces and the point out of the top 200 px and bottom 220 px; in 4:5 and 1:1, the top 7 % and bottom 10 %. Captions follow `captions.md`.
- Added checks: `media.pacing` (average shot over 3.5 s or any over 6 s), `media.variety` (one picture in over half the shots), `media.source`.

Not in Pictures & clips yet: music, generating the pictures inside vfrey, and the cloud render (`engine: pictures` in a cloud job is refused with a `Fix:` line; render it locally).
