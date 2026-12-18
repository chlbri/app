# Test libraries — last report

Generated: 2026-12-15T14:13:18.263Z

Results directory:
`/private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-w7xmH9/test-libs-KhRZPr`

**Summary:** 9 libraries · 7 PASS · 2 PASS_WITH_WARNINGS · 0 FAIL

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
| @bemedev/machines     | PASS | PASS | PASS | PASS | (1)      | PASS_WITH_WARNINGS |

## Warnings

1. `yarn/install` — npmMinimalAgeGate bypassed
   - Applies to: `@bemedev/app-reactjs`, `@bemedev/machines`
   - `preapproved: @types/react`
   - `➤ YN0016: │ @types/react@npm:^19.3.4: All versions satisfying "^19.3.4" are quarantined`
   - `preapproved: @bemedev/codebase`
   - `➤ YN0016: │ @bemedev/codebase@npm:^3.1.0: All versions satisfying "^3.1.0" are quarantined`

## Failures

None.
