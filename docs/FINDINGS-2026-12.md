# Findings — December 2026 scan

Read-only scan of every branch, done on 2026-12-19. No code was changed; this file is the only change on this branch.

## Scope

| Branch | Head | Notes |
|---|---|---|
| `main` | `d06a7bc0` | wrap-up installer, hook, skill, tests |
| `feat/software-factory` | `d8150297` | 1 commit ahead of `main`: adds the `factory` plugin (44 files) |

Checks run: secret scan (gitleaks, current files and history: no hits), pattern search for personal/company data and
insecure patterns, review of `install.js`, the SessionStart hook and the factory hook templates, GitHub Actions versions,
housekeeping. Tests were not run.

## Summary

| Severity | Count |
|---|---|
| Medium | 1 |
| Low | 5 |

## `main`

| ID | Severity | File | What | Suggested fix |
|---|---|---|---|---|
| WU-1 | Low | `install.js` | `settings.json` and `CLAUDE.md` are rewritten in place (a crash mid-write leaves a truncated file), and `settings.json.bak` is created only the first time, so later installs keep a stale backup. The hook command is built as `node "<path>"`, which breaks if the path contains a `"`. | Write to a temp file and rename; keep a timestamped backup per run; reject or escape `"` in the path. |
| WU-2 | Low | repo root | No `package.json` (no `engines`, no `npm test`) and no CI workflow, so the two test files only run by hand. | Add a minimal `package.json` (`"engines": {"node": ">=18"}`, `"test"` script) and a small Actions workflow that runs the tests. |

## `feat/software-factory`

| ID | Severity | File | What | Suggested fix |
|---|---|---|---|---|
| WU-3 | Medium | `plugins/factory/`, `.claude-plugin/marketplace.json` | The same factory plugin now also lives in its own public repo (`DuseTrive/software-factory`). Two copies will drift, and this marketplace manifest still calls the marketplace `wrap-up`. | Pick one home. If `software-factory` is the home, delete this branch; if not, merge it and archive the other repo. |
| WU-4 | Low | `plugins/factory/templates/ci/factory.yml` | The CI template that gets copied into projects uses `actions/checkout@v4` and `actions/setup-node@v4` by tag (v7 is current). | Use current majors pinned by commit SHA, so every generated project starts pinned. |
| WU-5 | Low | `plugins/factory/templates/hooks/lib.mjs` (`state()`) | Hook state files go to a fixed, predictable path in the shared system temp folder and are written with `writeFileSync`. On a shared machine another user could pre-create that path as a link. | Use a per-user folder (for example under the user's cache dir) created with mode `0700`, or `mkdtemp`. |
| WU-6 | Low | `plugins/factory/templates/hooks/guard-bash.mjs` | The bash guard is a regex deny-list; it can be bypassed (shell variables, `sh -c`, aliases). It is a guardrail, not a control. | Say so in the docs and rely on server-side branch protection for `main`, force-push and merges. |

## Not applicable

No dependencies (no lockfile). `LICENSE` (MIT) and `.gitignore` are present.
