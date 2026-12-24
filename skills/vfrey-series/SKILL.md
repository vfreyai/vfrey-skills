---
name: vfrey-series
description: "Plan and keep a channel consistent with vfrey: a series or recurring format, a plan of many videos, a spreadsheet plan, a starting genre, a second channel, the brand kit. Use for \"plan 10 videos\", \"make this a series\", \"set up my brand\", \"keep every video in the same voice and look\". Not for one video (vfrey), its words (vfrey-script) or a single visual style."
allowed-tools: Bash Read Write
version: 1.0.0
license: Apache-2.0
metadata:
  product: vfrey
  category: craft
  companion: vfrey
---

# vfrey-series: a channel, not one video

Read this for several videos, a repeating format, a second channel or the person's brand in every video. The commands, files and limits are in `series.md` next to this file (the plan in a spreadsheet, one channel one project, the series kit, the genre presets). This file is how to decide. For one video use `vfrey`; its `series kit` step still runs first.

## A format is a structure that repeats

A series works when the structure stays fixed and only the topic changes: the same kind of opening, the same order of beats, the same length, the same look and voice. A viewer then knows what they get from the next one.

- Name the format in one sentence first: what every video does, and what changes ("one animal, one surprising fact, one reason").
- A format is not a repeat. Two titles may share a phrase when each has its own topic word; pin the title format in `variation.json` (`series.md`).
- If the structure changes every video, fix the structure first.

## Start from a genre

Five presets set a series' look and sound together: `mystery`, `explainer`, `story`, `motivation`, `facts`. Suggest the one that fits the niche and say what it sets (style, music mood, voice speed, pauses, captions). Never pick one without asking; on a series that already has settings `desk series update --id <id> --genre story` lists what it would replace; `--overwrite-genre` only after the person agrees.

## Plan across the brief's themes

When the brief has several themes, the plan covers all of them:

1. List the themes, one per line, in the brief's own words.
2. Spread the videos across them, with each video's theme next to its title (5 videos and 2 themes is 3 and 2, never 5 and 0).
3. Check the plan against the list. A theme with no video is a gap: fix it, or say why.
4. Vary the angle inside a theme.

For a dated list, write a spreadsheet (`npx vfrey plan template`, then `plan import plan.csv --dry-run`, `series.md`). Fix every row the dry run names with the person before the real import. Take topics from the person's brief or `npx vfrey topics --niche <niche>`; never invent a demand.

## One channel, one project

Two channels are two setups. A project's `vfrey.json` carries its engine, shape, voice and style, so a second channel in the same folder would inherit the first one's. Make one project per channel (`npm create vfrey@latest <dir>`); if the person wants one folder, make one series per channel with `desk series create` and pass `--series <id>` on every video (`series.md`). Look at one video per channel first.

## Keep it consistent

Set these once on the series (`desk series update`). A run flag for the engine, aspect, fps, voice or captions that disagrees with the series is refused unless the person asked for a one-off (`--override <field>`). A length outside the series' range only warns.

- **Voice and pace:** `--voice`, `--voice-speed`, `--line-gap`.
- **Look:** `--video-style` (`npx vfrey styles list`), the caption flags (`--caption-position`, `--caption-style`, more in `desk series update --help`), the brand (`--brand`).
- **Length:** `--length 20-30`. Size the scripts to it with `vfrey-script`.
- **Language, timing and music:** `--language`, `--timezone`, `--music-mood`.

Read the kit before any script (`npx vfrey series kit <series>`); it comes before your habits. Do not edit it unless the person asks.

## Set up the brand

The brand kit is `brand.json`: palette, fonts, logo, caption look, voice notes.

1. `npx vfrey brand init` writes a commented starter (an existing one is kept unless `--force`). Fill it from the person's colours, fonts and logo; ask for what is missing, never invent a palette.
2. `npx vfrey brand check` finds problems: missing logo or font files, a font with no licence source, text that is hard to read on its background.
3. `npx vfrey brand apply --dry-run` lists what existing scenes would change; run it for real only when that list is right.
4. The brand colours and fonts a scene must use, and how captions follow the brand, are in the vfrey skill's `brand.md`. Read it before you design a scene.

Record the source of every logo or image (own, generated or licensed); never use someone else's.
