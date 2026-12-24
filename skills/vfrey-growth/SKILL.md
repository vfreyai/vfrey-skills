---
name: vfrey-growth
description: "Read how the person's own published vfrey videos did and decide what to make next: views, lift against their usual, retention where the platform gives it, and which hook, topic or length seems to work. Use for \"how did my videos do\", \"why no views\", \"what should I make next\", \"what worked\". Not for other accounts or competitors (vfrey-research), posting (vfrey-post) or a script's words (vfrey-script)."
allowed-tools: Bash Read Write
version: 1.0.0
license: Apache-2.0
metadata:
  product: vfrey
  category: craft
  companion: vfrey
---

# vfrey-growth: read the results, pick the next videos

Read this when videos are already posted and the person asks how they did or what to make next. It covers the person's own account only. Other accounts, rivals and paid research are `vfrey-research`: use that skill if it is installed; otherwise follow `research.md` in the vfrey skill.

## Read

Run `npx vfrey results --refresh --json` (add `--days 7|30|90|all` (default 30: use `all` to see older videos), `--series <id>`, `--platform <name>`; `--csv FILE` writes a sheet). `--refresh` reads the platforms with the person's connection; without it you get the numbers last stored. A dash or `null` is unknown, never zero. A row with `reconnect: true` means TikTok refused the stats call: tell the person to run `npx vfrey connect tiktok` again. A row with `practice: true` was a rehearsal and has no numbers.

Each row has views, likes, comments, shares, `watchTimeSec`, `retention`, `lift`, `remixedFrom`, `publishedAt`, `platform` and `title`. Read `lift`, not raw views: it is the video's views against the median of the same account's earlier videos on that platform in the 90 days before it. Its `status` says how far to trust it:

- `too_early`: the video is under 48 hours old and its numbers are still climbing. Do not judge it.
- `no_reading`: old enough, but no reading was taken 48 hours or more after posting. Run with `--refresh` and look again.
- `no_baseline`: fewer than 3 earlier videos with a mature reading, or a baseline of 0 views, so there is no lift. Say "not enough data yet".
- `lift`: a number, and a `tier` of `mild`, `strong` or `huge` only when it beat the usual by a clear margin; no tier means an ordinary video. With `lowConfidence: true` the baseline has fewer than 10 earlier videos: a hint, never a finding.

`retention` is the average share of the video watched, and only YouTube gives it; watch time comes from YouTube and Facebook. Where it is `null`, do not talk about retention and do not guess it.

`results` does not carry the hook, the length or the style. Read those from the video's script file in the project (`scripts/<idea>.json`).

## Compare

Put the clear outliers next to the weakest mature videos on the same platform, and compare one factor at a time: hook pattern (the five in `vfrey-script`), topic, length, posting day and hour, format or style. If two videos differ in three things, name the three and say you cannot tell which one mattered.

- Label every conclusion as inference: "appears to", "my reading". Results show what happened, not why.
- Never call a hook, topic or length a winner from one video, or from videos that are `too_early`, `no_baseline` or `lowConfidence`. Say "not enough data yet" and what would settle it (more videos, or a variant test below).
- Do not compare raw views across platforms or accounts, and do not mix one platform's retention with another's.
- A `remixedFrom` row shows the source post's own lift. Say whether the remix beat it, and only that.

## Decide

Give the person 3 to 5 next videos. Each one changes one thing from a named reference video (usually an outlier) and says why, from the rows you read:

1. The topic and the one factor that changes.
2. The reference video and its lift.
3. The question the video answers when it is read (for example, does the same format work on a new topic).

Include a repeat of what appears to work and at least one test of something unknown. Do not pad the list to reach five.

## Act

- **Remix an outlier of their own.** `npx vfrey remix <post-url>` looks only in research runs, `briefs/` and the console, so the person's own post is usually not found. Start from the video's `scripts/<idea>.json` and its `results` row, and write the new script in your own words with the `vfrey-script` skill. If `remix` does find the post, read the brief it writes and pass `--from <post-url>`.
- **Ideas.** `npx vfrey topics --niche <niche>` (`topics niches` lists them) is one input: cite its evidence, never invent a demand.
- **Plan them.** Write rows with `npx vfrey plan template`, put the one change in the `notes` column, run `plan import plan.csv --dry-run`, fix every row it names with the person, then import (`vfrey-series` has the plan rules). `npx vfrey plan from-research <research-run>` turns a research run's best posts into rows the same way.
- **Test one thing.** `npx vfrey tick --now --script scripts/<idea>.json --variants hook|title|cover` makes versions that differ in that one thing (writing rules: `variants.md` in `vfrey-script`). Each posted version is compared with the person's earlier videos, not with the other versions, and views per variant are not shown yet. Read each version's own `lift` once it is 48 hours old, never rank the versions against each other, and call a small set a hint, not a winner.
- Posting any of them is `vfrey-post`, with the person's yes for each video.

## Hand off

- Other creators, rivals, a niche across platforms, hashtags and sounds, comments under posts: `vfrey-research`. It is paid; its price is quoted first and nothing is spent without the person's yes.
- The words of the next video: `vfrey-script`. A plan across themes, a format or a brand: `vfrey-series`.
