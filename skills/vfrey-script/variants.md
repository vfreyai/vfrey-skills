# Variants: two or three versions of one idea

For a few hooks, titles or covers of one video ("which opening works better"); each version is its own run, side by side in the desk.

1. Vary one thing: `hook`, `title` or `cover`. Never more than one per set, or nobody can tell what made the difference.
2. Write `scripts/<idea>.json`, copy it to `scripts/<idea>.v2.json` (and `.v3.json`), and change only: `hook` (the `hook` field and `lines[0]`), `title`, or `cover` (a `thumbnail` field, `{ "at": 2, "title": "..." }`, in every script, v1 included).
3. `npx vfrey tick --now --script scripts/<idea>.json --variants hook` (or `title`, `cover`), with `--scene`, `--engine`, `--voice` once for all versions.
4. A copy that differs elsewhere prints `Warning:` with the fields (`lines[3]`) and a Fix (also in `variants.warnings`); it still renders. Fix it unless on purpose.
5. Give one `Watch:` per version; the run page's Variants panel has "Mark favourite" (`npx vfrey desk job favourite --id <run id>` when they tell you).

Vary a real choice (a question against a claim, a number against a story). Do not change one word and call it a variant. Each version is still compared with earlier videos, not with each other. A published variant records its id (`v1`, `v2`, `v3`); views per variant are not shown yet.

## Hook lab

For "which opening is best" read `hook-lab.md`. A version from a lab hook: `hooks pick` writes `hook`, `line` and `hookId`; drop `hookId` for a hook not from the lab.
