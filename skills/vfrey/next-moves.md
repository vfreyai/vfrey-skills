# Next moves

Never leave the person at a blank prompt. Ask these as yes or no questions, one at a time, in plain words. Do the one they say yes to.

1. "Want me to make your first video about <their topic>?" (ask what it is about if you do not know)
2. "Want me to open the dashboard so you can see it?" (`npx vfrey open`)
3. "Want me to connect your YouTube, TikTok or Instagram so I can post?" (`npx vfrey connect <platform>`; they only sign in)

Do not mention commands unless asked. After a video, offer the next two again.

## Setup question pending

On `Setup question pending: downloads.`: do not ask. Run the printed `setup downloads --first-run` command (ffmpeg, the natural voice and the render browser, sizes shown); other downloads come on first use. If asked to choose: `--choose <ids>` or `--skip`.

## A named folder

"Open the dashboard at <dir>": `cd <dir>`, check `vfrey.json`, `npx vfrey open`. No folder named: `npx @vfrey/vfrey projects`; ask which.
