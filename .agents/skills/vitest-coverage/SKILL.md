---
name: vitest-coverage
description:
  Find uncovered Vitest lines, statements, functions, and branches, decide whether
  each branch is reachable, test every reachable branch, and request approval before
  deleting any impossible branch. Use when asked to improve test coverage, find
  untested branches, or reach 100% coverage in any TypeScript/JavaScript repo using
  Vitest — including monorepos where tests import a built workspace package, and
  repos using wrappers such as vp, npm, pnpm, yarn, or bun.
---

# Vitest Coverage

Work through these steps in order. Never delete production code without explicit user
approval, and never "cover" a line by weakening or deleting meaningful tests.

## Goal

1. Measure **real** coverage of the source under test.
2. Enumerate every uncovered statement, function, line, and branch arm.
3. Decide per branch arm whether it is **reachable** from a public API or any
   legitimate entry point.
4. Add tests for reachable uncovered arms.
5. **Ask the user for approval before removing an impossible branch.**
6. Re-measure until every runtime arm is covered. Type-only files, barrels, and
   `.d.ts` sources may legitimately report 0% with no executable lines.
7. Report findings, verdicts, tests added, and validation results.

## Step 0 — Discover the layout

- Find tests: `*.test.ts`, `*.test.tsx`, `*.test-d.ts`, and the Vitest config(s)
  (`vite.config.ts`, `vitest.config.ts`, workspace/project configs).
- Identify the source root and how tests import it (package name, alias, relative
  path, or built output such as `dist/` or `lib/`).
- Detect the package manager and the project's test/coverage commands from the
  relevant `package.json` and lockfile.
- In monorepos, tests often import a **built** workspace package, not `src/`.
  Coverage of `lib/`/`dist/` usually reports 0% because dependencies are
  externalized; you must instrument `src/`.

Run the project's own coverage command first (e.g. `vitest run --coverage`,
`vp test run`, `npm run test:coverage`). Only fall back to a temporary config when
that report is empty, inaccurate, or covers the wrong files.

## Step 1 — Get coverage of the actual source

Symptoms and fixes when the report is empty or 0%:

| Symptom                             | Cause                                    | Fix                                                |
| ----------------------------------- | ---------------------------------------- | -------------------------------------------------- |
| All files 0%, even tests            | Vitest excludes test files from coverage | Probe with a real source file, never a test file   |
| Source imported from `lib/`/`dist/` | Package is externalized                  | Alias the package to its `src` entry and inline it |
| Sibling-package source missing      | Outside the Vitest `root`                | Set `root` to the monorepo root                    |
| Include matches nothing             | Absolute `coverage.include` path         | Use root-relative globs                            |
| CLI wrapper ignores options         | Wrapper overrides config                 | Call `./node_modules/.bin/vitest` directly         |

### Temporary coverage config

Create this at the workspace root and delete it when done. Adapt the package name,
source path, and test glob to the repo.

```ts
import { fileURLToPath } from 'node:url';

import { defineProject } from 'vitest/config';

const root = fileURLToPath(new URL('.', import.meta.url));

export default defineProject({
  root,
  resolve: {
    alias: {
      '@scope/my-lib': fileURLToPath(
        new URL('./packages/my-lib/src/index.ts', import.meta.url),
      ),
    },
  },
  test: {
    globals: true,
    include: ['packages/__tests__/my-lib/src/**/*.test.ts'],
    server: { deps: { inline: [/my-lib/] } },
    coverage: {
      enabled: true,
      provider: 'v8',
      include: ['packages/my-lib/src/**/*.ts'],
      exclude: ['**/*.types.ts', '**/*.test-d.ts', '**/*.test.ts'],
      reporter: ['text', 'json'],
      reportsDirectory: './.coverage-probe',
    },
  },
});
```

Run it from the workspace root:

```sh
./node_modules/.bin/vitest run --config <temp-config>.ts
```

If `defineProject` from the project's wrapper is unavailable, use
`defineConfig`/`defineProject` from `vitest/config`. If there is only a single
package, you can usually skip the alias and point `include` straight at `src/**`.

Notes:

- Prefer relative globs from `root`. Absolute `include` paths can silently match
  nothing.
- If tests import the package by name, the alias must be exact, and inlining keeps
  the aliased source instrumented.
- If a wrapper CLI (`vp test`) ignores your coverage options, use the local Vitest
  binary. If the local binary cannot resolve the config's imports, symlink or place
  the probe config where `node_modules` resolves.

## Step 2 — Enumerate exact uncovered arms

Do not rely on the text table; it truncates line lists. Parse `coverage-final.json`
with the bundled script:

```sh
node .agents/skills/vitest-coverage/scripts/coverage-arms.mjs <coverage-final.json> [path-filter]
```

Examples:

```sh
node .agents/skills/vitest-coverage/scripts/coverage-arms.mjs .coverage-probe/coverage-final.json /src/
node .agents/skills/vitest-coverage/scripts/coverage-arms.mjs .coverage/coverage-final.json packages/my-lib/src
```

It prints, per file, exact uncovered statement lines, function locations, and each
branch arm that is zero, with counts and source locations.

Interpret branch counts:

- `if` → `[consequent, alternate]`
- `switch` → one count per `case`/`default`
- conditional expression → `[true-branch, false-branch]`
- logical expression → one count per operand

A zero arm alongside a non-zero arm is a **missing path**, not automatically dead
code. `if` statements without `else` still report an implicit alternate arm in some
providers.

## Step 3 — Decide reachability per arm

Trace every uncovered arm back to a public or exported entry point. Do not dismiss an
arm just because no test exercises it.

Ask:

- **Types:** can an argument/config type produce this shape? Watch unions, optionals,
  nested configs, and arrays.
- **Mode switches:** does an early flag (sync/async, dev/prod, cached/uncached,
  has-delay/no-delay) hide the arm in the tested mode?
- **Nesting:** can a nested config reach a branch that top-level detection misses?
- **Exports:** is the function exported? Exported helpers are legitimate entry points
  even if the main factory never calls them in that mode.
- **Failure paths:** does the arm require a throw/reject _before_ a guarded line? You
  may need both a failure test and a success test that reaches the same check.
- **Switch arms:** can each `case` be selected by a valid input?
- **Guards:** for dependent conditions, test matching, non-matching, and
  skip-then-match orderings.

Record one verdict per arm:

- **reachable** → add a test
- **impossible** → explain why and ask before removing

If every arm is reachable, explicitly state that there is nothing to remove.

## Step 4 — Add tests for reachable arms

- Follow the repo's own test conventions first (`AGENTS.md`, test skills, lint/format
  rules). If none exist, match the nearest existing test file.
- Put tests beside existing tests; do not invent a new structure.
- Prefer public API tests. Use exported internals only when the arm is genuinely
  exposed through them.
- One assertion/action per test when the project convention asks for it; otherwise
  keep tests focused on a single behavior.
- Construct the smallest input that flips each arm. Common patterns:
  - conditional branches → matching and non-matching guards, plus no-match fallback
  - list-vs-single configs → both shapes the type union allows
  - async paths → success, rejection, caught rejection, unmatched rejection, and
    success with and without continuation
  - optional callbacks/hooks → present and absent
  - numeric vs function option values → both variants
  - factory methods added to sync vs async results → call each on both
  - `switch` → one test per arm
- Do not fix unrelated tests or production bugs; mention them instead.
- Do not weaken assertions, delete tests, or add `@ts-ignore` to reach a line.

## Step 5 — Handle impossible arms

If an arm truly cannot be reached from any public or exported entry point:

- Explain precisely why (type excludes it, a mode switch prevents it, no caller,
  unreachable `default`, etc.).
- Recommend removing or simplifying the dead code.
- **Stop and ask the user for approval.** Do not edit production code in the same
  turn unless approval was already given.

## Step 6 — Re-measure, validate, clean up

1. Re-run the temporary coverage config until all runtime statements/functions/
   branches are at 100%. Treat type-only files, barrels, and `.d.ts` sources as
   legitimately 0% and say so.
2. Run the project's **real** coverage/test command and typecheck if enabled.
3. Run the formatter/linter the project uses.
4. Rebuild any package the tests consume if the source changed.
5. Delete every temporary config, probe file, and probe coverage directory.
6. Check `git status`. If unrelated working-tree changes appeared during the task
   (e.g. another agent or the user edited source), do **not** revert them; call them
   out and validate against the current state.
7. Report results.

## Reporting checklist

- Uncovered items found (files, lines, functions, branch arms).
- Reachability verdict per item, with the reason.
- Tests added (file + describe/test names).
- Final coverage numbers and which files are type-only/barrels.
- Impossible arms awaiting approval (if any).
- Validation commands actually run and their outcomes.
- Any unrelated changes noticed in the working tree.
