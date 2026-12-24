# Series style from reference videos

A series has one style file, `STYLE.md` . The person's sections are theirs; the block between `<!-- vfrey:learned -->` and `<!-- /vfrey:learned -->` is written only by `series style save`.  Follow all of it for every video.

## Learn a style

1. The person gives video links (YouTube, TikTok, Instagram: one video each) or files: `npx vfrey series style add <series> <link or file>...`.
2. `npx vfrey series style learn <series>` downloads each linked video's first 180 s, analyses it on this computer and **deletes it**; a file of theirs is read in place and never copied or deleted. A link that needs a login fails with the fix: ask for the file. `--yes` allows the one-time downloads (the downloader, the Whisper model) after the person said yes.
3. Read the brief it prints. For every new reference look at `sheet.jpg` and the frames it names: hook pattern, shot types and caption look cannot be measured, so you write them.
4. Write the JSON for ALL references, old and new: a trait the agree table marks `yes` is a rule, one it marks `no` is an optional variation. Counts are over all of them: `(2 of 3)`, with 3 the total after this save.
   `{ "sections": { "Pacing": [...], "Hook": [...], "Shots": [...], "Captions": [...], "Colour": [...], "Sound and voice": [...] }, "variations": [...], "suggestedSettings": [{ "text": "Voice speed 1.1", "command": "npx vfrey desk series update --id <series> --voice-speed 1.1" }], "contributed": { "<new ref id>": "one short line" }, "observed": { "<new ref id>": { "Hook": "note", "Captions": "note" } } }`
   At most 6 bullets of 160 characters a section; the block is one page.
5. `npx vfrey series style save <series> --from -` (JSON on standard input). A refusal names the rule and the fix: change the JSON and send it again.
6. Write a short scene (about 6 s) that follows STYLE.md and the chosen video style, then `npx vfrey series style sample <series> --scene scenes/<idea> [--script FILE]`. It makes a 5 s `sample.mp4`; show it to the person. It is never posted.

## Never in STYLE.md

The creator's words (not 6 words in a row from a transcript), face, voice, name, handle or link. Style only: pacing, structure, look, hook patterns. `save` checks names only for the references learned in this save. A reference is never used as footage.

## Rules for you

- Rule order is in `styles.md`; the learned block's rules are firm, its variations yours.
- "Suggested settings" are never applied on their own: ask the person, then run the command.
- Edit the person's sections of STYLE.md only when they ask. Never edit the learned block by hand: `save` replaces it whole.
- `npx vfrey series style forget <series> <id>` removes a reference; if others remain it prints a brief from their saved notes (nothing is downloaded again): write the sections again and save.
- A run whose film cuts much faster or slower than the references gets a `style.pace` warning: it is advice, not a failure.
