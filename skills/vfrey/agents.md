# How each coding agent loads this skill

Read this when the skill is not showing up, or when the agent you run in differs from Claude Code. Back to `SKILL.md`.

The skill is plain Agent Skills files. It never needs a particular tool name. "Run" is your shell tool, "read" your file tool, "ask" means ask the person and wait. If your agent has no way to ask (a headless or one-shot run), stop and say what you would do instead of guessing.

| Agent | Where the skill lives | After installing |
| --- | --- | --- |
| Claude Code | `.claude/skills/vfrey/` (project) or `~/.claude/skills/vfrey/`; or the plugin `vfrey@vfrey` | Restart Claude Code. Plugin skills are namespaced as `vfrey:vfrey`. |
| Codex | `.agents/skills/vfrey/` (project) or `~/.agents/skills/vfrey/`; or the plugin `vfrey@vfrey` | Codex picks up skills live; a plugin needs `codex plugin add`. |
| Cursor | `.agents/skills/vfrey/` (project) or `~/.agents/skills/vfrey/` (Cursor also reads `.cursor/skills/`); or a plugin in `~/.cursor/plugins/local/vfrey` | Restart Cursor, or run Developer: Reload Window. |
| Gemini CLI | `.agents/skills/vfrey/` (project) or `~/.agents/skills/vfrey/` (the alias of `.gemini/skills/`); or the extension `vfrey` | Run `/skills reload` in Gemini CLI; an extension needs a restart. |
| Grok | `.agents/skills/vfrey/` (project) or `~/.agents/skills/vfrey/` (Grok also reads `.grok/skills/`) | Grok picks it up live. |
| Antigravity | `.agents/skills/vfrey/` (project) or `~/.gemini/config/skills/vfrey/` | Start a new conversation; in the CLI (`agy`) run `/skills reload`. |
| Kiro | `.kiro/skills/vfrey/` (project, a link to the `.agents/skills` copy) or `~/.kiro/skills/vfrey/` | Start a new session. |
| Cline | `.cline/skills/vfrey/` (project, a link) or `~/.cline/skills/vfrey/` | Cline picks it up by itself. |
| Continue | `.continue/skills/vfrey/` (project, a link) or `~/.continue/skills/vfrey/` | Restart Continue or `cn`. |
| Qwen Code, Junie, Augment (Auggie), GitHub Copilot, Roo Code, Kilo Code, OpenCode, goose, Amp, Zed, Crush, Factory Droid, Warp, Devin (Windsurf) | `.agents/skills/vfrey/` (project) or `~/.agents/skills/vfrey/` | Start a new session (Copilot CLI: `/skills reload`; Kilo Code: `/reload`; Qwen Code and Zed pick it up live). |

A project keeps one real copy in `.agents/skills/`; Claude Code, Kiro, Cline and Continue get a link in their own folder (or the copy, when one of them is the only agent). The agents are `agents` in `vfrey.json`: `npx vfrey agents` shows them, `npx vfrey agents add <agent>` or `remove <agent>` changes them, `npx vfrey agents clean` removes vfrey's unedited copies from folders no picked agent reads. Outside a project `npx vfrey skill install --agent <agent|all>` installs into your home folder (`npx vfrey skill --help` lists the names); `npx vfrey skill uninstall` removes it. `npx vfrey doctor` names the project's agents and an outdated copy.

## Differences that matter

- Test that the skill loads with a plain request ("make a video about X").
- A render takes minutes and `tick` returns only when it is done. Claude Code and similar shells move a call over 2 to 3 minutes to the background (raising `timeout` does not stop it) and you then sit idle: add `--detach` to the `tick` (it returns at once), then run `npx vfrey wait <id>`, which returns within 80 s each time: exit 0 is done, 1 failed or stopped (a `Fix:` line), 75 still running (run it again). Never use `Monitor` or a long `sleep`, and never start a second copy. Never start the dashboard any way but `npx vfrey open`.
- Only the "Made by your agent" engine (`agent-video.md`) needs your own image or video tools; without them, say so and offer another engine.
- Chat apps (claude.ai, ChatGPT) cannot run vfrey's commands on the person's computer, even where they can run code in their own sandbox; they use the MCP server, which has research tools and does not make videos (`SKILL.md`, last paragraph).
- Gemini CLI unpaid-tier and Google One users moved to Antigravity on 18 June 2026. If the person is on Antigravity, install with `npx vfrey skill install --agent antigravity` (or `npx vfrey agents add antigravity` in a project) and check it loads.
