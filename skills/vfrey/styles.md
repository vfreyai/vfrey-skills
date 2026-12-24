# Video styles

**Each style is its own skill**, `vfrey-style-<name>/SKILL.md` (2D flat, pixel art, isometric, paper cut-out, noir, real 3D and more). Only the project's styles (its default and its series') are installed next to this skill; choosing one installs it, and any other is one `npx vfrey styles show <style>` away. A style teaches a look: palette, drawing approach, motion rules, caption treatment, transitions, pitfalls and key code patterns. It never teaches a topic, so any style works for any subject.

## See what exists

- `npx vfrey styles list` (`--json`): every style with what it is best for; `*` marks the project default.
- `npx vfrey styles show <style>` prints its skill; `npx vfrey styles path <style>` prints its folder. `npx vfrey styles start <style> scenes/<idea>` makes a scene that renders as it is and prints the starter's demo text (the words and numbers in its `vfrey-demo` comment): replace each with the script's, or the scene is rejected before rendering.

## Precedence with a series STYLE.md

When rules disagree, the first wins: desk settings, brand.json, the person's STYLE.md sections, the STYLE.md learned block (rules firm, optional variations yours), then the video style skill. STYLE.md beats a style's pacing and structure defaults; a style's hard checks stay. Learning a style from videos: `series-style.md`.

## Who chooses

The person, in the desk: the project default in Settings (`videoStyle` in `vfrey.json`), a series override on its Kit tab (`desk series update --id <series> --video-style <style|none|default>`; `default` follows the project, `none` is no fixed style on purpose). A series style wins over the project. With none set anywhere, you decide the look. You see the choice on the `Style:` line of `npx vfrey series kit <series>` and of the tick summary, in an agent brief's "Video style" section (`scenes/<idea>/agent/brief.md`), and in `AGENTS.md`.

## What you do

1. With a style chosen, load its skill (or `npx vfrey styles show <style>`) and follow it for every scene. `brand.json` still sets colours, fonts and logo; where they disagree, the brand wins and the style adapts.
2. A plain-word request ("make it pixel art"): match it to a style and say which. **One video in a style** ("make a 15 second video about X in the terminal style"): do not change any setting; read `npx vfrey styles show <style>` and start the scene with `npx vfrey styles start <style> scenes/<idea>` (it writes only the scene folder). **Change the default** only when the person asks for it ("make pixel art my style", "use noir from now on"): `npx vfrey styles use <style>` for the whole project, or `npx vfrey desk series update --id <series> --video-style <style>` for one series. `styles use` rewrites `vfrey.json` for every later video and leaves scenes already made as they are, so never run it to satisfy a one-off.
3. A style folder also holds code helpers, companion scripts and a sound script for the script's `music` field (`music.md`; the style's Sound section has the command). **Start a scene with `npx vfrey styles start <style> scenes/<idea>`**: it creates the folder with the starter as `index.html` plus every companion script it loads (`papercut.js`, `diorama.js`, `sketch.js`, `comic.js`, `datadesk.js` and `land.js`), refuses a folder that already has files unless `--force`, prints what it copied and the next step (render a frame), and supports `--json`. The 3D styles (real-3d, low-poly) get their source in `src/<idea>/` and the exact esbuild bundle commands printed; it never installs three.js. For any other file, **copy from the folder `npx vfrey styles path <style>` prints**, never from a path you guess: the one real copy sits in `.agents/skills/` (Codex, Cursor, Gemini CLI, Grok), `.claude/skills/` links to it when Claude Code is one of the agents (or holds it when Claude Code is the only one), and a style the project does not use is only in the package. So: `cp "$(npx vfrey styles path noir)/starter.html" scenes/<idea>/index.html`, `python3 "$(npx vfrey styles path noir)/make-bed.py" ...`.
4. **Any shape, never stretched.** Every starter is drawn as a 9:16 design in 1080x1920 px and fitted into the real frame by `vfrey.fitStage("#root")` (or the starter's own fit: an SVG `viewBox` with `slice`, or a layout from `vfrey.frame`): at 16:9 the whole 9:16 design shows, centred, with the page background on both sides, never stretched or cut off. For a wide video re-lay it out wide: `vfrey.fitStage("#root", { width: 1920, height: 1080 })`, shots side by side, same palette, type and motion; check with `render --frame` before the tick.
5. Two styles bring material you did not make (their skills start with the rules). **post-comments** reads one public Reddit or Threads post only through `npx vfrey styles start post-comments scenes/<idea> --source <url>` (a vfrey research run first, then Reddit's own public read paths; never a login or a scrape), skips NSFW, deleted and removed posts, trims personal details, and you credit the poster on screen (the starter's credit bar) and in the description (the script's `"credit"` field; `frames.credit` checks both). **footage-split** uses only the person's own clips from `<project>/footage/`, prepared with the style's `prep-footage.py`; vfrey never downloads footage.
6. A removed style is reported (`not installed`) and the run goes on with no fixed style. Never fail a video for it.

## Adding a style

Add `skills/vfrey-style-<slug>/SKILL.md` to the package, then `npx vfrey skill install` (`npx vfrey init` in a project also adds missing style skills). Front matter:

```
---
name: vfrey-style-<slug>            # equals the folder name
description: "Use when the chosen video style is <Name> ... "
metadata:
  style-name: <Name>
  style-summary: <one line>
  style-best-for: explainer, story  # optional
  style-poster: <slug>.jpg          # optional png, jpg or webp in the folder
  style-preview: <slug>.mp4         # optional mp4 or webm in the folder
---
```
