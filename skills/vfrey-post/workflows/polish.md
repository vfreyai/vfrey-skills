# Posting polish: cover, lengths, drafts, posting by hand

Read before a push for a chosen cover, a TikTok draft, posting by hand, or a length refusal. The yes rule in `SKILL.md` applies to every command here.

## Cover frame

`--cover-at 3.2` (or `00:03.2`) picks the second of the video used as the cover. Ask the person which second, or pick one, for a direct post show it in the dry-run plan (`Cover 00:03.2`) and ask; a draft or by-hand hand-off shows it as a step after the push.
- TikTok and Instagram take it as the cover frame. YouTube gets a cover made from it, set after the upload. Facebook takes no cover second and says so.
- Without it, the run's own cover second (`tick --thumbnail-at`) is used, else the first frame.
- Refused with a Fix: a second past the end of the video, and `--cover-at` with `--thumbnail-file` (use one).

## Lengths

A push and `clip post` refuse text a platform would cut or refuse (`publish.too_long`, with a Fix); `--dry-run` prints each platform's length.
- **YouTube:** title 100 characters and no `<` or `>` (also in the description); description 5,000, with the run's hashtags counted; tags 500 in total (a tag with a space counts 2 more, a comma between tags 1). A tag over 100 characters or a repeat is dropped, and the plan names it.
- **Instagram:** caption 2,200 with the hashtags counted, at most 30 hashtags and 20 @ mentions.
- **TikTok:** title 2,200 (most emoji count 2).
- **Facebook:** description 5,000, with the AI line.
- **What shortens what:** `--description-text "..."` replaces the description or caption (YouTube, Instagram, Facebook), and `--tiktok-title "..."` the TikTok title (with no `--tiktok-title`, `--description-text` also sets the TikTok text). No push flag changes the YouTube title or the tags or hashtags: they are the video's own script `title` and `hashtags`. Tell the person which one is over and by how much, and ask; do not edit a finished run's files.

## TikTok draft or by hand

- Offer `--tiktok-draft` when the person wants to choose audience, comments, Duet, Stitch, the disclosure or a sound in TikTok itself.
- Offer `--manual` when the person says they post it themselves, or the platform is not connected: a plain push stops with `npx vfrey connect <platform>`, so offer connecting first and `--manual` as the other way. Ask which platform: it needs `--to`.
- Both are a hand-off: nothing is scheduled, the person publishes in the app, and both wait for `push link`.

### TikTok draft

`npx vfrey push <run id> --to tiktok --tiktok-draft` uploads to the person's TikTok inbox and prints the steps for the app: the AI label, the disclosure when commercial, the cover when chosen, a sound.
- It needs the upload permission. An account connected without it stops with `tiktok.needs_upload_scope`: relay its Fix (`connect tiktok --drafts`, never sign in for them; or `--manual`).
- It cannot be scheduled and takes no `--tiktok-*` choices (`publish.draft_choices`). It goes only to TikTok, and not with `--manual`.
- Too many waiting drafts (`tiktok.too_many_drafts`): the person publishes or deletes some in TikTok first.

### By hand

`npx vfrey push <run id> --to youtube|tiktok|instagram|facebook --manual` uploads nothing and needs no connected account. It exports the file with the platform's preset, writes the exact caption beside it (`<file>.<platform>.txt`) and prints the steps: the AI label always, the disclosure when commercial, the cover when chosen. `--dry-run` shows the plan without exporting.

### After either

- Record the post: `npx vfrey push link <run id> <post url> [--to <platform>]`. YouTube and TikTok links let Results read its views; Instagram and Facebook keep the link only. The link must be the person's own post (a TikTok link to another @handle is refused).
- To give a hand-off up, so the video can be posted again: `npx vfrey push cancel <run id> [--platform <platform>]`. Nothing is sent; an exported file stays.
