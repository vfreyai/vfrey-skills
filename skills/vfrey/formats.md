# Shapes, frame rates, covers, long videos, voices

Read this for another shape, a frame rate, a cover, a video over a minute, or a voice failing on Linux or Windows. Main steps: `SKILL.md`; layout: `scenes/craft.md`.

## Shape and frame rate

Default: 9:16, 1080x1920, 30 fps.

| `--aspect` | Size | For |
| --- | --- | --- |
| `9:16` (default) | 1080x1920 | Shorts, Reels, TikTok |
| `4:5` | 1080x1350 | Instagram and Facebook feed |
| `1:1` | 1080x1080 | square posts |
| `16:9` | 1920x1080 | YouTube, the web |
| `2:3` | 1080x1620 | Pinterest |
| `3:4` | 1080x1440 | Instagram portrait |
| `4:3` | 1440x1080 | slides |
| `5:4` | 1350x1080 | landscape feed |
| `21:9` | 2520x1080 | cinematic wide |

- `--size 1440x1800` for any other size: even numbers, 360 to 4096 a side. `--aspect` and `--size` are one choice, never both. `--fps 24|30|60`.
- Order: the run's flags, the series (`npx vfrey desk series update --id S --aspect 16:9 --fps 24`; `default` clears it), `vfrey.json` (`{ "aspect": "16:9", "fps": 24 }` or `"size": "1440x1800"`; `npx vfrey init --aspect 16:9` writes them), then 9:16 at 30 fps.
- Pass the same flags to `scene init`, the `--frame` preview, `scene inspect`, `scene edit`, `render` and `tick`; a render takes the frame from the flags and `vfrey.json`, not from `timing.json`.
- Read the frame from `vfrey.frame` / `useFrame()`. Lay out with `100%`, `vmin` fractions and the safe areas, never 1080 or 1920. `frames.resolution` and `frames.fps` check the file.
- 60 fps renders slower. Subtitles (SRT and VTT) are in seconds and do not depend on the frame rate. In Remotion count in seconds (`useTime()`), not frames.

## Covers (thumbnails)

`npx vfrey tick ... --thumbnail` (or `"thumbnail": true`, or `{ "at": 2.5, "title": "Words" }`, `"title": false` for none) writes `<title>.thumbnail.png` (the video's shape) and `<title>.thumbnail-youtube.png` (1280x720) next to the MP4. The frame is the hook (halfway through the first line) unless `--thumbnail-at SECONDS`; the title is the video's unless `--thumbnail-title "Words"` (or `none`). `--json` has `thumbnail: { cover, youtube, at, title }`. `render --scene DIR --thumbnail` does the same for a preview.

## Long videos

Speech 6 to 180 s, 4 to 30 lines of up to 220 characters; size by the pace `npx vfrey voice sample` prints. A 172 s video was rendered on the default engine in 77 s with about 3 GB of memory, the same as a 20 s one, so length costs time (about 0.45 s per second of video) and not memory. Write more lines, not longer ones, with a picture change per section.

## System voices

With no natural voice installed (`voice.md`), or for languages none reads (Chinese): macOS `say`; native Windows (beta, no WSL) SAPI voices through PowerShell (`TTS_PROVIDER=sapi`; Piper wins when set up). Windows setup: `winget install OpenJS.NodeJS.LTS`, `winget install Gyan.FFmpeg`, a new terminal, `npx vfrey doctor --render`; no background service or scene network block there (run `npx vfrey worker --all-projects` in a terminal). Linux: Piper when `piper` and `PIPER_MODEL` (a voice `.onnx`) exist, else `espeak-ng`. `TTS_PROVIDER=say|sapi|espeak-ng|piper|elevenlabs|custom|none` picks one. None found: the run stops with install lines (`sudo apt install espeak-ng`, the Piper steps); relay them.
