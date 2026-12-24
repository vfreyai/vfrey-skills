---
name: vfrey-post
description: "Post, schedule, export or take down a finished vfrey video, and package it for each platform: description, TikTok title, cover, visibility, time, AI label, commercial disclosure. Use for \"post it\", \"schedule it for 6pm\", \"the file for Reels\", \"an SRT\", \"take it down\". Not for making the video, its script, its results, or clips for a campaign (vfrey-clip)."
allowed-tools: Bash Read Write
version: 1.0.0
license: Apache-2.0
metadata:
  product: vfrey
  category: craft
  companion: vfrey
---

# vfrey-post: after the render

Read this when a video exists and the person asks to post, schedule, export or take it down. Every command, flag, sign-in and refusal is in `publish.md` next to this file (connect, push, accounts, expired sign-ins, unpublish): read it before you run `connect`, `push` or `unpublish`. This file is what to check and what to write.

## Before you post

- **The yes.** Never push, schedule or unpublish without the person's explicit yes for that specific video. Run `--dry-run` first, show the plan it prints (where, how visible, when, the AI label), ask, and only then run the same command with `--yes`. A yes to one video is not a yes to the next.
- **Watch it first.** Open the run (`npx vfrey open <run id>`) and look at the video. The tick summary's `!` lines are warnings: clear each one, or tell the person in plain words why it stays, before they post.
- **Not a draft.** A run marked `draft, not for posting` is never posted, and `push` refuses it. A run awaiting review or without an MP4 cannot be pushed.
- **A live series posts for real, never to TikTok.** A new series practises; going live needs the typed channel id (`publish.md`).

## Package it for each platform

Write these before the first push asks (it exits 2 with a `?` line until they are set):

- **Description.** The first line is what a viewer reads before the platform folds the rest: say what the video shows and why to watch, in plain words. The run's hashtags (from its script) are added (TikTok: next bullet); no wall of more. `--description auto` uses the run's own description; `--description-text "..."` posts the person's words.
- **TikTok title.** The video's own caption and hashtags, or only the person's own words (`--tiktok-title`, no hashtags added). Keep it a short sentence, not a hashtag list.
- **Cover.** `--thumbnail same` uses the run's cover, `generate` renders one, `--thumbnail-file <image>` takes the person's. The cover is set on YouTube after the upload. It must be true of the video.
- **Visibility.** YouTube is private unless the person says unlisted or public. Instagram and Facebook posts are always public: say so before you ask for the yes. TikTok has no default; ask who can see it, and whether to allow comments, Duet and Stitch. Never pick for them. Until TikTok audits vfrey's app only "only me" works: tell the person that first.
- **One post per account.** Each connected account is its own post. Never send one video to several accounts of a platform to get around its duplicate-content rules; name the accounts in the plan.

Cover second, refused length, TikTok draft, posting by hand: read `workflows/polish.md`.

## When

- Give the time in the person's own zone (`--schedule 2026-11-02T18:00 --tz Asia/Ho_Chi_Minh`), never a UTC offset; the series' zone is the default. Say the date it resolves to back to them.
- YouTube publishes a scheduled video itself, and it then goes public (pass `--public`). TikTok, Instagram and Facebook post from this machine on the first tick after the time, so the computer must be on and running vfrey. Say so before they rely on a time.

## TikTok, sounds and disclosure

- **Sounds.** vfrey posts the video with its own audio. It does not pick a platform's library sound; if the person wants one, they add it in the TikTok app. Music under the voice is the person's own, licensed or generated (the vfrey skill's `music.md`). Before the final yes on TikTok, say: "By posting, you agree to TikTok's Music Usage Confirmation" (branded: "TikTok's Branded Content Policy and Music Usage Confirmation"), and that processing may take a few minutes.
- **The AI label** is on every post (each platform's own flag) and cannot be turned off. Never hide it, and never claim a real person made the video.
- **Promotion.** If the video promotes the person's own business or another brand, ask, and pass `--commercial your-brand|branded|both` for TikTok. Branded content cannot be posted as only-me.

## Export for a manual upload

`npx vfrey export <run id|title|path> [--preset tiktok|reels|shorts|x|master|custom] [--resolution 1080|1440|source] [--fps source|30|60] [--quality standard|high | --mbps N] [--codec h264|h265] [--no-srt] [--vtt] [--cover] [--out DIR] [--name PATTERN] [--json]`: the finished video encoded for that platform (never larger or faster than it was made, no watermark) with its SRT, named `{series}_{title}_{platform}_{date}`, in `exports/`. Local only; nothing is uploaded. A Render video's captions are part of its picture, so there is no clean copy (turn the script's captions off and make it again for one).

## Take it down

`npx vfrey unpublish <run id> --from youtube|tiktok|instagram|facebook [--account <id|@handle>] [--hide] --yes`. Ask first: it is not undone. YouTube deletes (`--hide` makes it private) and Facebook deletes. TikTok and Instagram do not let any app delete a post: the command says so and prints the link; tell the person to delete it in the app.
