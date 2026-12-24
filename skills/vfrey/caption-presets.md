# Caption presets: a ready-made caption look, and keywords in the script

For "make the captions look like X": set `preset`; your own fields still beat it.

Presets: `bold-pop`, `one-word`, `karaoke`, `boxed`, `clean`, `news`, `story`, `typewriter`, `bounce`, `comic`; the dashboard shows each on a sample.

Where: script `captions.preset`, `brand.json` `captions.preset`, `desk series update --id <id> --caption-preset <id>` (or `default`), `clip make --caption-preset <id>`. The script beats the series, the series beats the brand; a script `font` or `words` changes only that field.

Your own fields: `words` (1 to 6 on screen), `entrance` (`none`, `grow`, `bounce`, `rise`, `reveal`), `caps` (the `.srt` keeps the spoken case), `keywordColor` (hex), `emoji` (true or false).

Keywords are content, so they sit in the script, never in `lines` (that text is spoken):

```json
{ "captions": { "preset": "bold-pop", "keywords": ["honey", { "word": "free", "emoji": "🎁" }] } }
```

Up to 20; a phrase works; case and accents are ignored; numbers take `keywordColor` on their own. An emoji outside the supplied list is refused (the Fix prints it). Pictures & clips draws caps and keyword colour only.
