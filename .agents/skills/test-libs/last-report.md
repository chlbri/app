# Test libraries — last report

Generated: 2026-12-04T08:22:15.772Z

Results directory:
`/private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-wgv2uP`

**Summary:** 10 libraries · 9 PASS · 1 PASS_WITH_WARNINGS · 0 FAIL

This file is deleted and rewritten on every `test-libs` run.

| Library                      | npm  | yarn | pnpm | bun  | Warnings | Verdict            |
| ---------------------------- | ---- | ---- | ---- | ---- | -------- | ------------------ |
| @bemedev/app                 | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-bemedev-plugins | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-cli             | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-contract        | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-options         | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-plugins         | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-reactjs         | PASS | PASS | PASS | PASS | (1)      | PASS_WITH_WARNINGS |
| @bemedev/app-solidjs         | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-valibot         | PASS | PASS | PASS | PASS | —        | PASS               |
| @bemedev/app-vitest          | PASS | PASS | PASS | PASS | —        | PASS               |

## Warnings

1. `yarn/install` — npmMinimalAgeGate bypassed
   - Applies to: `@bemedev/app-reactjs`
   - `preapproved: @bemedev/react-sync`
   - `➤ YN0016: │ @bemedev/react-sync@npm:^1.0.2: All versions satisfying "^1.0.2" are quarantined`

## Failures

None.
