#03 => Apply the repository review recommendations

## 1. Goal

Implement, in ordered phases, the incoherence fixes and improvements listed in
`.agents/reports/repo-review-2027-01-02.md` (P0, P1, P2), so that the published
package inventory, package metadata, test/CI configuration, repository hygiene, and
documentation site are coherent and consistent with the actual workspace.

## 2. Context

The review targets a pnpm/Vite+ monorepo with libraries under `packages/` (`app`,
`contract`, `options`, `cli`, `reactjs`, `solidjs`, `valibot`, `vitest`, `machines`,
`interval3`, `utils/bemedev`), demos under `apps/` (`reactjs`, `solidjs`, `editor`,
`graph-app`), a TanStack Start docs site under `docs/tan-react`, and integration
suites under `packages/__tests__/*`.

Key verified facts that drive the steps:

- `.github/workflows/publish-NPM.yml` publishes **9** packages: `app`, `vitest`,
  `solidjs`, `reactjs`, `cli`, `valibot`, `contract`, `options`, `machines`.
  `packages/interval3` and `packages/utils/bemedev` are **not** published (they are
  bundled into `@bemedev/app` and `@bemedev/app-contract` respectively).
- Documentation counts contradict each other: `README.md:8,12,103` (eight / 8 rows /
  ten), `docs/tan-react/README.md:16` (ten),
  `docs/tan-react/markdown/README.en.md:32` (10), `how-it-works.{en,fr-FR,es-ES}.md`
  (eight/ten), home `-i18n/home.i18n.ts:79,189` (eight),
  `quiz-questions.i18n.ts:963-967` (answer `Eight`, why
  `ten ... interval3 and shared helpers`), and `routes/(home)/-data.ts:51-109`
  (`FAMILY` omits `machines`).
- `packages/app/README.md:1624-2106` documents `npx @bemedev/app generate|watch|dev`,
  but `packages/app/package.json` has no `bin`; the binary is `app-cli` in
  `packages/cli/package.json:30-32`.
- Root `vite.config.ts:265-279` (Vitest `projects`) omits
  `docs/tan-react/vite.config.ts` although `docs/tan-react/src/__tests__/` has 4 test
  files; `vite.config.ts:173-185` (`test:only` cache inputs) omits
  `packages/*/src/**` and `docs/tan-react/src/**`.
- `docs/tan-react/src/__tests__/guide.test.ts:18` asserts `MACHINES` has length 20;
  `docs/tan-react/src/routes/machines/-data.ts` has 20 entries while
  `packages/machines/src/machines/` has 21 machine folders including `quiz`
  (`packages/machines/package.json` exports `./quiz`).
- `.husky/commit-msg` runs `pnpm run ci`, `git add .`, and spawns a background
  `git commit --amend --no-edit --no-verify` loop.
- `packages/solidjs/package.json` has no `exports`/`sideEffects` and declares
  `files: ["lib", "public"]` (no `public/` exists);
  `packages/vitest/package.json:28-34` maps `require` to ESM;
  `packages/contract/package.json` has
  `bundleDependencies: ["@bemedev/app-utils-bemedev"]` with the package only in
  `devDependencies`; `packages/utils/bemedev/package.json` has `"private": false`;
  `packages/interval3/vite.config.ts:14` lists stale external `@bemedev/sleep`;
  `packages/cli/src/cli.test.ts:73` imports `@bemedev/typings` undeclared.
- `packages/app/tsconfig.json` has stale `#fixtures`, `#children`, `#config` paths;
  `packages/valibot/tsconfig.json` has stale `#tester`; `packages/cli/tsconfig.json`
  does not extend the root tsconfig.
- `allowOnly: true` in `packages/__tests__/{core,helpers,valibot}/vite.config.ts`;
  `packages/__tests__/utility` is an empty leftover dir; `options` and `helpers` test
  configs have no `name`.
- Tracked artifacts: `.tmp-debug.mjs`, `packages/machines/.codebase.json`,
  `experimental/types.ts` (typo `emotters` line 17), personal paths in
  `.vscode/settings.json` and `packages/app/.vscode/settings.json`; `.ruff_cache/` is
  present and unignored.
- `apps/reactjs/src/ui/hooks/useWindowWidth.ts` logs on mount, uses `outerWidth` in
  the handler, has no consumer; `apps/reactjs/src/machines/counter.fixtures.ts:2`
  imports `@bemedev/interval2`.
- `packages/machines/vite.config.ts` `codegen` task has no `dependsOn` on the CLI
  build, while `packages/__tests__/*/vite.config.ts` use
  `dependsOn: ['@bemedev/app-cli#pretest']`.

## 3. Assumptions

- **Canonical inventory**: 9 published packages (`@bemedev/app`,
  `@bemedev/app-contract`, `@bemedev/app-options`, `@bemedev/app-cli`,
  `@bemedev/app-reactjs`, `@bemedev/app-solidjs`, `@bemedev/app-valibot`,
  `@bemedev/app-vitest`, `@bemedev/machines`) and 2 internal/bundled packages
  (`@bemedev/interval3`, `@bemedev/app-utils-bemedev`). This matches
  `publish-NPM.yml`.
- `@bemedev/interval3` stays internal/bundled: remove its `publishConfig` rather than
  adding it to the publish workflow; document that in `packages/interval3/README.md`.
- `@bemedev/app-utils-bemedev` is internal: set `"private": true`.
- `@bemedev/app-vitest` stays ESM-only: drop the `require` export condition.
- `@bemedev/app-contract` keeps bundling `@bemedev/app-utils-bemedev`, moving it to
  `dependencies`.
- The `quiz` machine gets a real gallery page at `/machines/quiz` reusing
  `QuizMachine` / `createSession` / `buildView` / `emptyAnswer` from
  `@bemedev/machines/quiz` (the same helpers already used by
  `docs/tan-react/src/routes/quiz/-main/helpers.ts`), not a duplicate of `/quiz`.
- `.agents/docs/PLAN-editeur-canvas-machines.fr.md` and
  `.agents/docs/TEMP-reactflow-basics.md` are left untouched (out of scope).
- `useWindowWidth` has no consumer, so it is deleted rather than fixed.
- `.github/workflows/ci.yml` excluding `beta/canary/main/master` is intentional
  (publishing runs its own build); the step only documents this in the workflow file.

## 4. Steps

### Phase A — P0 (docs coherence, test coverage, hooks)

#### Step 1 — Unify the published library list in the root README

- **Files**: `README.md`
- **Change**:
  - Line 8: "eight published libraries" → "nine published libraries".
  - Heading `## The 8 libraries` → `## The 9 libraries`; the table (lines 14-22)
    gains rows for `@bemedev/app-options` (`packages/options`, core option builders —
    check `packages/options/package.json` description) and `@bemedev/machines`
    (`packages/machines`, example machine catalog, 21 subpaths + `machines` bin).
  - Mermaid diagram (lines 38-70): add `MACHINES["@bemedev/machines"]` and edges to
    `APP`, `CONTRACT`, `OPTIONS` per `packages/machines/package.json`
    `peerDependencies` (lines 159-163).
  - Line 103: replace "the ten published libraries, plus `interval3`, `utils/` and
    the `__tests__/` integration suites" with "the nine published libraries, the
    internal `interval3` and `utils/bemedev` packages, and the `__tests__/`
    integration suites".
  - Line 105: include `apps/editor` and `docs/tan-react` in the repository layout.
- **Why**: The file states 8, 10, and lists 7 rows; `app-options` and `machines` are
  missing.
- **Verify**: `grep -n "eight\|ten published\|The 8\|9 libraries" README.md`; table
  has 9 rows; mermaid renders and mentions `@bemedev/machines`.

#### Step 2 — Fix the CLI instructions in `packages/app/README.md`

- **Files**: `packages/app/README.md`
- **Change**:
  - Line 1624: remove the claim that `@bemedev/app` ships a CLI; point to
    `@bemedev/app-cli` (`packages/cli`).
  - Lines 1640-1641, 1685-1694, 1709-1715, 2104-2106: replace
    `npx @bemedev/app generate|watch|dev` with `npx @bemedev/app-cli ...` (binary
    `app-cli`, see `packages/cli/package.json:30-32`) or `npx app-cli`, matching
    `packages/cli/README.md`.
  - Line 1715: keep `pnpm run generate:watch` only if labeled as a **user-project**
    script, since no workspace package defines it.
- **Why**: The documented CLI does not exist on `@bemedev/app`; the real binary is
  `app-cli`.
- **Verify**: `grep -n "npx @bemedev/app " packages/app/README.md` returns nothing;
  every CLI example names `app-cli`.

#### Step 3 — Register docs tests in the root test run and fix cache inputs

- **Files**: `vite.config.ts`, `docs/tan-react/vite.config.ts`
- **Change**:
  - `vite.config.ts:265-279`: add `'docs/tan-react/vite.config.ts'` to
    `test.projects`.
  - `vite.config.ts:174-185`: add `'packages/*/src/**'` and `'docs/tan-react/src/**'`
    (keeping `!**/*.gen.ts`, `!**/.DS_Store`) to
    `run.tasks['test:only'].cache.input`.
  - `docs/tan-react/vite.config.ts:30-39`: add `name: 'docs'` so the project can be
    targeted with `--project docs` and appears consistently in output.
- **Why**: The 4 docs test files never run from the root; editing tests under
  `packages/*/src` can leave a stale Vite Task cache hit.
- **Verify**: `vp test` lists the `docs` project and runs
  `docs/tan-react/src/__tests__/*.test.ts`; touch `packages/cli/src/cli.test.ts` and
  run `vp run test:only` twice — the second run must not be a cache hit. (The docs
  vite config still returns `contentCollections`, `tailwindcss`, `nitro`, `viteReact`
  plugins in test mode; if the project fails to collect, extend the existing `isTest`
  guard around them.)

#### Step 4 — Replace the Husky `commit-msg` hook with safe hooks

- **Files**: `.husky/commit-msg`, new `.husky/pre-commit`, optionally
  `.husky/pre-push`, `package.json` (`prepare` script if needed)
- **Change**:
  - `.husky/commit-msg`: validate the message only — Conventional Commits format
    (`type(scope): description` with the types listed in `AGENTS.md`), lowercase
    description, no trailing period, `@chlbri:bri_lvi@icloud.com` signature; keep the
    `_NO_CI` escape hatch. Delete `pnpm run ci`, `git add .`, and the background
    `git commit --amend --no-verify` loop.
  - Add `.husky/pre-commit`: format/lint the staged files (`vp fmt` and fail if
    formatting changes files, e.g. `git diff --exit-code` after formatting) — fast
    only.
  - Move the full `vp run ci` to CI (it already runs `ci-vp.yml`) or to an optional
    `.husky/pre-push` if local gating is wanted.
- **Why**: The current hook runs the whole CI on every commit, stages unrelated
  changes, and silently amends commits from a background loop.
- **Verify**: `git commit --allow-empty -m "chore: probe"` succeeds with the
  signature; an invalid message (uppercase, no signature) is rejected;
  `git status --porcelain` is unchanged after committing.

#### Step 5 — Add the `quiz` machine to the docs gallery and fix machine counts

- **Files**:
  - `docs/tan-react/src/routes/machines/quiz/index.tsx` (route
    `createFileRoute('/machines/quiz/')`, `staticData: { title: 'Quiz' }`,
    `MachineConfigAccordion` + page, head meta)
  - `docs/tan-react/src/routes/machines/quiz/-service.ts` (build with
    `interpret(QuizMachine, { pContext, context })` using `createSession`,
    `emptyAnswer`, `buildView` from `@bemedev/machines/quiz`, with a small local
    question bank of type `Question[]`; type `QuizService = InterpreterFrom<...>`)
  - `docs/tan-react/src/routes/machines/quiz/-page.tsx` (follow the `thermostat` page
    conventions; `useStartMachine`, `useService`, localized copy via
    `#/routes/machines/-i18n/machine-quiz.i18n`)
  - `docs/tan-react/src/routes/machines/quiz/-i18n/machine-quiz.i18n.ts` (en +
    `fr-FR`
    - `es-ES`, same `create(...)` pattern as `machine-atm.i18n.ts`)
  - `docs/tan-react/src/routes/machines/-data.ts`: append the 21st `MACHINES` entry
    (slug `quiz`, family `software`, states
    `['idle','relay','quiz','waiting','revealed','sorry','done']`, events
    `['SELECT','REVEAL','NEXT','PREVIOUS','RESET','SET_DELAY','CHANGE_BANK']`, an
    icon from `lucide-react`); update the comment on line 26 "twenty example
    machines" → "twenty-one".
  - `docs/tan-react/src/routes/machines/-i18n/machines.i18n.ts`: add `quiz` to
    `titles`, `taglines`, `descriptions`, `concepts` for en/fr-FR/es-ES; update
    `gallery.titleLead`/`titleAccent` ("Twenty" → "Twenty-one", "Vingt" → "Vingt et
    une", "Veinte" → "Veintiuna") and `footer.all` ("All twenty machines" → "All
    twenty-one machines", and the French/Spanish equivalents).
  - `docs/tan-react/src/routes/machines/index.tsx:41`: head description "Twenty very
    different" → "Twenty-one very different".
  - `docs/tan-react/markdown/guide/machines/quiz.en.md`, `quiz.fr-FR.md`,
    `quiz.es-ES.md` (frontmatter `machine: quiz`, same shape as `atm.*.md`); add the
    row in `docs/tan-react/markdown/guide/machines/index.{en,fr-FR,es-ES}.md` and
    update the "contains twenty machines" sentence there.
  - `docs/tan-react/src/__tests__/guide.test.ts:18`: `toHaveLength(20)` →
    `toHaveLength(21)`.
  - `.agents/skills/create-machine/SKILL.md`: fix the stale catalog path
    (`docs/tan-react/src/machines/catalog.ts` →
    `docs/tan-react/src/routes/machines/-data.ts`) and the "20"/"twenty" wording
    (lines 7, 35, ~175).
- **Why**: `packages/machines` exports `./quiz` and the docs depend on
  `@bemedev/machines`, but the gallery has only 20 entries; `guide.test.ts` enforces
  the 1:1 mapping.
- **Verify**: `vp test` docs project passes (including `guide.test.ts` and any
  machine route tests); `/machines` lists 21 cards; `/machines/quiz` renders and its
  footer prev/next works via `staticData.title`.

#### Step 6 — Unify the docs-site library inventory and counts

- **Files**:
  - `docs/tan-react/README.md`: page table must list `/`, `/docs`, `/docs/machines`,
    `/machines`, `/q-a`, `/quiz`; line 16 "ten published libraries" → "nine published
    libraries".
  - `docs/tan-react/markdown/README.{en,fr-FR,es-ES}.md`: "10 libraries" / "deux
    bibliothèques" etc. → nine, per locale.
  - `docs/tan-react/markdown/how-it-works.{en,fr-FR,es-ES}.md`: heading "The eight
    published libraries" / "Les huit..." / "Las ocho..." → nine; add
    `@bemedev/app-options` and `@bemedev/machines` rows to the table; change the "ten
    libraries" intro lines (en line 4, line 24 and the translated equivalents) to
    nine; keep the two internal packages list unchanged.
  - `docs/tan-react/src/routes/(home)/-i18n/home.i18n.ts`: lines 79 and 189 (en) and
    the French/Spanish equivalents (442, 694, …) "Eight published libraries" → "Nine
    published libraries".
  - `docs/tan-react/src/routes/(home)/-data.ts:51-109`: add `@bemedev/machines` to
    `FAMILY` (id `machines`, link to `packages/machines`; layer matches the
    `FamilyPackage['layer']` union).

    Note: keep the internal packages marked `support: true`.

  - `docs/tan-react/src/routes/quiz/-i18n/quiz-questions.i18n.ts:963-967` (and the
    matching `'fr-FR'` / `'es-ES'` translations): `answer: 'Eight'` → `'Nine'`;
    rewrite `why` to list the nine published libraries (app, contract, options, CLI,
    React, Solid, Valibot, Vitest, machines) and keep `interval3`/`app-utils-bemedev`
    as internal; adjust distractors if needed.
- **Why**: The site states 8, 10, and 9 in different places; the quiz is
  self-contradictory and the family map omits `@bemedev/machines`.
- **Verify**:
  `grep -rn "eight published\|ten published\|10 libraries\|huit bibliothèques publiées\|ocho bibliotecas publicadas" docs/tan-react`
  returns no stale counts; `vp test` docs project passes (the quiz copy is covered by
  its own tests if present).

### Phase B — P1 (package metadata, configs, contributor docs)

#### Step 7 — Give `@bemedev/app-solidjs` an `exports` map and align metadata

- **Files**: `packages/solidjs/package.json`
- **Change**:
  - Add `"sideEffects": false`.
  - Add `exports` mirroring the built files
    (`packages/solidjs/lib/{index,createService,createState,createCan,createIsInside,types}.*`
    and `packages/solidjs/src/index.ts`): `.` → `./lib/index.js`; `./createService`,
    `./createState`, `./createCan`, `./createIsInside` → `import` + `types`;
    `./types` → `types` only. Mirror the shape used in
    `packages/reactjs/package.json:46-77`.
  - Change description "Middleware between @bemedev/app-ts and solidjs" to reference
    `@bemedev/app`.
  - Remove `"public"` from `files` (no `public/` directory exists).
- **Why**: SolidJS primitives are not importable by subpath; metadata lags behind the
  renamed core package.
- **Verify**: `vp run -r pretest` then
  `node -e "import('./packages/solidjs/lib/createService.js')"` (or `vp pack` in the
  package and inspect the tarball file list); `vp check` typechecks.

#### Step 8 — Remove the ESM-pointing `require` condition in `@bemedev/app-vitest`

- **Files**: `packages/vitest/package.json`
- **Change**: delete `"require": "./lib/index.js"` from `exports['.']` (lines 28-34);
  keep `import` and `types`.
- **Why**: `"type": "module"` with a single ESM build; a CJS consumer would fail to
  load it.
- **Verify**: `grep -n "require" packages/vitest/package.json` shows none;
  `vp run -r pretest` and `vp check`.

#### Step 9 — Fix `@bemedev/app-contract` bundling metadata

- **Files**: `packages/contract/package.json`
- **Change**: move `"@bemedev/app-utils-bemedev": "workspace:^"` from
  `devDependencies` to `dependencies`, keeping `bundleDependencies`.
- **Why**: `bundleDependencies` entries are expected in `dependencies`; the published
  manifest is currently inconsistent even though `lib/bemedev.js` embeds the code.
- **Verify**: `vp run -r pretest`, then inspect `packages/contract/lib/bemedev.js`
  for the embedded helpers and run
  `pnpm --filter @bemedev/app-contract pack --dry-run` to confirm the bundled
  dependency is included.

#### Step 10 — Mark `@bemedev/app-utils-bemedev` as internal

- **Files**: `packages/utils/bemedev/package.json`
- **Change**: `"private": false` → `"private": true`.
- **Why**: Root README calls it internal and it is not in `publish-NPM.yml`; marking
  it private prevents accidental publication.
- **Verify**: `vp run -r pretest` still builds it;
  `pnpm --filter @bemedev/app-utils-bemedev publish --dry-run` refuses (private).

#### Step 11 — Make `@bemedev/interval3` metadata consistent

- **Files**: `packages/interval3/vite.config.ts`, `packages/interval3/package.json`,
  `packages/interval3/README.md`
- **Change**:
  - Remove the stale `'@bemedev/sleep'` entry from `externals`
    (`packages/interval3/vite.config.ts:14`); no `sleep` import exists in
    `packages/interval3/src`.
  - Remove `"publishConfig": { "access": "public" }` (assumption: internal/bundled),
    and document the bundled-only status in `packages/interval3/README.md`.
  - Keep the `@bemedev/app-contract` peer only if the type-only `Fn` import is kept;
    otherwise inline the helper type and drop the peer. Either way, ensure a
    devDependency link exists when needed for typechecking.
- **Why**: The package declares itself publishable but is not published; the stale
  external and the peer coupling contradict the documented story.
- **Verify**: `vp run -r pretest`, `vp check`, `grep -rn "sleep" packages/interval3`.

#### Step 12 — Align declared dependencies with actual imports

- **Files**: `packages/cli/package.json`, `packages/machines/package.json`,
  `packages/app/package.json`, `packages/reactjs/package.json`,
  `packages/solidjs/package.json`, `packages/valibot/package.json`,
  `packages/vitest/package.json`, `apps/reactjs/package.json`,
  `apps/reactjs/src/machines/counter.fixtures.ts`, `pnpm-workspace.yaml`
- **Change**:
  - Add `"@bemedev/typings": "catalog:"` to `packages/cli` `devDependencies` (used by
    `packages/cli/src/cli.test.ts:73`).
  - `packages/machines`: remove `@bemedev/app-options` from `peerDependencies` if
    nothing in `packages/machines/src` imports it; keep `@bemedev/app-contract` only
    if the `app.gen.ts` augmentation needs it. Mirror the decision in
    `packages/machines/README.md:62`.
  - Prune unused devDependencies reported (`@bemedev/rx-pausable`,
    `@bemedev/sequence`, `is-online`, `zx` in `packages/app`; unused ones in binding
    packages / `valibot`) after grepping for references.
  - Replace `createInterval` from `@bemedev/interval2` with the `@bemedev/interval3`
    API in `apps/reactjs/src/machines/counter.fixtures.ts:2`; remove
    `@bemedev/interval2` from `apps/reactjs/package.json:46` and the catalog entry
    `'@bemedev/interval2': '^1.2.1'` in `pnpm-workspace.yaml:68` if no other
    reference remains.
- **Why**: Undeclared imports break self-contained installs; unused dependencies add
  install cost; `interval2` is superseded by `interval3`.
- **Verify**: `grep -rn "interval2" apps packages pnpm-workspace.yaml`; `vp install`
  then `vp check` and `vp test` for the affected projects.

#### Step 13 — Remove nonexistent `public` from package `files`

- **Files**: `packages/app/package.json`, `packages/reactjs/package.json`,
  `packages/solidjs/package.json`
- **Change**: `"files": ["lib", "public"]` → `"files": ["lib"]`.
- **Why**: None of these packages has a `public/` directory.
- **Verify**:
  `ls packages/app/public packages/reactjs/public packages/solidjs/public` fails;
  `pack --dry-run` lists only `lib`.

#### Step 14 — Clean stale tsconfig path aliases and align `packages/cli/tsconfig.json`

- **Files**: `packages/app/tsconfig.json`, `packages/valibot/tsconfig.json`,
  `packages/vitest/tsconfig.json`, `packages/cli/tsconfig.json`
- **Change**:
  - `packages/app/tsconfig.json`: remove `#fixtures`, `#children`, `#config` (their
    `src/…` directories do not exist).
  - `packages/valibot/tsconfig.json`: remove `#tester` (copy-paste from vitest).
  - `packages/vitest/tsconfig.json`: remove `#tester` (unused) or wire it to a real
    consumer.
  - `packages/cli/tsconfig.json`: make it `"extends": "../../tsconfig.json"` and drop
    the divergent options (`jsx: preserve`, `types: ["vitest/globals","node"]`,
    `noImplicitAny: true`, `noErrorTruncation: false`) unless the root config
    disagrees with an actual requirement — verify with typecheck.
- **Why**: Stale aliases hide missing directories; a divergent tsconfig lets cli code
  drift from the workspace rules.
- **Verify**: `vp check` (typecheck) passes for all projects.

#### Step 15 — Tighten test project configs and remove the leftover directory

- **Files**: `packages/__tests__/core/vite.config.ts`,
  `packages/__tests__/helpers/vite.config.ts`,
  `packages/__tests__/valibot/vite.config.ts`,
  `packages/__tests__/options/vite.config.ts`, and `packages/__tests__/utility/`
- **Change**:
  - Remove `allowOnly: true` (or set `false`) in the three configs (lines 10, 10, 21)
    so a future `.only` cannot silently skip suites.
  - Add `name: 'options'` to `packages/__tests__/options/vite.config.ts` and
    `name: 'helpers'` to `packages/__tests__/helpers/vite.config.ts`.
  - Delete the leftover `packages/__tests__/utility/` directory (contains only
    `node_modules`).
- **Why**: `allowOnly: true` weakens CI safety; unnamed projects are inconsistent;
  the leftover directory is dead.
- **Verify**: `grep -rn "allowOnly" packages/__tests__`; `vp test` still collects all
  projects.

#### Step 16 — Remove stale `packages/plugins/*` globs and fix the lint ignore

- **Files**: `vite.config.ts`, `.size-limit.ts`
- **Change**:
  - `vite.config.ts:183,201`: remove the `packages/plugins/*/lib/**` entries from
    `test:only` and `size` cache inputs (no `packages/plugins` directory exists).
  - `.size-limit.ts:14-15`: remove `packages/plugins/*/lib/**/*.js` and `.../*.d.ts`
    globs.
  - `vite.config.ts:49`: change lint `ignorePatterns` entry `'**/libs/bemedev/*'` to
    `'**/libs/bemedev/**'` so the vendored tree under
    `packages/utils/bemedev/src/libs/bemedev/**` is actually ignored.
- **Why**: Stale globs are dead config; the current lint ignore only matches one
  segment and does not exclude the nested vendored files.
- **Verify**: `ls packages/plugins` fails; `vp run lint` and `vp run size` succeed.

#### Step 17 — Update stale contributor/assistant documentation

- **Files**: `AGENTS.md`, `.github/instructions/copilot.instructions.md`,
  `packages/app/GEMINI.md`, `apps/reactjs/README.md`, `apps/reactjs/AGENTS.md`, new
  `apps/solidjs/README.md`, new `apps/graph-app/README.md`
- **Change**:
  - `AGENTS.md`: delete the foreign "Context: Enhanced Dependency State Management"
    section (lines ~259 onward, `002-spec-validate-bullet`, cmd-ts/execa, Node >= 22,
    TypeScript 5.x — this repo is Node >= 24, `catalog` TypeScript).
  - `AGENTS.md`: either add the missing `.github/vsix.commit-message-editor.json` and
    `.github/commit-message-editor.md` (referenced at lines 161-166 and 259-260) or
    remove those references.
  - `.github/instructions/copilot.instructions.md`: delete the French duplicate
    charter and point to `AGENTS.md` (or keep one canonical file only).
  - `packages/app/GEMINI.md`: delete or rewrite with the real `vp` commands and
    `@bemedev/app` naming (it currently documents `pnpm run build`, `lint`, `fmt`,
    `test:ui`, `test:no-type`, `lint:watch`, `generate`, `generate:watch`,
    `npx app-ts` and `src/__tests__` — none are valid for that package).
  - `apps/reactjs/README.md`: replace the TanStack Start boilerplate;
    `apps/reactjs/AGENTS.md`: delete or replace the auto-generated file with a short
    project-specific one.
  - Add short READMEs for `apps/solidjs` and `apps/graph-app`.
- **Why**: Contributor/assistant docs point to scripts and files that do not exist
  and describe a different project.
- **Verify**:
  `grep -rn "app-ts\|test:no-type\|lint:watch\|002-spec-validate-bullet" AGENTS.md packages apps`;
  all referenced paths exist.

#### Step 18 — Align CI workflow comments and branch coverage

- **Files**: `.github/workflows/publish-NPM.yml`, `.github/workflows/ci.yml`
- **Change**:
  - `publish-NPM.yml:62`: update the comment mentioning `hoistingLimits: workspaces`
    to match `pnpm-workspace.yaml` (`nodeLinker: hoisted`).
  - `ci.yml:12-16`: document (comment) that `beta`, `canary`, `main`, `master` are
    excluded from `ci.yml` because `publish-NPM.yml` builds them; if CI is expected
    before publishing, change `branches-ignore` to `branches` or remove the
    exclusion.
- **Why**: Comments contradict the actual config; branch exclusions are a blind spot
  unless documented as intentional.
- **Verify**: YAML parses (e.g. `vp`/GitHub workflow lint if available); comments
  match config.

### Phase C — P2 (hygiene and code-level cleanup)

#### Step 19 — Untrack debug and generated artifacts; ignore local caches

- **Files**: `.tmp-debug.mjs`, `packages/machines/.codebase.json`,
  `experimental/types.ts`, `.gitignore`, `.ruff_cache/`
- **Change**:
  - Delete `.tmp-debug.mjs` (tracked debug script).
  - Add `.codebase.json` to `.gitignore` and untrack
    `packages/machines/.codebase.json` (`git rm --cached`), since it is regenerated
    by the `codegen` task in `packages/machines/vite.config.ts`.
  - Remove `experimental/` and `experimental/types.ts` (unused; typo `emotters` at
    line 17) or fix the typo and reference it. Assumption: delete.
  - Add `.ruff_cache/` to `.gitignore` (and remove the local directory if desired).
    Leave `.agents/docs/PLAN-editeur-canvas-machines.fr.md` and
    `.agents/docs/TEMP-reactflow-basics.md` untouched (assumption).
- **Why**: Generated and debug artifacts are tracked; Python cache is unignored.
- **Verify**:
  `git ls-files .tmp-debug.mjs packages/machines/.codebase.json experimental` is
  empty; `vp run --filter @bemedev/machines codegen` leaves `git status` clean.

#### Step 20 — Remove personal machine paths from committed editor settings

- **Files**: `.vscode/settings.json`, `packages/app/.vscode/settings.json`
- **Change**: remove the Windows schema path, replace the
  `file:///Users/bri/Documents/GitHub/app/pnpm-workspace.yaml` entry with a neutral
  relative/workspace reference, remove or relativize the `/Users/bri/...`
  `autoApprove` entries (including the stale `/vitest` path), and in
  `packages/app/.vscode/settings.json` remove the `/Users/chlbri/...` and
  `/workspaces/app/...` paths.
- **Why**: Committed settings leak machine-specific absolute paths and stale
  directories.
- **Verify**:
  `grep -nE "/Users/|c:\\\\Users|/workspaces/" .vscode/settings.json packages/app/.vscode/settings.json`
  returns nothing.

#### Step 21 — Fix code-level findings

- **Files**: `apps/reactjs/src/ui/hooks/useWindowWidth.ts`,
  `packages/app/src/interpreter/interpreter.ts` (lines 1043, 1061),
  `packages/options/src/plugins/internal/nothing.ts` (verify only),
  `docs/tan-react/src/routes/(home)/-data.ts` (verify only)
- **Change**:
  - `useWindowWidth.ts`: delete the file (no consumer found) or, if kept, remove
    `console.log(width)`, use `window.innerWidth` in the resize handler, and fix the
    dependency array. Assumption: delete.
  - `interpreter.ts` lines 1043, 1061: replace `console.log(warnings)` with
    `console.warn(warnings)` (or route through an existing configurable logger if
    present); check tests asserting console output first. Note
    `console.error(errors)` is already used for errors on line 1055.
  - `nothing.ts:13`: confirm `IS_TEST()`-gated `console.log` is intentional; leave as
    is unless it is noisy in tests.
  - `docs/tan-react/src/routes/(home)/-data.ts:152-154`: confirm
    `console.log(service.value)` is inside a markdown/string literal and not
    executed; no change expected.
- **Why**: Debug logging in a library and a broken resize hook are surprising; the
  docs snippet only needs confirmation.
- **Verify**: `grep -rn "console.log(width)" apps/reactjs/src`; `vp test` for
  `apps/reactjs` and core; `vp check`.

#### Step 22 — Make `packages/machines` `codegen` depend on the CLI build

- **Files**: `packages/machines/vite.config.ts`, `packages/machines/package.json`
- **Change**: add `dependsOn: ['@bemedev/app-cli#pretest']` to the `codegen` task in
  `packages/machines/vite.config.ts` (mirroring
  `packages/__tests__/*/vite.config.ts`), and/or switch the `generate` script
  (`packages/machines/package.json:146`) from `node ../../packages/cli/lib/bin.js` to
  `vpx app-cli generate`.
- **Why**: A clean checkout fails to build `machines` when `packages/cli/lib/bin.js`
  has not been built yet.
- **Verify**: remove `packages/cli/lib` and `packages/machines/lib`, run
  `vp run --filter @bemedev/machines codegen` and confirm the CLI is built first and
  the task succeeds.

#### Step 23 — Give `interpreter.js` an explicit size-limit entry

- **Files**: `.size-limit.ts`
- **Change**: stop filtering out `packages/app/lib/interpreter/interpreter.js` and
  add an explicit `{ name, path, limit }` entry for it
  (`packages/app/lib/interpreter/interpreter.js`) with an explicit limit matching the
  report recommendation; document the choice next to the filter. (The generic `10 kB`
  limit likely needs a higher value measured from the current build.)
- **Why**: The largest core module is currently exempt from size budgets.
- **Verify**: `vp run size` passes and reports the new entry.

## 5. Validation

Run after implementing the steps (note: `vp check` / `vp fmt` rewrite files):

1. `vp install`
2. `vp check` — format, lint, typecheck (review the diff afterwards).
3. `vp run pretest` — build all packages.
4. `vp test` — confirm the `docs` project is picked up and runs
   `docs/tan-react/src/__tests__/*.test.ts` (including the updated `guide.test.ts`
   21-machine assertion).
5. `vp run test:only` twice, after touching `packages/cli/src/cli.test.ts`, to
   confirm the cache invalidates.
6. `vp run size` — verify the new `interpreter.js` entry and no stale plugin globs.
7. `pnpm --filter @bemedev/app-solidjs pack --dry-run` — inspect tarball paths for
   the new `exports`.
8. `git status --porcelain` after a rebuild to confirm `.codebase.json` is ignored.
9. `git ls-files .tmp-debug.mjs packages/machines/.codebase.json experimental` —
   expect empty.

## 6. Risks & rollback

- **Docs project in root test run** may fail collection because
  `docs/tan-react/vite.config.ts` loads `contentCollections`, `tailwindcss`, `nitro`
  and `viteReact` plugins in test mode. Mitigation: extend the `isTest` guard to skip
  the heavy plugins for tests; the same test block already sets
  `environment: 'jsdom'`.
- **Changing `@bemedev/app-contract` dependencies** may affect the pack output;
  verify the tarball still embeds `app-utils-bemedev` via `bundleDependencies`.
- **`@bemedev/app-vitest` exports change** could break any (unidentified) CJS
  consumer; the package is ESM-only, so this is the intended fix.
- **Husky rewrite** removes automatic formatting from commits; developers must run
  `vp check` before pushing. Restore by reverting `.husky/commit-msg` and deleting
  the added hooks.
- **Quiz gallery page** adds a new route and three markdown walkthroughs; the
  `guide.test.ts` assertion must be updated in the same change, otherwise the docs
  project fails.
- **Deleting `useWindowWidth.ts`** could break an unindexed import; re-add the file
  (fixed) if `vp check` reports a missing module.
- **Rollback**: every phase is independent; revert the commit(s) per phase.
  Documentation-only steps (1, 2, 5, 6, 17, 18, 20) carry no runtime risk.

## 7. Out of scope

- Removing or reorganizing the two `.agents/docs` planning notes
  (`PLAN-editeur-canvas-machines.fr.md`, `TEMP-reactflow-basics.md`).
- Adding the `quiz` machine to `apps/editor` or any app outside `docs/tan-react`.
- Any change to the published package versions, the publish workflow logic itself
  (only comments are updated), or the `chlbri/node-github-actions` reusable
  workflows.
- Adding tests for `packages/utils/bemedev` or `apps/editor` (no test suites exist).
- Refactoring the interpreter logger into a fully configurable public logging API
  (only `console.warn` replacement is planned).
- Changing `pnpm-workspace.yaml` beyond removing the unused `interval2` catalog
  entry.
