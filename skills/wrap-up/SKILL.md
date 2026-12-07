---
name: wrap-up
description: End a work session by saving notes for the next chat. Use when the user says "wrap up", "end of day", "close session", or "save handoff". Use `/wrap-up setup` to add wrap-up notes to a project.
argument-hint: "[setup]"
---

# wrap-up

Notes live in `.wrapup/`: `STATE.md`, `DECISIONS.md`, `ISSUES.md`, `LOG.md`. Formats are in the global wrap-up rule.

## Default (no argument)
1. Catch-up: add anything from this chat the rule missed to `DECISIONS.md` and `ISSUES.md` (create `.wrapup/` if missing).
2. Rewrite `STATE.md` as a handoff: current goal, where things stand, next steps, open questions.
3. Append today's `## YYYY-MM-DD` entry to `LOG.md` with bullets of what got done; if today's `## YYYY-MM-DD` heading already exists, add bullets under it.
4. In `ISSUES.md`, change `## [open]` to `## [fixed]` for issues solved this chat (edit the heading only; keep the body).
5. Trim `STATE.md` to essentials if it has grown.
6. Tell the user: "Safe to close — type /exit." (Claude cannot close the window itself.)

## If the argument is `setup`:
1. Create `.wrapup/` with empty `STATE.md`, `DECISIONS.md`, `ISSUES.md`, `LOG.md` (skip any that exist).
2. Skip if the `## Wrap-up rules for this project` section already exists; otherwise append a `## Wrap-up rules for this project` section to the project's `CLAUDE.md` (create the file if missing) for rules unique to this project; ask the user what to put there, or leave a placeholder line.
