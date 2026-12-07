# wrap-up

Chat continuity for [Claude Code](https://claude.com/claude-code). Long chats drift: decisions get forgotten and failed fixes get retried. This keeps a few small notes files up to date so any new chat can pick up where the last one stopped.

## What you get

- **A rule** (added to `~/.claude/CLAUDE.md`) that makes Claude keep `.wrapup/` notes in each project as it works:
  - `STATE.md`: where things stand and what's next (the handoff)
  - `DECISIONS.md`: what was decided and why
  - `ISSUES.md`: problems, what was tried (`✗ failed` / `✓ worked`), fixes
  - `LOG.md`: one entry per day
- **`/wrap-up`**: end-of-day command. Fills in anything missed, rewrites the handoff, adds the day's log entry, then says it's safe to close. `/wrap-up setup` adds project-specific rules to a project's `CLAUDE.md`.
- **A SessionStart hook** that reloads `STATE.md` and the open issues when a chat starts, resumes, or is compacted. It prints nothing in folders without `.wrapup/`.

## Install

Needs Node.js. From this folder:

```
node install.js          # installs into ~/.claude
node install.js <dir>    # or into another Claude config dir
```

It copies the skill and hook, adds the rule block to `CLAUDE.md`, and adds one SessionStart hook to `settings.json` (backed up to `settings.json.bak` first). Safe to re-run. It refuses to write anything if your `settings.json` is invalid JSON or the rule markers in `CLAUDE.md` look damaged.

## Safety notes

The hook only reads regular files inside a real `.wrapup/` folder (no symlinks), caps what it loads, and labels the notes as data, not instructions. Still, don't open an untrusted repo's `.wrapup/` blindly: notes are text Claude reads.

## Tests

```
node test/hook.test.js
node test/install.test.js
```

MIT licensed.
