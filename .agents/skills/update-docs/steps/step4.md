# Step 4 — Summary

Provide a structured summary of everything done during this run.

Start the summary by stating the target package (`PACKAGE_DIR`).

## 1. Files changed

List every file that was modified and one-line reason:

| File       | Change                                   |
| ---------- | ---------------------------------------- |
| `data.ts`  | Add new method                           |
| `index.ts` | export \* from the new file `globals.ts` |

If Step 0 ran, add one row per exported package whose `package.json` `homepage` was
synchronised.

## 2. Commit message

Output a ready-to-paste commit message. **Do not run it** — the user commits
manually.

The commit message must summarise the **actual source changes** that happened since
the last documented version (from the diff collected in Step 2). Do **not** mention
`CHANGELOG.md` or `README.md` — those are documentation artefacts, not meaningful
changes. Format according to the project's Conventional Commits charter.
