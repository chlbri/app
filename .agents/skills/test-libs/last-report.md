# Test libraries — last report

Generated: 2026-11-30T17:27:32.025Z

Results directory: `/tmp/test-libs-beta03-aRaR8D`

**Summary:** 10 libraries · 9 PASS · 0 PASS_WITH_WARNINGS · 1 FAIL

This file is deleted and rewritten on every `test-libs` run.

| Library                      | npm  | yarn | pnpm | bun  | Warnings | Verdict |
| ---------------------------- | ---- | ---- | ---- | ---- | -------- | ------- |
| @bemedev/app                 | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-bemedev-plugins | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-cli             | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-contract        | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-options         | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-plugins         | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-reactjs         | PASS | FAIL | PASS | PASS | (1), (2) | FAIL    |
| @bemedev/app-solidjs         | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-valibot         | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-vitest          | PASS | PASS | PASS | PASS | —        | PASS    |

## Warnings

1. `npm/install` — 4 peer warning(s)
   - Applies to: `@bemedev/app-reactjs`
   - `npm warn ERESOLVE overriding peer dependency`
   - `npm warn peer react@"^18.3.1" from @bemedev/react-sync@0.1.1`
   - `npm warn Conflicting peer dependency: react@18.3.1`
   - `npm warn   peer react@"^18.3.1" from @bemedev/react-sync@0.1.1`

2. `pnpm/install` — 1 peer warning(s)
   - Applies to: `@bemedev/app-reactjs`
   - `[WARN] Issues with peer dependencies found. Run "pnpm peers check" to list them.`

## Failures

- `yarn/install` — . import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/tmp/test-libs-beta03-aRaR8D/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — . require -> MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find module '@bemedev/app-reactjs' Require stack:
- /private/tmp/test-libs-beta03-aRaR8D/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — install failed
  - Applies to: `@bemedev/app-reactjs`
- `yarn/install` — package not in node_modules
  - Applies to: `@bemedev/app-reactjs`
