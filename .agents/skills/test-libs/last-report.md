# Test libraries — last report

Generated: 2026-12-04T07:57:47.264Z

Results directory:
`/private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-wgv2uP`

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
| @bemedev/app-reactjs         | PASS | FAIL | PASS | PASS | —        | FAIL    |
| @bemedev/app-solidjs         | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-valibot         | PASS | PASS | PASS | PASS | —        | PASS    |
| @bemedev/app-vitest          | PASS | PASS | PASS | PASS | —        | PASS    |

## Warnings

None.

## Failures

- `yarn/install` — . import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — ./effect import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — ./useCan import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — ./useIsInside import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — ./useService import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — ./useState import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — ./wrap import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — ./Wrapper import -> ERR_MODULE_NOT_FOUND
  - Applies to: `@bemedev/app-reactjs`
  - `Cannot find package '@bemedev/app-reactjs' imported from /private/var/folders/pw/yvkswj892l9cmc1dt43f111m0000gn/T/zed-agent-terminal-h0ogNs/test-libs-reactjs-HDpC6v/bemedev-app-reactjs/work/yarn/check.mjs`
- `yarn/install` — install failed
  - Applies to: `@bemedev/app-reactjs`
  - `➤ YN0000: · Yarn 4.19.0`
  - `➤ YN0000: ┌ Resolution step`
  - `➤ YN0016: │ @bemedev/react-sync@npm:^1.0.2: All versions satisfying "^1.0.2" are quarantined`
- `yarn/install` — package not in node_modules
  - Applies to: `@bemedev/app-reactjs`
