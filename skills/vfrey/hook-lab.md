# Hook lab: try several openers, let the person pick, then make the video

Make the script and the scene first (a series that makes pictures & clips has no scene; `hooks make` says so). Then write `scripts/<idea>.hooks.json`: 2 to 8 hooks (five is good), each `{ "pattern", "hook", "line" }`. `hook` is the on-screen hook, `line` the spoken first line; nothing else changes.

```json
{ "hooks": [
  { "pattern": "question", "hook": "Why do bees dance?", "line": "Why do bees dance before they fly?" }
] }
```

Patterns: `question`, `contrarian`, `number`, `story`, `pain` (`vfrey-script`'s `hooks.md` has an example of each). Use three or more in five hooks.

1. `npx vfrey hooks make scripts/<idea>.json --scene scenes/<idea>`, then give the person the `Watch:` link. A paid voice prints its cost and stops: ask first, then `--yes`.
2. Wait for the pick, made on the Watch page (a request in `.vfrey/requests/` carries the `tick` line) or told to you; then run `npx vfrey hooks pick <lab id> <hook id>`. Never pick for them.
3. The pick writes `hook`, `lines[0]` and `hookId` into the script, nothing else. Run the `tick` line it prints.

`npx vfrey hooks --help`: flags and refusals.
