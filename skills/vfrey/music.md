# Music bed

vfrey mixes a track under the voice with ffmpeg, on every engine. You choose the track; vfrey has no catalogue and makes no music.

## Which music is allowed

- Only the person's **own** music, **licensed** music, or music **you generated** with a tool they use; record which in `source`.
- Never download a track from YouTube or TikTok, and never rip one from a video or a streaming service.
- A licence does not stop a Content ID claim: platforms can still claim or mute the video. Tell the person when you use licensed music, and keep the licence or receipt with the track.
- A track with no `source` blocks the run (`music.source`).

## Ask for it

In the script:

```json
"music": { "file": "music/bed.mp3", "source": "licensed:Pixabay licence", "volume": -18, "duck": true, "start": 0 }
```

- `file`: relative to the script's folder, then the project; keep tracks in `music/`. `source`: `own`, `licensed:<where>` (library and licence) or `generated:<tool>`. `volume`: dB under the voice (default -18); `duck` (default true); `start`: second it begins (default 0).
- Command line: `npx vfrey tick --now --script scripts/<idea>.json --music music/bed.mp3 --music-source own`.
- Default for every video: `npx vfrey desk series update --id ID --music music/bed.mp3 --music-source own` (`--music none` clears it), or `music` in `brand.json`. Order: `--music` on the run, the script's `music`, the series default, `brand.json`, none. A script cannot switch a default off; use a series without one.

## The music folder

The project's `music/` (or `music/<series>/`, used alone when it has tracks). **Only music the person owns or holds a licence for goes there; vfrey never downloads music and `music add` takes no links.** Never put a track you fetched from the web into the folder.

- `npx vfrey music list` (source, moods, last used); `npx vfrey music add <file> --source own` (or `--source licensed:<where>`, `--mood calm,upbeat`); dropped-in files count as `own`; `npx vfrey music remove <name>`. Moods: `Morning walk [calm].mp3` or `tracks.json`.
- A video with no music named gets a folder track: the mood asked for (`tick --music-mood calm`, or a plan row's `music_mood`), at least as long as the video when one is, else the one used longest ago.
- A music the video names always wins: `--music`, then the script's `"music"` (a style's generated bed included). The folder is used only when none is named, so **check `npx vfrey music list` before you make a bed**: with tracks you want, set one as the script's `music` instead; with none, make the bed the style skill describes. A track in `music/<series>/` belongs to that series; other series never pick it. **A bed with accents is two passes:** render once without music so `scenes/<idea>/vfrey/timing.json` has the real times, run the style's `make-bed.py --timing ... --cues ... --out music/<idea>-bed.wav` (its Sound section has the command), set it as the script's `music`, render again with `--rerender`. No accents: one pass, `make-bed.py --duration SECONDS --out ...`. It needs `python3`; without it leave music out and say so.

## What vfrey does, and checks

The track loops or trims, fades in 0.5 s and out 1.5 s, is ducked by sidechain compression, and the mix is normalised to -14 LUFS with the true peak at or below -1 dBTP (picture copied, not re-encoded).

- `music.source` (before the render): a valid source and an existing file; the run keeps file, source and sha256.
- `audio.loudness` (every video): -14 LUFS within 1 LU; a miss: tick again with `--rerender`.
- `audio.voice`: a silent voice track fails (hear it with `npx vfrey voice sample`, pick a voice for the script's language); with `TTS_PROVIDER=none` it warns.
- `audio.voice-clear` (warning): voice under 10 dB above the music; lower `volume`, keep `duck`.

Relay each Fix line; the numbers are on the run page and in `npx vfrey tick --json`.
