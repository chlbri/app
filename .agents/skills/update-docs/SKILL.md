---
name: update-docs
description:
  Update `CHANGELOG.md` and `README.md` after a version upgrade by analyzing recent
  git commits and comparing versions, and sync the `homepage` field of every exported
  package when `homepage.json` changes.
---

# Update Docs

Homepage sync plus four documentation steps to keep `CHANGELOG.md` and `README.md` in
sync after a version bump in `package.json`.

## Required input

Before starting, explicitly define the target package directory.

- Required: `PACKAGE_DIR` (example: `<package-dir>`, for example
  `packages/my-package`)
- The workflow must update docs only in that package:
  - `${PACKAGE_DIR}/CHANGELOG.md`
  - `${PACKAGE_DIR}/README.md`
  - `${PACKAGE_DIR}/package.json`
- If `PACKAGE_DIR` is missing, stop and ask for it.

## Homepage source of truth

- `.agents/skills/update-docs/homepage.json` (next to this `SKILL.md`) holds the
  shared documentation URL.
- When that file changes, [`steps/step0.md`](steps/step0.md) updates the `homepage`
  field of **every exported package** listed in the configured registry. By default
  this is the sibling `../bump-versions/packages.json` when present; otherwise detect
  the exported packages or ask the user which registry to use.
- This is the only write allowed outside `${PACKAGE_DIR}`.

## Flags

| Flag         | Effect                                                               |
| ------------ | -------------------------------------------------------------------- |
| `--force`    | Continue to Step 3 even when no meaningful changes are detected      |
| `--readme`   | In Step 3, deeply analyse all diffs and consider README improvements |
| `--no-tests` | Skip running automated tests during the verification phase           |

## Format Rules

| Field             | Format                                                  |
| ----------------- | ------------------------------------------------------- |
| Date              | `DD/MM/YYYY` (European format)                          |
| Time              | `HH:MM` (24-hour, use current time)                     |
| Commit messages   | English                                                 |
| CHANGELOG entries | French allowed                                          |
| Action verbs      | `Add`, `Fix`, `Remove`, `Update`, `Enhance`, `Refactor` |

## When to use

- After bumping the version in `package.json`
- Before publishing a new release
- When a reviewer requests updated documentation for a new version

## Workflow

Start at → [`steps/step0.md`](steps/step0.md)

## NB

README and CHANGELOG should always BE in ENGLISH, NO OTHER LANGUAGE, even if the
project is primarily in another language.
