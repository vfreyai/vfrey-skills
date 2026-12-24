# Voice and script length

Read this when the person gives a length, asks about the voice, or a run used the system voice. Back to `SKILL.md`.

## Sizing a script to a length

If they gave a length ("20 to 30 seconds"), pass `--duration 20-30` in step 5; else aim at the kit's Length line (no flag; outside it is only a warning). Size the script by the pace in the `series kit` Settings block (Voice and Pace lines; the voice named there, such as "Samantha, the system voice on this Mac", is the one that will speak: time a draft with that voice: for the system voice `say -v Samantha`, never whichever voice `say -v '?'` lists first; for a natural voice write the lines to a text file, one line per beat, and run `npx vfrey voice sample <voice> --file lines.txt --language <code>`, which times them the way the tick does and prints the pace and the film length). The Pace line says its source: "measured on N films" (median plain words a second of the last 5 finished films of this voice and language: size by it), "measured on <voice>" (after a `voice sample`), or an estimate, and then the line says "not measured yet". Do not size a script by that estimate: the pace depends on the voice, the language, `lineGap` and full stops (Kokoro pauses about a second between lines with no lineGap), and it is stored per voice and language. Sample your first draft (`npx vfrey voice sample <voice> --script <draft.json>`) before you size the rest: words = seconds wanted times the measured pace, aiming at the middle of the range. The film is the voice plus 0.3 s. A voice outside the range stops before the render (exit 1) and the Fix names how many words to cut or add.

## Pauses between lines

The free voices (Kokoro, Supertonic) speak each line on its own and join them. By default Kokoro leaves about a second of silence at every line break (a 0.4 s pad plus the model's own silence at the edge of each line), so do not merge lines to avoid it: set `lineGap`.

- Script: `"lineGap": 0.3`, seconds between lines, 0 to 3; the model's edge silence is then cut (plus about 0.1 s of breath). 0.25 to 0.4 is brisk, 0.6 to 1 slow.
- Series: `npx vfrey desk series update --id S --line-gap 0.3` (`--line-gap default` clears it); the script wins.
- Timing, `.srt` and `.vtt` follow the real gap. ElevenLabs and the system voices read the script in one call and ignore `lineGap`; pause with a comma, colon or dash.

Model: `desk series update --voice-model ID|default`, or `voice.model` in vfrey.json.

## Voice speed

0.8 to 1.3 (1 is the voice's own pace): `npx vfrey desk series update --id S --voice-speed 1.1` (or the Kit tab; `--voice-speed default` clears it), `"voiceSpeed": 1.1` in `vfrey.json`, `npx vfrey tick ... --voice-speed 1.2` for one video; the flag beats the series, the series beats `vfrey.json`. Pace line, estimates, pace check, captions and `voice sample` (prints `Voice speed:`) all follow it. Kokoro's 1.2 reads about 1.12 times as fast; the estimates allow for it. Use it when the person asks for a faster or slower read; do not use it to squeeze a long script into a length: cut words instead.

## Project voice and generation defaults

`vfrey.json` may hold `"voice": {"provider": "kokoro", "id": "af_heart"}` (provider: elevenlabs, kokoro, supertonic, custom, local, none; `id` optional, not with none) and `"generation": {"tier": "standard", "maxCost": 2, "maxSeconds": 20}` (defaults of `npx vfrey media generate`; `maxSeconds` can only lower the 30 s cap). `price_unknown` (Higgsfield gave no price): never drop the limit yourself. Order: flag, series' voice (voice only), `vfrey.json`, machine (`TTS_PROVIDER`, the draft tier). A default tier above draft still stops at the price until `--accept-cost`. Keys never go there: `npx vfrey keys set fal`, `ELEVENLABS_API_KEY`, `TTS_API_KEY`. Dashboard Settings (General) edits them; `--dry-run` names each source.

## Which voice speaks

Voice is on by default. The natural voice (Kokoro, English) runs on the computer with no key once `npx vfrey voice install` has run (about 92 MB download, about 237 MB on disk, once, offline after); until then the system voice speaks (macOS `say`, Windows SAPI, Linux `espeak-ng` or Piper), which sounds robotic. **Other languages** (31 languages, English included; not Chinese): `npx vfrey voice install --language vi` (Supertonic 3, about 401 MB download, about 443 MB on disk, once, offline after, model licence OpenRAIL-M: commercial use allowed with use restrictions); installed, it reads every script in its languages (English stays Kokoro). **When a run summary says `Tip: this is a computer voice. For a natural one: npx vfrey voice install (about 92 MB, once).`, tell the person and offer to run it** (the Tip always names the English install: for a script in another language offer `npx vfrey voice install --language <code>` instead; it downloads a public model into `<VFREY_HOME or ~/.vfrey>/models/` and never runs on its own; `--verbose` prints the same advice as `It is a computer voice. For a more natural one, run: ...`). Offer the free local voice first, and ElevenLabs (their own key) only after that. `npx vfrey voice list` shows the voices, `npx vfrey voice sample <voice>` writes a short mp3, and `npx vfrey desk series update --id <series> --voice kokoro:af_heart` (or `supertonic:F1`, `elevenlabs:<voice id>`) sets a series' voice. ElevenLabs (`TTS_PROVIDER=elevenlabs` with `ELEVENLABS_API_KEY`, or the key on the desk Connections page) is the person's own paid key (or vfrey credits, once staff switch them on): **never pick or suggest sending script text to a paid voice unless that key is already set**, and never ask for the key in chat. `TTS_PROVIDER=none` is silent; a machine with no voice stops with a `Fix:` line.

`doctor` shows `word_times` (on or off); `VFREY_WORD_MARKS=off` turns it off.
