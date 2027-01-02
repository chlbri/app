---
name: organize-tests
description:
  Apply and enforce test-organization conventions on every `*.test.ts` file in the
  codebase. Use when adding new tests, refactoring existing tests, or ensuring test
  files conform to project conventions before committing or during code review.
---

# Organize Tests

Apply and enforce test-organization conventions on every `*.test.ts` file in the
codebase.

## Conventions source

The bundled conventions live in `references/conventions.md` in this skill's folder.
Prefer any project-specific conventions file if the repository defines one (e.g.
under `.agents/instructions/`, in `AGENTS.md`, or a similar conventions/instructions
file); otherwise use the bundled `references/conventions.md`.

## Usage

Invoke this skill on any test file (or the whole project) to automatically review and
reformat test files according to the conventions.

1. Identify all `*.test.ts` files in scope.
2. Read and apply every rule from the active conventions file (project-specific if
   present, otherwise `references/conventions.md`).
3. Use the companion skills to assist with formatting decisions:
   - **`analyze-tests`** — determine whether each `test()` call should be formatted
     as single-line or multi-line before editing.
   - **`check-spacing`** — verify blank-line spacing between `test()` calls after
     editing.

## Rules enforced

All rules are defined in the active conventions file (project-specific if present,
otherwise the bundled `references/conventions.md`). This skill acts as the entry
point that applies them in full to the target files.

## When to use

- After adding new tests
- After refactoring existing tests
- Before committing changes to any `*.test.ts` file
- When a code review flags test formatting issues
