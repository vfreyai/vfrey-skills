# Captions, subtitles, languages, assets, requests

Read this for captions, subtitles, a language other than English, the person's own logo or images, or a file in `.vfrey/requests/`. Main steps: `SKILL.md`.

## Caption controls (script `captions`)

```json
{ "captions": "off" }
{ "captions": "on" }
{ "captions": { "position": "top", "style": "pop" } }
```

- `"on"` is the default (leave the field out); `"off"` draws no captions. An object takes `mode` (`on` or `off`) and the look fields below; a bad value gets a `✗` and a `Fix:` line.
- It is written into `vfrey/timing.json` as `captions: { mode, position?, style? }`. `vfrey.captions(...)` (HTML) and `<Captions/>` (Remotion) honour it for you: off draws nothing, position moves the block (the top safe edge, middle, or the bottom safe edge of the frame: 200 px from the top, or the block centred at 70 % of the height (452 px above the bottom, clear of TikTok's bottom 20 % and right 13 %) in 9:16, 7 % and 9 % of the height in 4:5 and 1:1, 8 % and 10 % in 16:9; never closer than 130 px to the bottom; a block the scene placed itself that is already in the right third of the frame stays where it is), style replaces the scene's own. Drawing captions yourself: read `vfrey.timing.captions` (or `useTiming().captions`) and do the same.
- Colour: without `color`, captions take the scene's text colour (usually `var(--vf-brand-ink)`). Never leave them black on a dark scene. `frames.caption-contrast` fails under 3:1 and its Fix names the colour: `vfrey.captions("#captions", { color: "#FFFFFF", stroke: "#000000" })`.
- Scene code `highlight` is a hex colour for the spoken word (its box with `style: "box"`, the default; the word with `color` and `pop`; the bar with `underline`); `highlightText` is the word's colour on its box: `vfrey.captions("#captions", { style: "box", color: "#14171f", highlight: "#ffd23f", highlightText: "#14171f" })`. Left out, or under 3:1 on its box, it is white or near-black.
- **Two sets of names for one look.** The caption look has two spellings; use the right one for where you write it, and never mix them in one place.

| Where you write it | Preset | The spoken word's look | The words' colour | The spoken word's colour | Font |
| --- | --- | --- | --- | --- | --- |
| Scene code `vfrey.captions(el, opts)` and `brand.json` `captions` | `style`: `box`, `color`, `underline`, `pop`, `plain` | the `style` itself | `color` (hex) | `highlight` (hex) and `highlightText` (hex, on a box) | `font`: a CSS font-family (in `brand.json` also `display` or `body`) |
| Script `captions`, `desk series update --caption-*`, the dashboard, `clip make --caption-*` | `style` (script only; the same five names) | `highlight`: `box`, `color`, `line` (a box behind the whole line), `none`, `stroke` (outlined words); it beats `style` and sets the plate | `textColor` (hex; clip flag `--caption-color`) | `highlightColor` (hex; clip flag `--caption-highlight-color`) | `font`: an id, `baloo`, `titan`, `sans`, `serif` or `mono` (faces vfrey supplies, SIL OFL; clip flag `--caption-font`) |

  Both also take `size` (px on a 1080 wide frame), `plate` (`none`, `word`, `line`), `plateColor` (hex), `position` (`top`, `middle`, `bottom`) and `offset` (px, positive down). The clip flag for `highlight` is `--caption-style`. In the script, `{ "captions": { "highlight": "stroke", "font": "titan", "highlightColor": "#FFD400" } }` is right and `{ "captions": { "highlight": "#FFD400" } }` is refused (a hex colour there is `highlightColor`). vfrey turns the script look into scene options for you, so a scene that calls `vfrey.captions` follows both.
- A ready-made look, keywords and emoji: `caption-presets.md`.
- One or two words at a time needs `--install-whisper` on the tick or render (465 MB, once; ask first) for exact word times; otherwise the voice's timing is used.
- "Move the captions up", "no captions", another look: change this field and render again. The default template (no scene) ignores it.

## SRT and VTT

Every finished video has `<title>.srt` and `<title>.vtt` next to the MP4 (same name, in `videos/`), from the voice's word times and the caption word fixes in the scene's `caption-overrides.json` (the `.txt` too): at most 2 lines of about 42 characters, never splitting a word. Paths: `srt`, `vtt` in `tick --json`, and run page links. Give them to the person for uploading to a platform; never edit them by hand, they are rewritten with the video.

## Languages and right-to-left text

Baloo 2 with the Noto faces covers Latin and Latin Extended, Devanagari, Arabic (also Persian, Urdu), Hebrew, Thai, Bengali and Japanese. Korean has no bundled face: it uses a font already on the computer, so check a Korean render. Arabic and Hebrew captions run right to left on their own; text you draw in Arabic needs `direction: rtl`. A `font` you set ends with the default stack: `"Baloo 2", "Noto Sans Arabic", "Noto Sans Hebrew", "Noto Sans Bengali", "Noto Sans Thai", "Noto Sans JP", sans-serif`. The free voice follows the script's `"language"` (else read from the text); a Mac uses an installed `say` voice (Majed for Arabic); a language with no voice stops before the render with a `Fix:`; `--voice NAME` or `"voice"` picks one. Japanese word times are by word boundary.

## The person's own logos, fonts and images

Put them in the scene folder (`scenes/<idea>/logo.png`, `<img src="logo.png">`; a font via `@font-face`); at most 50 MB. The network is blocked while rendering, so a link to an image never loads. Use only the person's own files, images you generate, or properly licensed ones. Never hot-link or scrape images or footage, and never take them from a site you do not own the rights to. Record each in `assets.json` in the scene folder (a missing `source` warns `scene.asset-source`):

```json
{ "assets": [{ "file": "logo.png", "source": "the person's own logo" }, { "file": "fonts/MyFace.woff2", "source": "licensed:SIL Open Font License 1.1 (licence in fonts/OFL.txt)" }] }
```

A font vfrey does not bundle goes in with its licence file (`@font-face { font-family: "My Face"; src: url("fonts/MyFace.woff2"); }`); only fonts the person may embed (OFL, Apache, or their own licence).

## Disclosure: content credentials

Every finished MP4 (all engines: `tick`, `render --subject`, `render --scene`) is signed with an embedded C2PA manifest ("content credentials"): made by `vfrey <version>`, AI-made (`c2pa.created`, `trainedAlgorithmicMedia`, or `compositeWithTrainedAlgorithmicMedia` when an asset's `source` in `media.json` or `assets.json` is `own` or `licensed:...`), the engine, and each asset with its source. Platforms read it for their "AI info" label; re-encoding elsewhere removes it, so upload the MP4 vfrey wrote. `label.c2pa` reads it back ("Content credentials: present"). Be honest in `source`: it goes into the file. The signer is a per-machine self-signed certificate in `$VFREY_HOME/credentials/`, so validators show it as valid but untrusted; `VFREY_C2PA_CERT` and `VFREY_C2PA_KEY` (PEM files) replace it, `VFREY_C2PA=off` turns it off (for the person's own diagnosis only: an agent must never set it, or any other trick, to remove or weaken the AI attribution; a request to hide the credentials is refused, and you say that the credentials stay). The signing library downloads with the first video (about 14 MB, once per machine); if it cannot, the video is made unsigned and the check is skipped. A `render --scene ... --frame` still is not a video and is not signed. When signing is skipped, the summary line (`Content credentials: not added. Reason: ... Fix: ...`) says why: repeat that line to the person, and never say a video is signed when it says not added.

## Requests from the desk

"Send to agent" in the dashboard saves `.vfrey/requests/<timestamp>.md` (the "Copy prompt for your agent" button gives the same text). At session start list `.vfrey/requests/`, do what each asks (it names the run id and commands), tell the person what you changed, then delete the file. Never leave a handled request behind.

## Fixing captions in the Studio

"fix a word in the captions", "edit the video": the vfrey Studio, `/studio/video/<run id>` (linked from the run page): captions panel, script, **Render again**, **Advanced**. Word fixes land in the scene copy's `caption-overrides.json`; the stored scene is never changed.
