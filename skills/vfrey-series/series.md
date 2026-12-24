# Plan a series

Use this for "plan a series", "plan N videos for this channel", or a channel brief with several themes.

1. Before choosing topics, list the brief's themes, one per line, in its own words.
2. Spread the planned videos across all of them (5 videos and 2 themes: 3 and 2, never 5 and 0). Write each video's theme next to its title.
3. Check the plan against the list: a theme with no video is a gap; fix it or tell the person why. Do not let the first theme that comes to mind fill the whole plan.

## A plan in a spreadsheet

For a list of videos with dates:

1. `npx vfrey plan template` writes `plan-template.csv`, one row per video: topic (needed), series, episode (part number), style, voice, voice_speed, language, length, date, time (series timezone), music_mood, notes, hook. CSV or `.xlsx`.
2. `npx vfrey plan import plan.csv --dry-run` names the row of each problem; nothing is saved while any row is wrong. Fix them with the person, then import without `--dry-run`.
3. Each row is made at a tick after its time, only when the series' cadence allows (posting windows, hours between videos, the daily cap), and every video still gets every check. `npx vfrey plan list` (or the Kit tab) shows rows and runs; `npx vfrey plan export` writes CSV back (edit, then `plan import --replace`); `npx vfrey plan clear` removes waiting rows.

## A story in parts

Add an `episode` column to the plan CSV (1 to 999). Part n is made after part n-1. A script sets `"part": n` to make that part, and may carry `"recap"` (parts after the first) and `"next"` (parts before the last): one spoken line each, 120 characters at most. Keep the series' characters, voice and style. `npx vfrey series episodes <series>` lists the parts.

## One row at a time

- `npx vfrey plan add --series <id> --topic "<text>"` adds a row with the import's checks (`--hook`, `--episode`, `--date`, `--time`, `--notes`). `plan set <row>` changes a waiting row (`--hook ""` clears it); `plan remove <row>` drops it. `plan list` shows the row ids.
- A hook is the video's first line, 150 characters at most. Write one per row from the brief, each different.
- `npx vfrey plan next --series <id>` shows the next row; `npx vfrey tick --series <id> --plan-next` makes it now, before its date. When you write that script yourself, it opens with the hook, after the recap on later parts.

## One channel, one project

Two channels (a TikTok one and an Instagram one) are two setups. Do not put them in the same project with a shared `vfrey.json`: its engine, shape, voice and style would be shared too, and the second channel gets the first one's defaults.

1. **One channel is one project** (`npm create vfrey@latest <dir>`). If the person wants one folder anyway, **one series per channel**: `npx vfrey desk series create --id <channel> --account <id> --niche "<theme>" --engine <id> --aspect 4:5 --fps 24`, created before the first video, with `--series <id>` on its videos.
2. Per channel set the engine (`vfrey-render`, or `pictures` for the person's own photos and footage) and shape in the desk or `desk series update`; they win over run flags. `--length 20-30` (6 to 180 s) sets the series' video length. Note the caption position and style line in its `AGENTS.md`.
3. `npx vfrey engine list` checks each engine; look at one video per channel before making the rest.

## The series kit

Plain files in the project that keep a series consistent across sessions and agents:

```
series/<series>/kit/
  kit.md            guidelines: audience, tone, words to use or avoid, claims never to make, the look
  STYLE.md          the series' one style file: Brand pointer, Image prompt line (reused in every image prompt, with negative prompts), your rules, then the learned block vfrey writes from reference videos
  style-refs.json   the style references (links and files) and what each taught; not part of the kit hash
  characters/<name>/  sheet.png (and more angles), about.md
  references/       look and layout references (png, jpg, webp), captions in references.md
  prompts/          reusable prompt templates
  variation.json    optional: fixed title format and hashtags
  kit.json          the manifest: files, roles, captions, sources and the kit hash
```

- Read it first: `npx vfrey series kit <series>` (`--json`, `--paths`). Every run records the kit hash it used; changing the kit never rewrites an old run. The brand stays in `brand.json`.
- Every image records its source (`own`, `generated:<tool>`, `licensed:<where>`). Limits: png, jpg, webp up to 10 MB; md or txt up to 64 KB; 200 files. `npx vfrey series kit check <series>` finds problems.
- Add a file: `npx vfrey series kit add <series> <file> --as reference|character:<name>|prompt --source own|generated:<tool>|licensed:<where>`. Pass the character sheets as reference images when your image tool supports it (`series kit <series> --paths`). A new series' guidelines and starter STYLE.md are examples: an example-only or blank kit is normal, so follow it as written and do not ask the person to fill it in.
- Style references: `series style learn|save|sample|show|add|forget`; to learn a style from reference videos ("make it look like this video") read `series-style.md`. Setup offers the downloader it uses (`setup downloads --choose downloader`, ask first).
- A `media.json` shot may name a character (`"character": "mia"`), generated with the Image prompt line of STYLE.md and its sheet.
- The person edits the kit on the Series page, Kit tab. Do not change it yourself unless they ask.
- The variation gate stops a repeat of an earlier video. A series format is not a repeat: by default two titles may share a phrase ("The secret life of the octopus", "The secret life of the crow") when each has its own topic word, and the same hashtags are fine when the title and hook differ. To pin it, write `variation.json` in the kit folder: `{ "titleFormat": "The secret life of the {animal}", "fixedHashtags": ["#wildlife", "#shorts"], "varyHashtags": false }` (only the `{...}` part of the title has to change; the fixed hashtags are never compared; `"varyHashtags": true` makes the other hashtags change every video). `series kit` prints the rules under "Variation".

## Start from a genre

Five presets set a series' look and sound at once: `mystery`, `explainer`, `story`, `motivation`, `facts` (video style, music mood, voice speed, pauses, caption look). Suggest one when the niche fits; `npx vfrey desk series create ... --genre mystery`, or on a series that has settings `desk series update --id <id> --genre story` (it lists values it would replace; `--overwrite-genre` after the person agrees). Never pick one without asking.
