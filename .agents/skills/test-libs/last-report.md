# Test libraries — last report

Generated: 2026-12-15T12:53:56.706Z

Results directory:
`/private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-loVW2R/test-libs-gdANAH`

**Summary:** 9 libraries · 8 PASS · 1 PASS_WITH_WARNINGS · 0 FAIL

This file is deleted and rewritten on every `test-libs` run.

| Library               | npm  | yarn | pnpm | bun  | Warnings | Verdict            |
| --------------------- | ---- | ---- | ---- | ---- | -------- | ------------------ |
| @bemedev/app          | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-cli      | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-contract | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-options  | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-reactjs  | PASS | PASS | PASS | PASS | (1)      | PASS_WITH_WARNINGS |
| @bemedev/app-solidjs  | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-valibot  | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-vitest   | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/machines     | PASS | PASS | PASS | PASS | —        | PASS               |

## Warnings

1. `yarn/install` — npmMinimalAgeGate bypassed
   - Applies to: `@bemedev/app-reactjs`
   - `preapproved: @types/react`
   - `➤ YN0016: │ @types/react@npm:^19.3.4: All versions satisfying "^19.3.4" are quarantined`

## Failures

None.
