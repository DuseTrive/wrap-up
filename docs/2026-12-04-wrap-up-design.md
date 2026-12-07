# Wrap-up: chat continuity — design

## Why
Long chats become unreliable: decisions get forgotten, failed fixes get retried, progress gets lost.
Keep a small set of notes files that Claude updates as it works, so any new chat can pick up cleanly.

## Goals
- Notes update by default while working, with no command needed.
- `/wrap-up` ends the day: writes a summary and a handoff, then says it's safe to close.
- The next chat (or the same chat after compaction) automatically gets the current state.

## Non-goals / anti-goals
- Not a replacement for git history or code comments.
- Must not bloat: if the notes grow so long that reading them costs more than re-explaining, it has failed.
- No noise in folders that have no notes.

## Approaches considered
- **A. Global rule in `~/.claude/CLAUDE.md` + `/wrap-up` skill** — chosen. Set up once, works everywhere.
- **B. Per-project rule** — kept as an add-on: `/wrap-up setup` adds a project section for rules unique to that project.
- **C. Hooks** — kept as an add-on: automatically load the notes at session start and after compaction.

## The design

### Notes files (in each project: `.wrapup/`)
| File | Kind | Content |
|---|---|---|
| `STATE.md` | overwritten | Current goal, where things stand, next steps, open questions. The handoff. Kept short. |
| `DECISIONS.md` | append | `date — decision — why` |
| `ISSUES.md` | append/update | Problem → tried (✗ failed / ✓ worked) → fix. Status open/fixed. |
| `LOG.md` | append | One dated entry per `/wrap-up`: what got done that day. |

### A. Global rule (`~/.claude/CLAUDE.md`, new file)
A short section telling Claude to:
- read `.wrapup/STATE.md` and the open entries in `ISSUES.md` at the start, if they exist;
- append to `DECISIONS.md` / `ISSUES.md` as things happen, and refresh `STATE.md` when the direction changes;
- create `.wrapup/` the first time something worth logging happens (not for quick one-off questions);
- before retrying a fix, check `ISSUES.md` for whether it already failed;
- follow the project's own wrap-up rules in its `CLAUDE.md`, if it has any.

### `/wrap-up` skill (`~/.claude/skills/wrap-up/SKILL.md`)
- Default: catch-up pass (fill in anything the rule missed this chat) → rewrite `STATE.md` as a handoff → append the day's entry to `LOG.md` → mark fixed issues → trim `STATE.md` if it has grown → say "safe to close" (the user types `/exit`; Claude can't close the window itself).
- `/wrap-up setup`: create `.wrapup/` and add a "Wrap-up rules for this project" section to the project's `CLAUDE.md` for project-specific rules (B).

### C. Hook (`~/.claude/settings.json`)
- A `SessionStart` hook (fires on startup, resume, clear and **compact**) that prints `.wrapup/STATE.md` plus the open issues into context when `.wrapup/` exists in the current folder, and does nothing otherwise.
- Skipped for now: a reminder hook that nags to update. Add it if updates are seen getting skipped.

## Calls made by Claude (check these)
- Folder name `.wrapup/` and the four files above.
- Source is kept in this folder (`warp up/`) and installed by copying into `~/.claude/`.
- Hook written as a Git Bash one-liner (Claude Code runs hooks through Git Bash on Windows).
- `DECISIONS.md` and `LOG.md` aren't loaded automatically, only read on demand, to keep startup small.
