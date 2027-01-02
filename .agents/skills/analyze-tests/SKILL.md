---
name: analyze-tests
description:
  Measure the inline length of `test()` candidates to decide whether each should be
  formatted as a **single-line** or **multi-line** test. Use when determining the
  correct format for new or refactored `test()` calls in `*.test.ts` files.
---

# Analyze Tests

Measure the inline length of `test()` candidates to decide whether each should be
formatted as a **single-line** or **multi-line** test.

## Usage

1. Open `analyze_tests.py` in this skill's folder (the skill lives under
   `.agents/skills/analyze-tests/` in a repo, or `~/.agents/skills/analyze-tests/`
   when installed globally).
2. Replace the `tests` list with the candidate inline forms (one string per test,
   written as it would appear on a single line).
3. Adjust `indent` to match the nesting level (4 spaces per `describe` level).
4. Run (using whichever path applies):

```bash
python3 .agents/skills/analyze-tests/analyze_tests.py
```

## Output

Each line shows the total character count, a `SINGLE`/`MULTI` mark, and a preview of
the test string:

```
 69 [SINGLE]: test('#02 => is defined', () => expect(scheduler).toBeDefined(
 89 [MULTI ]: test('#02 => initial status is "idle"', () => expect(scheduler.
```

## Decision rule

| Mark     | Format to use                                                                           |
| -------- | --------------------------------------------------------------------------------------- |
| `SINGLE` | `test('...', () => expect(...));` on one line — no blank line with an adjacent `SINGLE` |
| `MULTI`  | `() => {` block form — exactly one blank line before **and** after                      |

A test is `SINGLE` when `len(indent + inline_form) <= printWidth`. The script detects
`printWidth` from common formatter configs (nearest `vite.config.ts` with
`fmt.printWidth`, `.prettierrc*` / `prettier.config.*`, `biome.json` / `biome.jsonc`)
and falls back to a sensible default (85) when none is found.

## When to use

Run this before editing a test file whenever you need to determine the correct format
for new or refactored `test()` calls. For the blank-line rules this supports, see the
`organize-tests` skill and its `references/conventions.md` (prefer any
project-specific conventions file if the repo defines one).
