# Made by your agent (`--engine agent`)

Read this when the series engine is **Made by your agent** (`series kit` shows it), or the person asks you to make the whole video yourself (your own video model, ffmpeg, Python such as Manim or moviepy, a canvas recording, a desktop app). vfrey draws nothing: it writes the voice and timing into a brief folder, waits for your MP4, then adds captions, checks and finishes the run.

## The steps

1. **Script** `scripts/<idea>.json` as usual (series kit first; a part adds `part`, `recap` and `next`).
2. **Start the run.** `npx vfrey tick --now --script scripts/<idea>.json` (add `--engine agent` only without such a series). It stops with `Waiting for your agent's video` and prints `Make the video, then: npx vfrey attach <run> <file.mp4>`.
3. **Read `scenes/<idea>/agent/brief.md`**: exact size, frame rate, length, the caption band to keep clear, the timed script, series style and characters; `frame.json`, `timing.json` and `voice.wav` beside it. Shape, frame rate, voice and caption position come from the series.
4. **Make the MP4**, silent, at exactly the size and frame rate in `frame.json`, within half a second of the length, the caption band empty (other text only if the series style allows it). Save it as `scenes/<idea>/agent/video.mp4`.
5. **Attach it.** `npx vfrey attach <run> scenes/<idea>/agent/video.mp4 --tool "<what you used>"`. Add `--fit pad|trim|speed` when the length is off by more than half a second (pad holds the last frame, trim cuts the end, speed changes the pace), and `--keep-audio` only when your file's sound is the same voice as `voice.wav`. A refusal names a `Fix:`: change and attach again. A run takes one video; a second attach is refused. A file that is not `video.mp4` is copied beside it as `attached-source.mp4`; your files are never overwritten. Covers are written only when the run was asked for them (`tick --thumbnail`, or a `thumbnail` field in the script), the same as for every engine; attach prints a `Covers:` line either way.
6. **Tell them** the summary (checks, final MP4, your tool). Posting follows the `vfrey-post` skill, only with the person's yes.

## If you cannot make video

Say so plainly. Do not attach a slideshow of stills as if it were video, and do not fake it. Offer `npx vfrey desk series update --id <series> --engine vfrey-render` for the series, or `npx vfrey desk job switch --id <run>` (the desk's "Switch this run to ...") to make the waiting run with the machine default engine. A run waiting over 7 days expires (nothing posted); run the script again.
