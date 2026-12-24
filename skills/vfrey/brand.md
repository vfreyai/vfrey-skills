# Brand kit

Read this when the project has a `brand.json`, or the person talks about their brand, colours, fonts, logo, or "make it look like us". Main steps: `SKILL.md`.

## Read it first, design inside it

If `brand.json` is in the project folder, read it before you write a scene or choose a look. It is the person's identity: use their palette, their fonts and their logo, and follow `voiceStyle` and `notes` (words to avoid, tone, claims never to make) in the script as well. Do not invent a new palette for a brand that has one. `npx vfrey brand check` writes a preview card (`.vfrey/brand-preview.png`) and catches a bad file; fix any `✗` line before rendering. No `brand.json` means vfrey's own look; for "use my logo/colours", `npx vfrey brand init` writes a commented starter: put their files in `assets/`, fill it in, run `brand check`.

## The file

```json
{
  "name": "Acme",
  "colors": { "primary": "#1A73E8", "accent": "#FFB300", "ink": "#FFFFFF", "background": "#0B1020" },
  "fonts": {
    "display": { "file": "assets/Inter-Bold.woff2", "weight": 700, "source": "SIL Open Font License, fonts.google.com/specimen/Inter" },
    "body": { "family": "Liberation Sans" }
  },
  "logo": { "file": "assets/logo.png", "position": "top-right", "size": 14, "opacity": 1, "source": "the person's own logo" },
  "captions": { "style": "color", "color": "#FFFFFF", "highlight": "#FFB300", "font": "display" },
  "voiceStyle": "warm and unhurried",
  "notes": "Never say 'revolutionary'."
}
```

- `colors`: hex; `primary`, `accent`, `ink` (text), `background` always exist (vfrey fills what is left out), plus up to 8 names of the person's.
- `fonts.display` / `fonts.body`: `family` for a font vfrey has (Baloo 2, Titan One, JetBrains Mono, Google Sans Flex, Playfair Display), or `file` (ttf, otf, woff, woff2, inside the project) with `source`, its origin and licence; only fonts the person may embed. A file outside the project or no `source` is a `✗` with a `Fix:`.
- `logo`: png, jpg or webp inside the project (transparent PNG best). `position`: `top-left`, `top-right`, `bottom-left`. `size`: percent of the frame width (4 to 40, default 14), height capped at 6 % of the frame. Record `source`.
- `endCard`: closing card over the last `seconds` (0.6 to 1.4): `text` (60 chars; `{n}` `{next}` need an episode), `logo: true`, `background`, `ink`. The film gets room for it after the last word and it never covers speech. `--no-end-card` turns it off.
- `music`: default bed `{ "file": "music/bed.mp3", "source": "own", "volume": -18, "duck": true }` (`music.md`); a run's `--music`, the script's `music` and the series' `--music` beat it.
- `captions`: the scene-code names, `style` (`box`, `color`, `underline`, `pop`, `plain`), `color` (the words), `highlight` (a hex colour for the spoken word or its box), `highlightText`, `font` (`display`, `body` or a family), and `size`, `plate`, `plateColor`, `position`, `offset`. The script's own `captions` spells some differently (the table in `captions.md`) and still wins.
- Order, strongest first: `--brand FILE` on a run, the series' file (`npx vfrey desk series update --id ID --brand brands/kids.json`; `--brand default` clears it), the project's `brand.json`, vfrey's defaults. Colours merge by name; fonts, logo and captions come whole from the strongest file that sets them.

## How every engine follows it

- **Default template** and **Pictures & clips** use the palette, display font and logo by themselves (Pictures & clips needs a font file for a font vfrey lacks, else Baloo 2). **Covers** (`--thumbnail`) use the background, primary, ink and display font; Pictures & clips covers also carry the logo.
- **`scene init`** starters use `var(--vf-brand-*)` and the brand font with fallbacks, so a later `brand.json` re-themes them. `brand check` lists what follows the brand by itself and what does not.
- **Scenes you write**: vfrey writes `vfrey/brand.json`, `vfrey/brand.css` and the brand's files in `vfrey/brand/` at render time (do not edit them).
  - HTML: `--vf-brand-primary`, `--vf-brand-accent`, `--vf-brand-ink`, `--vf-brand-background` (and each of the person's colours, lower case with hyphens, such as `--vf-brand-sale-red`), `--vf-brand-display`, `--vf-brand-body`, with an `@font-face` per font file. In script, `vfrey.brand` is `{ set, name, colors, fonts: { display, body }, logo, captions, voiceStyle, notes }`; place the logo yourself, `<img src="vfrey/brand/logo.png">` (`vfrey.brand.logo.file`).
  - Remotion: `import { useBrand } from "@vfrey/scene"`; `useBrand().colors.primary`, `useBrand().fonts.display.css`, `staticFile("vfrey/brand/" + useBrand().logo.file)`.
  - `vfrey.captions(...)` and `<Captions/>` use the brand's caption look when you pass none. `vfrey.brand.set` / `useBrand().set` is false with no brand file (values are defaults), so the same code works either way.
- `brand check` warns when `ink` on `background` is under 4.5:1, and names scene lines that hard-code a colour or `font-family` (`scenes/honey/index.html: line 12 #12352c`), which brand changes do not reach. `npx vfrey brand apply --dry-run` lists the rewrites; `npx vfrey brand apply [scene...]` turns CSS literals that exactly match a brand colour or font into `var(--vf-brand-<name>, <the old value>)`. Colours in script strings or not in the brand are listed: change those by hand.
- Saving `brand.json` needs no new `series kit` read.
