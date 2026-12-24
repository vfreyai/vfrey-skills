# Posting a finished video (push, connect, unpublish)

vfrey posts through the platforms' official APIs, from the person's machine, to accounts they connected. Only a **live** series posts by itself, never to TikTok. Every post carries the platform's AI label.

## What posting needs

`npx vfrey push` works; it is not disabled. It needs two things: a connected account (the person clicks and signs in through vfrey with `npx vfrey connect youtube`; never tell them to make a developer app), and a series that is **live** (`desk series live --id <id> --confirm <channel id>`: a new series is a dry run and uploads nothing). `push` prints the plan and exits 2 until rerun with `--yes`. `npx vfrey post` is the same command; the desk's button and the person's word for it is Post, so say "post" to them. Posting from the person's machine costs no credits.

## The rule

**Never push, schedule or unpublish without the person's explicit yes for that specific video.** A yes to one video is not a yes to the next. Run `--dry-run` first, show the plan it prints (where, how visible, when, the AI label), ask, and only after the yes run the same command with `--yes`. Never add `--yes` on your own, and never set a video public (`--public`) unless they asked for public.

## Accounts (the bank)

Each connected account lives once in the accounts bank, many per platform; a series posts to the accounts it picks. `npx vfrey connect list` shows each (id, platform, name, @handle, state, series, whether the sign-in still works). `npx vfrey desk series targets <series id>` lists a series' accounts; `--add <id|@handle>`, `--remove <id|@handle>` and `--visibility <id|@handle>=private|public` change them (Instagram and Facebook are always public). To add a second account, run `connect` again and have the person pick the other account on the platform's sign-in page; do not sign in for them. Pictures are saved locally; never paste or print a picture link or token.

## Connect (once per account)

`npx vfrey connect youtube|tiktok|instagram|facebook` opens the platform's sign-in through vfrey (relay the printed link if no browser opens). The person only signs in; they do not make a developer app, paste keys or register a callback address. It needs a free vfrey account: when `connect` says to sign in, run `npx vfrey login` first. Never suggest `--own-app` unless the person asks for it: it is an Advanced option for people who already run their own developer app (client id and secret on the dashboard Keys page, redirect `http://127.0.0.1:47615/oauth/callback`). Nothing needs setting up for the encryption key: vfrey makes one on first use and keeps it in the macOS Keychain or Linux Secret Service (else a private file in the vfrey folder), and `CREDENTIALS_KEY` in the environment still wins when set. Tokens are encrypted with it and never printed. Never ask the person to paste a token into chat.
- Not ready yet: the command says "Signing in to <Platform> through vfrey isn't ready yet. It's coming soon." Relay it and offer `connect <platform> --dry-run` to rehearse. Do not walk the person through creating a developer app.
- Facebook and Instagram: several Pages, rerun with `--page <id>`. Instagram connects through Facebook by default and needs a Business or Creator account linked to a Facebook Page, picked in the Facebook dialog (with several, vfrey uses the first that has Instagram). "Reconnect Instagram" on an older connection: run `npx vfrey connect instagram` again. `--instagram-login` is Advanced and only for the person's own app (`connect instagram --own-app --instagram-login`: it signs in without a Facebook Page, using the Instagram app id and secret from the app's Instagram API setup on the Keys page); never suggest it unless they ask.
- `npx vfrey connect remove <id|@handle>` removes one account (tokens and series links go; posts stay); for YouTube and TikTok it revokes vfrey's access first and relays a `!` line with its Fix if that fails. Ask first.
- Without `--series`, a one-series project gets the new account as a target; with several it lands in the bank and the output names `desk series targets <id> --add <account>`.
- A live series posts for real at once, so a new account joins it only after its channel or page id is typed, as going live does: the connect output (or the refusal of `desk series targets <id> --add <account>`) shows the id. Show the person the account and the id, ask, then run `npx vfrey desk series targets <id> --add <account> --confirm <channel id>`. Never type the id for them without asking.
- A TikTok app that has not passed TikTok's audit can only post privately; say so. A Google app left in "Testing" loses its sign-in after 7 days; the fix is the consent screen set to "In production". `connect list` shows "sign-in ends <date>"; 7 days and 1 day before, the desk warns with the reconnect command: run `npx vfrey connect <platform>` then.

## Push

`npx vfrey push <run id or video file> [--to youtube,tiktok] [--account <id|@handle> ...] [--schedule 2026-11-02T18:00 --tz Asia/Ho_Chi_Minh] [--private|--unlisted|--public] [--dry-run] [--yes]`
- **`--account` picks accounts.** `--to youtube` uses the series' YouTube accounts; if it has none of several, it exits 2 and lists them: ask which. With neither flag it posts to every account of the series, each its own post. Name the accounts in the plan you show the person, and never push without their yes for those accounts.
- Ids and files: `npx vfrey videos`. A run awaiting review or without an mp4 cannot be pushed.
- **Questions first (exit 2, a `?` line):** the first push asks description and cover: pass `--description auto` or `--description-text "their words"`, and `--thumbnail same`, `--thumbnail generate` or `--thumbnail-file <image>`.
- Visibility: YouTube is private unless `--unlisted` (anyone with the link can watch) or `--public`. Instagram and Facebook posts are always public (`--private` and `--unlisted` are refused for them; so is `--unlisted` for TikTok), so say that before asking for a yes.
- **TikTok's own questions.** `push --to tiktok` first prints the account, allowed audiences, which of Comment, Duet and Stitch it allows, and the longest video, then exits 2 (`question: tiktok-privacy`). Show the person those lines and ask: who can see it (`--tiktok-privacy everyone|friends|followers|only-me`; there is no default, never pick one for them; until vfrey's TikTok app passes the audit only `only-me` works), whether to allow comments, Duet, Stitch (`--allow-comment`, `--allow-duet`, `--allow-stitch`, all off unless they say so), whether the video promotes themselves or another brand (`--commercial your-brand|branded|both`; branded content cannot be only-me), and optionally their own title (`--tiktok-title "..."`). Before the final yes say: "By posting, you agree to TikTok's Music Usage Confirmation" (branded: "TikTok's Branded Content Policy and Music Usage Confirmation"), and that processing may take a few minutes.
- A live series never posts to TikTok: `push list` shows what waits. Ask who can see it, then push.
- Schedule: local time in an IANA zone (`--tz`, default the series' zone), never a UTC offset. YouTube publishes it itself, public then (needs `--public`; `--unlisted` is refused with a schedule). TikTok, Instagram and Facebook post from this machine on the first tick after the time, so the machine must be running. A daylight-saving gap moves forward, a repeat uses the first; the plan says so.
- AI label on every post (YouTube `status.containsSyntheticMedia`, TikTok `is_aigc`, Instagram `is_ai_generated`, Facebook a `#AIgenerated` line); it cannot be turned off.
- `npx vfrey push list`: posted, waiting (`will post at ...`), paused, posting, live_unconfirmed.
- **Live, label not confirmed.** If the platform takes the video but does not confirm its AI label, the post is live: push prints `live, label not confirmed` (exit 1) and never uploads that video to that account again. Relay the Fix line: set the label by hand on the platform, or take it down with `unpublish`. A push killed mid-upload stays `posting`; after an hour the next tick finishes it from where it stopped, never posting twice.

## When a sign-in expires

A refused or expired token pauses that account; the job does not fail and the other accounts carry on. Relay `Reconnect TikTok <name>: ... Fix: npx vfrey connect tiktok (sign in as @handle)`; after the reconnect, waiting posts go on the next tick.

## Take a post down

`npx vfrey unpublish <run id> --from youtube|facebook [--account <id|@handle>] [--hide] --yes` (ask first; it is not undone). YouTube deletes (`--hide` makes it private); Facebook deletes. TikTok and Instagram do not allow deleting through their API: the command says so and prints the link; tell the person to delete it in the app.

Exit codes: `0` done, `1` refused or failed (a `✗` line and a `Fix:` line), `2` a question to ask. Never name the data provider.
