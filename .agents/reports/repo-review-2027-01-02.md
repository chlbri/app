# Repository review — incoherences and improvements

- **Date**: 2026-01-02
- **Branch / HEAD**: `beta` @ `b0f29c6c`
- **Scope**: whole workspace (`packages/`, `apps/`, `docs/tan-react`, root config,
  `.github`, `.agents`, tracked tooling files)
- **Method**: read-only static inspection only (`no-touch` policy). No tests, builds,
  formatters or size checks were run, because several of them write to `.coverage/`,
  `lib/` or source files. Export paths were checked against the already-present
  `lib/` folders.

---

## Executive summary

The codebase is generally coherent at the package/export level (all declared `main` /
`types` / `exports` / `bin` targets resolve to existing built files), but there are
several documentation and configuration drifts around:

1. **How many packages are published** — the repo says 7, 8, 9 and 10 in different
   places, and `@bemedev/machines` / `@bemedev/app-options` are missing from some
   sources of truth.
2. **The CLI entry point documented in `packages/app/README.md`** — it documents
   `npx @bemedev/app generate`, while the binary is `app-cli` from
   `@bemedev/app-cli`.
3. **Test coverage gaps in CI** — `docs/tan-react` tests are not registered in the
   root Vitest projects, and the `test:only` cache inputs omit `packages/*/src/**`
   (where several package tests live).
4. **Packaging metadata** — `@bemedev/app-solidjs` has no `exports` field,
   `@bemedev/app-contract` bundles a devDependency, `@bemedev/app-utils-bemedev` is
   publishable despite being documented as internal, and `@bemedev/app-vitest`
   declares a `require` condition pointing at an ESM build.
5. **Stale generated / personal files tracked in git** — `.tmp-debug.mjs`,
   `packages/machines/.codebase.json`, personal absolute paths in `.vscode`, stale
   `GEMINI.md`, generated TanStack `AGENTS.md`, and the unused
   `experimental/types.ts` with a typo.
6. **Risk in the Husky hook** — `commit-msg` runs a full CI (`pnpm run ci`), stages
   everything, then launches a background amend loop.

---

## 1. Package inventory and documentation coherence

### 1.1 Contradictory “number of published libraries” (high impact, docs)

The following statements disagree with each other and with the actual workspace:

| Location                                                              | Statement                                                                                                                             | Actual mismatch                                                                                                                             |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md:8`, `README.md:12-22`                                      | “eight published libraries”, “## The 8 libraries”                                                                                     | The table only lists **7** packages: it omits `@bemedev/app-options`. `@bemedev/machines` is also published by the workflow but absent.     |
| `README.md:103-105`                                                   | `packages/` — “the ten published libraries, plus `interval3`, `utils/` and `__tests__/`”                                              | Self-contradictory (ten _plus_ interval3/utils) and conflicts with the “eight” above.                                                       |
| `docs/tan-react/markdown/how-it-works.en.md:84-100`                   | “The eight published libraries”, lists 8 (including `app-options`) and says `interval3` and `app-utils-bemedev` are **not** published | This matches the workflow except for `@bemedev/machines`, which the workflow does publish.                                                  |
| `docs/tan-react/markdown/README.en.md:32`                             | “the 10 libraries”                                                                                                                    | Conflicts with “eight published” in the same folder.                                                                                        |
| `docs/tan-react/README.md:16`                                         | “the ten published libraries”                                                                                                         | Conflicts with root README and `how-it-works`.                                                                                              |
| `docs/tan-react/src/routes/(home)/-i18n/home.i18n.ts:79,189`          | “Eight published libraries, three layers”                                                                                             | Conflicts with quiz and docs README.                                                                                                        |
| `docs/tan-react/src/routes/quiz/-i18n/quiz-questions.i18n.ts:963-967` | `answer: 'Eight'`, but `why: 'The family ships ten published libraries: ... interval3 and shared helpers.'`                           | Self-contradiction inside one question; also calls interval3/helpers “published”, contradicting README.                                     |
| `docs/tan-react/src/routes/(home)/-data.ts:51-109`                    | Family map lists 10 packages                                                                                                          | Omits `@bemedev/machines`, even though `docs/tan-react/package.json` depends on `@bemedev/machines` and the site has a `/machines` gallery. |

**Reality check** (from `package.json` + `.github/workflows/publish-NPM.yml`):

- Published by `publish-NPM.yml`: `app`, `vitest`, `solidjs`, `reactjs`, `cli`,
  `valibot`, `contract`, `options`, `machines` → **9 packages**.
- `interval3` has `publishConfig.access: public` but is not in the publish workflow;
  the docs describe it as internal/bundled into `@bemedev/app`.
- `packages/utils/bemedev` has `"private": false`, no `publishConfig`, and no
  `exports` / `description`; README describes it as internal.
- `packages/machines` is a real published package with a `bin`, 21 machine subpaths,
  its own README and CHANGELOG, but is absent from root `README.md` (table, mermaid
  diagram, layout section) and from the docs family map.

**Recommendation**: pick one canonical list (probably 9 published: app, contract,
options, cli, reactjs, solidjs, valibot, vitest, machines; plus 2 internal:
interval3, utils) and generate/update all references from it. At minimum align
`README.md`, `docs/tan-react/README.md`, `docs/tan-react/markdown/*`, home i18n, quiz
answer/explanation, and the mermaid diagram.

### 1.2 `README.md` omissions

- Library table (`README.md:16-22`) omits `@bemedev/app-options` and
  `@bemedev/machines`.
- Mermaid dependency graph omits `@bemedev/machines`.
- `apps/` description (`README.md:105`) lists `reactjs`, `solidjs`, `graph-app`, but
  omits `apps/editor`; `docs/tan-react` is also not mentioned in the layout section.
- `README.md` describes `@bemedev/app-utils-bemedev` and `@bemedev/interval3` as not
  published, but application package metadata does not enforce that (see §3).

### 1.3 `packages/app/README.md` documents the wrong CLI

- `packages/app/README.md:1624` says `@bemedev/app` ships a CLI; it does not
  (`packages/app/package.json` has no `bin`).
- Lines 1640-1648, 1685-1715, 2104-2106 all show `npx @bemedev/app generate` /
  `watch`, and `npm install -g @bemedev/app` + `app generate`.
- The actual binary is `app-cli` defined in `packages/cli/package.json`
  (`"bin": { "app-cli": "lib/bin.js" }`), and `packages/cli/README.md` correctly
  documents `npx app-cli`.
- `pnpm run generate:watch` appears as a script example, but no workspace package
  defines that script (`packages/machines` defines `generate`, others do not).

**Recommendation**: replace `@bemedev/app` CLI examples with `@bemedev/app-cli` /
`app-cli`, and either add the `generate` / `generate:watch` scripts to the
appropriate packages or label them as user-project scripts.

### 1.4 Docs site routes/README drift

- `docs/tan-react/README.md:14-17` only describes `/` and `/q-a`, while the app
  actually serves `/docs`, `/docs/machines`, `/machines`, `/q-a`, and `/quiz`
  (`docs/tan-react/src/routes/**`).
- It says “ten published libraries” (conflicts with home page “Eight”).
- `docs/tan-react/src/routes/machines/-data.ts:26` comment says “twenty example
  machines”; the docs have 20 machine routes, while `packages/machines` exposes
  **21** machines. `quiz` exists in `packages/machines/src/machines/quiz` and
  `packages/machines/package.json` but has no docs route, no i18n page and no
  `-data.ts` entry.
- `.agents/skills/create-machine/SKILL.md:7` still mentions “the 20-machine
  conventions”.

**Recommendation**: add the `quiz` page (or intentionally document why it is
omitted), update counts to a single source (`MACHINES` length / generated metadata),
and update the docs README page table.

### 1.5 Stale assistant / contributor documentation

- `AGENTS.md:259-269`: the “Context: Enhanced Dependency State Management” section
  belongs to a different feature/project (`002-spec-validate-bullet`,
  cmd-ts/execa/semver-driven dependency state manager). It also states
  `TypeScript 5.x with Node.js >= 22`, while this repo requires Node `>=24` and
  catalog TypeScript `^7.1.2`.
- `AGENTS.md:161-166,259-260` references `.github/vsix.commit-message-editor.json`
  and `.github/commit-message-editor.md`, which do not exist in the repo.
- `.github/instructions/copilot.instructions.md` is a French duplicate of the root
  English commit charter. Two diverging copies will drift.
- `packages/app/GEMINI.md` is stale: it references `pnpm run build`, `lint`, `fmt`,
  `test:ui`, `test:no-type`, `lint:watch`, `generate` / `generate:watch` (none exist
  in `packages/app/package.json`), `npx app-ts` (renamed to `@bemedev/app`), and a
  `src/__tests__` folder that does not exist in that package.
- `apps/reactjs/README.md` is default TanStack Start boilerplate (“Welcome to your
  new TanStack Start app!”, `src/routes/demo/`, `pnpm dev`); `apps/reactjs/AGENTS.md`
  is a large auto-generated TanStack Intent file not specific to this repo.
  `apps/solidjs` and `apps/graph-app` have no README.

**Recommendation**: remove/replace the stale feature context in `AGENTS.md`; keep one
commit-charter file and reference it; delete or regenerate `GEMINI.md`; replace demo
READMEs with short project-specific ones; decide whether `AGENTS.md` in
`apps/reactjs` should be generated/ignored.

---

## 2. Package metadata and exports

### 2.1 `@bemedev/app-solidjs` has no `exports` field (medium/high)

`packages/solidjs/package.json` only declares `main` / `module` / `types` and
`files: ["lib", "public"]` (no `public/` directory exists). Unlike
`@bemedev/app-reactjs`, which exposes `./useService`, `./useState`, etc., SolidJS
built subpath files (`lib/createService.js`, `lib/createState.js`, …) are not
importable through the package API. It also lacks `sideEffects: false`, present on
several siblings. Its description still names `@bemedev/app-ts`.

**Recommendation**: add an `exports` map mirroring the built files (`"."`,
`./createService`, `./createState`, `./createCan`, `./createIsInside`, `./types`),
drop the nonexistent `public` entry, add `sideEffects: false`, and update the
description to `@bemedev/app`.

### 2.2 `@bemedev/app-vitest` `require` condition points to ESM (medium)

`packages/vitest/package.json:29-35`:

```json
"require": "./lib/index.js",
"import": "./lib/index.js",
```

The package is `"type": "module"` and there is only one ESM build. A CJS consumer
requiring it will fail. Either remove the `require` condition or add a proper CJS
build.

### 2.3 `@bemedev/app-contract` bundles a dependency that is not in `dependencies` (medium)

`packages/contract/package.json:81-88` declares:

```json
"dependencies": { "@bemedev/typings": "catalog:" },
"bundleDependencies": ["@bemedev/app-utils-bemedev"],
"devDependencies": { "@bemedev/app-utils-bemedev": "workspace:^", ... }
```

`bundleDependencies` normally requires the entry to also be in `dependencies`. The
built `lib/bemedev.js` does embed `lib/utils/bemedev/lib/...`, so the packing works
today via the dev-utils pack config, but the published metadata is inconsistent. Move
`@bemedev/app-utils-bemedev` to `dependencies` (or switch to an explicit bundling
mechanism that does not rely on `bundleDependencies`).

### 2.4 `@bemedev/app-utils-bemedev` is publishable despite being documented as internal (medium)

`packages/utils/bemedev/package.json`:

- `"private": false` (explicitly publishable),
- no `description`, `exports`, `homepage`, `publishConfig`,
- version `0.2.0` while the rest of the family is `5.0.0-beta`.

README (`README.md:30-32`) calls it an internal package “not published on their own”.
Either set `"private": true` (if it is only bundled) or complete its package metadata
and publish configuration.

### 2.5 `@bemedev/interval3` metadata and publication story are inconsistent (medium)

- `packages/interval3/package.json` has `publishConfig.access: public`,
  `sideEffects: false`, its own CHANGELOG/README, and version `1.0.0`, yet it is not
  published by `.github/workflows/publish-NPM.yml`.
- Its only external import is a type-only `Fn` from `@bemedev/app-contract/bemedev`,
  but `@bemedev/app-contract` is declared as a **peerDependency** (and no
  devDependency). This couples a generic timer library to the contract package for
  one type helper; consider declaring the type locally or keeping the peer if
  intentional.
- `packages/interval3/vite.config.ts` lists `@bemedev/sleep` as an external, but
  `packages/interval3/src` never imports `sleep` and the package does not depend on
  it. Remove the stale external.
- Root README calls it “not published on their own”, yet the package is bundled into
  `@bemedev/app` via `bundleDependencies`; its `publishConfig` suggests it may also
  be published separately. Document the intended strategy.

### 2.6 Declared dependencies vs actual imports

- `packages/cli/src/cli.test.ts:73` imports `type` from `@bemedev/typings`, but
  `@bemedev/typings` is not declared in `packages/cli/package.json` (neither
  dependency nor devDependency). It currently resolves through hoisting; declare it
  to make the package self-contained.
- `packages/machines/package.json` lists `@bemedev/app-contract` and
  `@bemedev/app-options` as peers (and app/devDeps), but `packages/machines/src` only
  references `@bemedev/app-contract` in the generated `app.gen.ts` augmentation and
  never imports `@bemedev/app-options`. Re-check whether those peers are needed; if
  not, remove them (and the README peer note).
- `@bemedev/app` has unused devDependencies (`@bemedev/rx-pausable`,
  `@bemedev/sequence`, `is-online`, `zx` — no references in `packages/app/src`; some
  may be test-only, but `is-online` / `zx` had no repo-wide references in the scan).
  `reactjs` / `solidjs` / `valibot` / `vitest` also declare some unused
  devDependencies (e.g. `@bemedev/app-vitest` and `sleep` in binding packages,
  `@bemedev/app-cli` in valibot). Tidy these to reduce install cost and noise.
- `apps/reactjs` still depends on and imports `@bemedev/interval2`
  (`apps/reactjs/package.json:46`, `src/machines/counter.fixtures.ts:2`). The
  workspace now ships `@bemedev/interval3`; migrate the fixture to `createInterval`
  from `@bemedev/interval3` and remove `interval2` from the catalog when nothing else
  uses it.
- `packages/app` `files` includes `"public"` but no `packages/app/public` exists;
  same for `packages/reactjs` and `packages/solidjs` (`files: ["lib", "public"]`).

### 2.7 Package metadata style inconsistencies (low)

- `packages/cli` and `packages/vitest` use `"private": false` (redundant), while
  others omit it; some packages omit `publishConfig`, `maintainers`, `contributors`,
  `keywords`, `homepage` (e.g. `packages/utils/bemedev`, `packages/cli` lacks
  `publishConfig`).
- Scripts are almost uniform, except `@bemedev/machines` (`build`, `generate`),
  `contract`/`options`/`machines` (`publish:first`), and root-level scripts. Fine,
  but worth documenting the shared script contract if automation depends on it.
- `packages/solidjs/package.json:4` description references `@bemedev/app-ts`;
  `packages/app/package.json` description (“A reprogramming method to code better”)
  differs from the root description (“A new Way of programming”) and the README. Pick
  a consistent publication description.

---

## 3. Build, test, lint and CI configuration

### 3.1 `docs/tan-react` tests are not part of the root test run (high)

`vite.config.ts:265-279` lists explicit Vitest projects:

- `packages/__tests__/{contract,options,utilities,core,helpers,valibot}`
- `packages/{cli,contract,interval3,machines,options}`
- `apps/{reactjs,solidjs}`

Missing: `docs/tan-react/vite.config.ts`, even though `docs/tan-react/src/__tests__/`
contains 4 test files (`examples.test.ts`, `guide.test.ts`, `highlight.test.ts`,
`machines.test.ts`) and the docs config defines a `test` block
(`environment: 'jsdom'`). Running `vp test` from the root therefore never runs the
docs tests. This is likely why the machine gallery drifted (missing `quiz`).

Also missing from the projects list: no project for `apps/editor` (no tests
currently), and no project for `packages/utils/bemedev` (no tests). Consider
documenting intentional exclusions.

**Recommendation**: add `'docs/tan-react/vite.config.ts'` to `projects` (and ensure
its `test` config is compatible with the root setup), or extract docs tests into a
package-level config included by root.

### 3.2 Root `test:only` task cache inputs miss test sources (high)

`vite.config.ts:173-185`:

```ts
input: [
  '**/vitest.setup.ts',
  '**/vite.config.ts',
  'packages/__tests__/*/src/**/*.ts',
  'apps/*/src/**/*.ts',
  'apps/*/vite.config.ts',
  'packages/*/lib/**',
  'packages/utils/*/lib/**',
  '!**/.DS_Store',
  'packages/plugins/*/lib/**',
  '!**/*.gen.ts',
];
```

Tests living in `packages/*/src` (e.g. `packages/cli/src/**/*.test.ts`,
`packages/machines/src/scripts/helpers.test.ts`, `packages/contract/src/**`,
`packages/interval3/src/*.test.ts`) and `docs/tan-react/src/**` are **not** inputs.
Editing those tests may leave the Vite Task cache hit, returning stale results. Add
`'packages/*/src/**'` (or `'packages/**/src/**'`) and `'docs/tan-react/src/**'`.

### 3.3 Stale `packages/plugins/*` globs (low/medium)

There is no `packages/plugins` directory, but it is referenced in:

- `vite.config.ts:183` and `:201` (task cache inputs),
- `.size-limit.ts:14-15`.

Also `vite.config.ts:49` ignores `'**/libs/bemedev/*'` (only one path segment deep),
while the vendored utils live under `packages/utils/bemedev/src/libs/bemedev/**`
(several levels). If the intent was to exclude that vendored folder from lint, use
`'**/libs/bemedev/**'`. Clean up or add the missing directory if it is planned.

### 3.4 `allowOnly: true` in three test projects (medium)

`packages/__tests__/core/vite.config.ts:10`,
`packages/__tests__/helpers/vite.config.ts:10`, and
`packages/__tests__/valibot/vite.config.ts:21` set `allowOnly: true`. No committed
`.only(` / `.skip(` calls were found at review time, but this setting allows a future
`.only` to silently skip the rest of the suite in CI. Prefer `allowOnly: false`
(default) in CI configs, or enforce no `.only` via lint.

### 3.5 Stale path aliases and divergent tsconfigs (medium)

- `packages/app/tsconfig.json:8,13,28`: `#fixtures -> ./src/fixtures/index.ts`,
  `#children -> ./src/children/index.ts`, and `#config -> ./src/config/index.ts`
  point to directories that do not exist in `packages/app/src`. Remove them.
- `packages/valibot/tsconfig.json:6` defines `#tester -> ./src/constructTests.ts`,
  which does not exist in valibot (copy-paste from `packages/vitest`). It is unused;
  remove it. `packages/vitest/tsconfig.json:6` also defines `#tester`, but `grep`
  found no `#tester` usage in either package; remove or use it.
- `packages/cli/tsconfig.json` does not extend the root tsconfig and diverges:
  `jsx: preserve`, `types: ["vitest/globals", "node"]` instead of
  `["vite-plus/test/globals", "node"]`, `noImplicitAny: true`,
  `noErrorTruncation: false`, standalone options. Align it with the shared root
  config unless there is a deliberate reason.

### 3.6 CI / publish workflow observations

- `.github/workflows/ci.yml:12-16` uses
  `branches-ignore: [master, main, canary, beta]`, while `publish-NPM.yml` publishes
  on push to those same branches (`beta`, `canary`, `main`, `master`). If CI is
  expected before publishing on those branches, this is a blind spot: pushes to
  `beta` publish without the `ci-vp` workflow running. Confirm this is intentional.
- `.github/workflows/publish-NPM.yml:62` comments refer to
  `hoistingLimits: workspaces`, while `pnpm-workspace.yaml` sets
  `nodeLinker: hoisted`. Update the comment (or config) so future maintainers are not
  misled.
- `publish-NPM.yml` publishes 9 packages but not `interval3` (bundled into `app`) nor
  `utils/bemedev` (bundled into `contract`). Align package metadata and docs with
  that decision (see §1.1, §2.5).
- `.size-limit.ts` explicitly filters out
  `packages/app/lib/interpreter/interpreter.js` from checks, which effectively
  exempts the largest core module from size budgets. Add a separate, explicit limit
  for it rather than excluding it, or document the exception next to the filter.
- `size-limit` globs also include `packages/plugins/*` (see §3.3).
- Root `package.json` mixes `pnpm` (`rm`, `up`, `ci:admin`, `ci:admin:off`) and `vp`
  commands; fine if intentional, but document the supported entry points in README
  (currently README mentions `vp install`, `vp run pretest`, `vp test`, `vp check`,
  `vp run ci`; it omits `ci:admin` / `ci:offline` behavior).

### 3.7 Test config naming consistency (low)

- `packages/__tests__/options/vite.config.ts` and
  `packages/__tests__/helpers/vite.config.ts` do not set `name`, while `contract`,
  `utilities`, `core`, `valibot` do. `utilities` sets `name: 'utilities'`; the empty
  leftover directory `packages/__tests__/utility` (only `node_modules`) remains from
  an older name. Remove the leftover directory.

---

## 4. Repository hygiene / tracked artifacts

### 4.1 Tracked debug and generated files (medium)

- `.tmp-debug.mjs` is tracked at the repo root (a `ts-morph` debugging script with a
  hardcoded `apps/editor/src/machine/editor.machine.ts` path and console debugging).
  Remove it or move it under a documented scripts folder if genuinely useful.
- `packages/machines/.codebase.json` (~219 KB) is **tracked** in git. It is the
  output of the `codegen` task in `packages/machines/vite.config.ts`
  (`output: ['.codebase.json']`) and is regenerated. It should be ignored (add
  `.codebase.json` to `.gitignore`) and untracked, unless it is intentionally
  committed as a generated artifact (then document why).
- `experimental/types.ts` is tracked, unused (only `vite.config.ts:251` covers it in
  coverage exclude), and contains a typo: `emotters: Helper` (should be `emitters`)
  at `experimental/types.ts:17`. Delete the folder or move it into a real package.
- `.agents/docs/PLAN-editeur-canvas-machines.fr.md` and
  `.agents/docs/TEMP-reactflow-basics.md` are tracked temporary/planning documents
  (French and English); decide whether they belong in the repo or should be
  local-only, and at least mark/clean temp files.
- `.ruff_cache/` exists in the working tree (Python tooling residue) and is not
  listed in `.gitignore`; add it or remove it. `.coverage/` and `.DS_Store` are
  already ignored.
- `.agents/skills/analyze-tests/analyze_tests.py` and statechart generator are the
  only Python tooling; ensuring `.ruff_cache` is ignored from the root is cleaner.

### 4.2 Personal machine paths in committed editor settings (medium/low)

- `.vscode/settings.json:3` contains a Windows absolute path
  (`c:\Users\DELL PRECISION 5560\...continue...json`).
- `.vscode/settings.json:6` contains `file:///Users/bri/.../pnpm-workspace.yaml`.
- `.vscode/settings.json:17,21` contains `/Users/bri/...` patterns, including a stale
  `/vitest` directory that does not exist (the package is `packages/vitest`; later
  entries also reference `packages/vitest`).
- `packages/app/.vscode/settings.json:21` contains
  `/Users/chlbri/Documents/github/NODE JS/Librairies bemedev/app-ts` and stale
  `/workspaces/app/...` paths.

**Recommendation**: move machine-specific allowlists to local/untracked settings, or
use workspace-relative patterns; remove stale paths.

### 4.3 Husky hook behavior (medium/high risk)

`.husky/commit-msg` on every commit:

1. runs `pnpm run ci` (install, build, lint, test, coverage, size, **`vp fmt`**),
2. runs `git add .` (stages any files produced by formatting/generation),
3. launches a background loop that waits for the index lock and repeatedly
   `git commit --amend --no-edit --no-verify` + `pnpm run ci` until the tree is
   clean.

Risks: commits can silently include unrelated generated/formatted changes; the hook
runs the full CI pipeline (very slow) for every commit; the commit message itself is
not validated against the Charter (contrary to `AGENTS.md` “Automatic Checks”);
`_NO_CI` is the only escape hatch. Also `vim`/editors or rebase flows can trigger
surprising amends.

**Recommendation**: split into a fast pre-commit (format/lint staged files) and a
pre-push/CI job for tests; replace the amend loop with a deterministic `vp fmt` +
status check that fails if files change; validate conventional commit format in
`commit-msg`.

### 4.4 Personal/non-repo pollution in lock/cache areas

- `packages/machines/lib/node_modules`, `apps/*/node_modules/.ignored_*`, `.vitest/`
  temp caches are present locally (ignored/untracked) — expected for a working tree,
  just verify CI uses clean installs.
- `apps/reactjs/node_modules/.ignored_*` and `apps/solidjs/node_modules/.ignored_*`
  contain large leftovers from earlier test installs; no action needed beyond clean
  CI.

---

## 5. Code-level findings (small, high-signal)

### 5.1 Debug logging and hook bug in `useWindowWidth` (low/medium)

`apps/reactjs/src/ui/hooks/useWindowWidth.ts`:

- `console.log(width)` runs on every mount,
- the hook initializes from `window.innerWidth` but the resize handler reads
  `window.outerWidth`; the two values differ (browser chrome) and update
  inconsistently,
- the effect dependency array is `[]` while `width` is logged (exhaustive-deps
  issue),
- the hook has no consumer in `apps/reactjs/src` (`grep` found only its definition).

**Recommendation**: remove or fix (`window.innerWidth`, cleanup, no log); delete if
unused.

### 5.2 Console logging in core

- `packages/app/src/interpreter/interpreter.ts:1043,1061` logs warnings via
  `console.log`; a library printing to stdout in non-strict mode may be surprising.
  Consider a configurable logger or `console.warn` with a documented `mode` option
  (verify tests expecting output).
- `packages/options/src/plugins/internal/nothing.ts:13` logs in test mode
  (`IS_TEST()`) — likely intentional placeholder, but worth confirming it is not
  noisy in test runs.

### 5.3 `console.log` in docs data snippet

`docs/tan-react/src/routes/(home)/-data.ts:152-154` contains
`console.log(service.value)` inside a documentation code string (likely intentional
sample text). No action unless it is emitted at runtime; verify it is a string
literal, not executed code.

### 5.4 Package `@bemedev/machines` generated registry

- `packages/machines/src/machines/app.gen.ts` is generated and tracked (expected for
  ambient types); ensure regeneration is deterministic and documented.
  `packages/machines/package.json` `generate` script calls
  `node ../../packages/cli/lib/bin.js` directly, which assumes
  `packages/cli/lib/bin.js` has been built; the `codegen` Vite task depends on
  `pretest`? It does not appear to declare a dependency on `@bemedev/app-cli#pretest`
  (contrast `packages/__tests__/*/vite.config.ts` `generate:lib` tasks which do).
  Building `packages/machines` from a clean checkout may fail unless the CLI was
  built first. Add a `dependsOn` for `@bemedev/app-cli#pretest` or use the workspace
  binary via `vpx app-cli`.

---

## 6. Things verified as currently OK

- All `main`, `module`, `types`, `bin`, and `exports` paths in
  `packages/*/package.json` resolve to existing files under each package's built
  `lib/` at review time (script check passed for all 11 package manifests).
- No committed `.only(` or `.skip(` calls found across `*.test.ts` / `*.test.tsx`
  (despite `allowOnly: true` in three configs).
- The 20 documented machine pages match the 20 catalog entries in
  `docs/tan-react/src/routes/machines`; only `quiz` is missing from that set.
- Package scripts are mostly uniform (`pretest`, `posttest`, `test`, `test:coverage`,
  `test:only`, `test:watch`, `rm:lib`, `p-q`).
- `pnpm-workspace.yaml` catalog and package `catalog:` references are consistent at a
  glance; no `workspace:*` vs `workspace:^` mixed in the same field (all checked
  packages use `workspace:^` for local peers/deps).

---

## 7. Prioritized action list

### P0 — fix before next publish

- [ ] Unify the published-package list/count everywhere (`README.md`,
      `docs/tan-react/README.md`, `docs/tan-react/markdown/*`, home i18n, quiz
      answer/explanation, family data/mermaid) and include `@bemedev/app-options` and
      `@bemedev/machines` where appropriate.
- [ ] Fix `packages/app/README.md` CLI instructions (`@bemedev/app-cli` / `app-cli`),
      and remove the false “`@bemedev/app` ships a CLI” claim.
- [ ] Add `docs/tan-react/vite.config.ts` to root Vitest `projects` and add
      `packages/*/src/**` + `docs/tan-react/src/**` to the `test:only` cache inputs.
- [ ] Reassess `.husky/commit-msg` (full CI + `git add .` + background amend loop)
      and replace with a safe pre-commit/pre-push split.
- [ ] Add the missing `quiz` machine docs page (or explicitly document its omission)
      and update the “twenty machines” comment/skill text.

### P1 — metadata and CI correctness

- [ ] Add `exports` (and `sideEffects: false`) to `packages/solidjs/package.json`;
      remove nonexistent `public` from `files` in app/reactjs/solidjs.
- [ ] Fix `@bemedev/app-vitest` `require` condition (remove or add CJS build).
- [ ] Fix `@bemedev/app-contract` bundling metadata (`bundleDependencies` vs
      `dependencies`).
- [ ] Set `private: true` on `packages/utils/bemedev` (or complete its publish
      metadata), and decide/document `interval3` publication status; fix stale
      `sleep` external and peer setup.
- [ ] Declare `@bemedev/typings` in `packages/cli` (at least devDependency for
      `cli.test.ts`), and prune unused peers/devDeps in machines/others.
- [ ] Clean stale tsconfig aliases (`packages/app`, `packages/valibot`,
      `packages/vitest`) and align `packages/cli/tsconfig.json` with root.
- [ ] Remove or ignore stale `packages/plugins/*` globs; fix `**/libs/bemedev/*` lint
      ignore; set `allowOnly: false` in CI-facing test configs.
- [ ] Update `.github/instructions/copilot.instructions.md` (or delete duplicate) and
      stale `AGENTS.md` context; fix outdated `packages/app/GEMINI.md`.

### P2 — cleanup and incremental improvements

- [ ] Untrack `.tmp-debug.mjs` and `packages/machines/.codebase.json` (add
      `.codebase.json` to `.gitignore`), remove `experimental/` or fix its typo and
      reference it; clean `.ruff_cache` and add it to `.gitignore` if Python tools
      are local-only.
- [ ] Remove personal absolute paths from `.vscode/settings.json` and
      `packages/app/.vscode/settings.json`.
- [ ] Remove leftover `packages/__tests__/utility` directory; give
      `options`/`helpers` test configs `name` fields for consistency.
- [ ] Clean `apps/reactjs/src/ui/hooks/useWindowWidth.ts` (debug log, inner/outer
      width mismatch, unused) and migrate `@bemedev/interval2` usage to
      `@bemedev/interval3`.
- [ ] Replace `apps/reactjs` boilerplate README/AGENTS, add short READMEs for
      `apps/solidjs`, `apps/graph-app`, and update docs README route table and
      library counts.
- [ ] In `packages/machines/vite.config.ts`, make `codegen` depend on the CLI build
      (`@bemedev/app-cli#pretest`) so a clean build works.
- [ ] Consider a separate explicit size-limit entry for `interpreter.js` instead of
      excluding it, and remove stale publish-workflow comments (`hoistingLimits` vs
      `nodeLinker: hoisted`).

---

## 8. Suggested validation after applying fixes

Because this review was read-only, nothing was executed. When applying the changes
above, validate in this order (note: `vp check` and `vp fmt` rewrite files):

1. `vp check` — formatting, lint and typecheck (review the diff afterwards).
2. `vp run pretest` — build all library `lib/` outputs.
3. `vp test` — with `docs/tan-react` added to `projects`, confirm docs tests run.
4. `vp run size` — verify no unintended size-limit changes.
5. `pnpm --filter @bemedev/app-solidjs pack --dry-run` (or `vp pack` in the package)
   and inspect the tarball file list after adding exports.
6. `git status --porcelain` after a cached `vp run test:only` with a modified test
   under `packages/cli/src` to confirm cache invalidation now works.
