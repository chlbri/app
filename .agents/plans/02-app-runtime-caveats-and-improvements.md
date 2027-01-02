#02 => Fix app runtime caveats, promise lifecycle, actor transitions and typing gaps

## 1. Goal

Address the remaining caveats found in `@bemedev/app` and its immediate
contract/options/CLI surface: harden interpreter lifecycle and promise cleanup, make
emitter/child transitions apply targets, align resolved node shapes and public types
with runtime, short-circuit guards, wire promise source return typing, clean stale
async/sync surfaces, correct docs, and add regression tests.

## 2. Context

Current `@bemedev/app` implementation on the `beta` branch (`f7e84e01`):

- Interpreter lifecycle and collection live in
  `packages/app/src/interpreter/interpreter.ts`: `__init` (`509-529`), `softReset`
  (`534-539`), `reset` (`544-547`), `start` (`1024-1042`), `pause` (`1094-1102`),
  `stop` (`1122-1134`), `dispose`/`Symbol.dispose`/`Symbol.asyncDispose`
  (`2068-2087`).
- `__init` calls `__collectEmitterConfigs`, `__collectChildrenConfig`,
  `__collectPromiseConfigs`, which push into arrays (`758-777`, `792-809`, `827-848`)
  without clearing them; `__collectedPromises` is defined at `2869-2874` and only
  filtered/pruned in `__collectPromises` (`2904-2937`).
- `softReset` uses `this.__contexts = this.__initialContexts` (`536`) and `__init`
  does not update `__node`/`__flat`, which are only updated by `_performConfig`
  (`1408-1418`).
- Promise settlement runs in `__settlePromise` (`2948-2987`); `__promiseSource`
  (`2894-2898`) wraps sources with `withTimeout` from `@bemedev/better-promise`
  (`DEFAULT_MAX_TIME_PROMISE` unless `longRuns`).
- Emitter subscription handling is in `__collectPausables` (`2587-2639`); child
  subscriptions are in `__collectChildren` (`2739-2843`); both call
  `__performTransitions` and discard the returned target. `__performTransitions`
  (`2344-2352`) only executes guards/actions.
- Concrete transitions (`__performTransition`, `2312-2333`) and transition helpers:
  `packages/app/src/transitions/functions/toTransition.ts` (`43-57`),
  `packages/app/src/transitions/types.ts` (`510-514`).
- Resolved emitter conversion has wrong keys:
  `packages/app/src/emitters/functions/to.ts:63` returns
  `{ src, resolves, catch, finally }`, while
  `packages/app/src/emitters/types.ts:48-65` declares
  `{ src, next, error, complete }`. `resolveNode`
  (`packages/app/src/states/functions/resolveNode.ts`) returns these arrays on each
  node.
- Promise actor types live in `packages/app/src/promises/types.ts`, re-exported from
  `packages/app/src/types/index.ts`; `packages/app/src/machine/types.types.ts` has
  `GetPromisesSrcFromFlat` (`450-458`) and `GetPromiseSrcKeyFromFlat` (`439-442`),
  but the options surfaces in `packages/contract/src/internal/options.ts` (`368-440`)
  still type promise sources as `PromiseFunction<Ct, any>`.
- Contract event helpers: `packages/contract/src/internal/events.ts` (`PromiseDef` at
  `64`, `ActorsConfigMap` at `89-97`, `_PromiseConfigR` at `124-132`, `ToEventsR` at
  `157-161`).
- Guard evaluation: `packages/app/src/interpreter/interpreter.ts:2294-2301`
  (`__performPredicates`) maps all predicates before `.every`, so all guards run
  eagerly. `packages/app/src/guards/functions/toPredicate.ts` still contains
  `_ToPredicateAsyncF`, `AsyncPredicateMap`, `toPredicate.async` and imports
  `asyncRecursive` (`48-64`, `164-240`).
- Events list: `packages/app/src/machine/machine.ts:120` types `__eventsList` from
  `ContractEventsMapOf<Ct>` only, while `machine.ts:501` builds it with
  `constructEventsMap` (`packages/options/src/internal/events.ts:17-45`), which also
  includes actor-derived events.
- Machine options/context getters clone through `Machine.__elements`
  (`packages/app/src/machine/machine.ts:845-855`); `Interpreter` constructor calls
  `__init(machine.renew, mode)` (`2102`) and `__init` calls `machine.renew` again
  (`510`).
- Stale sync/async naming remains across `packages/app/src/index.ts`,
  `packages/app/src/types/index.ts`, `packages/app/src/interpreter/options.types.ts`,
  `packages/app/src/machine/options.types.ts`,
  `packages/app/src/machine/types.types.ts`, `packages/app/src/machine/machine.ts`
  (`TYPE = 'async'`, `SyncMachine`/`AsyncMachine` aliases),
  `packages/app/src/interpreter/interpreter.ts` (`TYPE = 'async'`),
  `packages/app/src/exports/interpret.ts` (`sync` stripping),
  `packages/options/src/plugins/anyMachine.ts`, and
  `packages/options/src/plugins/addons/types.ts`.
- CLI extraction: `packages/cli/src/core/helpers/extract.ts:106-107` falls back to
  `DEFAULT_TYPES` whenever the third `types` argument is absent, even for named calls
  that rely on `Register`; `packages/cli/src/core/helpers/evaluate.ts` does not
  handle `SatisfiesExpression`, `ParenthesizedExpression` or imported identifiers;
  `serializeTypes.ts:71-137` handles local variables and named imports only;
  `packages/cli/src/core/helpers/pContext.ts` is legacy/dead code.
- Tests and docs already include promise coverage
  (`packages/__tests__/core/src/interpreters/promises/promises.test.ts`,
  `promises.coverage.test.ts`) and README §9.6, but miss
  lifecycle/reset/stop/self-reentry/emitter-target/guard-short-circuit/type
  correlation cases. README claims (`packages/app/README.md`): `service.addOptions`
  (`572-577`, `1946`, `2000`), `Symbol.asyncDispose` waits for promises (`562-577`),
  guards short-circuit (`1050-1054`), `__longRuns` removes timeout limit
  (`1453-1494`), re-entry restarts (`1492`).

## 3. Assumptions

1. Re-entry is defined as **leaving** a state path and entering it again. A
   self-target transition that keeps the same state value/value path is not a
   re-entry and does not restart a promise. `softReset`/`reset` are
   re-initializations and must restart promises defined on the initial state.
2. Keep the existing default promise timeout (`DEFAULT_MAX_TIME_PROMISE`) and its
   string rejection payloads (`Timed out after <ms> ms.`, `Aborted.`) to avoid
   changing public behavior in this plan; document that `__longRuns: true` removes
   the default timeout but the `MAX_TIMEOUT` absolute cap from `withTimeout` still
   applies.
3. In strict mode, unsupported async actions/guards/child factories and promise
   settlement/finally exceptions are recorded as errors (`_addError`); in normal mode
   they are recorded as warnings (`_addWarning`). Update tests that currently expect
   warnings in default strict mode to use `mode: 'normal'` or expect errors in strict
   mode.
4. Docs will be corrected to the existing public API (`provideOptions`/`provide`)
   instead of adding a new `addOptions` alias.
5. CLI no-third-argument named calls preserve the previously generated `Register`
   entry for that name; when no previous entry exists, emit `DEFAULT_TYPES` and a
   warning.
6. Deprecated `Sync*`/`Async*` type aliases remain exported for one release; active
   implementation, docs and internal usages move to single names.

## 4. Steps

### Step 1 — Clear and rebuild interpreter collections and lifecycle state

**Files:** `packages/app/src/interpreter/interpreter.ts`,
`packages/app/src/interpreter/types.ts`

**Change:**

- In `__init`, clear `__collectedEmitterConfigs`, `__collectedChildrenConfig`,
  `__collectedPromiseConfigs`, `__collectedChildren`, `__collectedPausables`,
  `__collectedPromises` (aborting live promise entries first),
  `__cachedIntervals`/`__cachedTimeouts`, and internal subscriptions created by
  `__uncache`; recreate/reset scheduler state via a dedicated `__resetCollections`
  helper.
- In `softReset`, clone `__initialContexts` into `__contexts` instead of assigning
  the same object (`this.__contexts = structuredClone(this.__initialContexts)`),
  resolve the initial node/config (`__resolveNode` + `_performConfig(true)`
  semantics) so `__flat`/`__node` match the reset state, then `__flush`.
- Ensure `softReset`/`reset` restart promise actors defined on the initial state by
  clearing promise entries before `_next`/collection.
- In `stop`/`dispose`, abort and clear `__collectedPromises`, stop/clear cached
  intervals, and make `__settlePromise` ignore settlements when status is
  `stopped`/`idle`/`paused` (abort on stop, not on pause unless pause is defined to
  pause promises).
- In `start`, guard against repeated starts while running and recreate schedulers if
  restarting after `stop` is supported; otherwise document `stop` as terminal and
  throw/ignore `start` after `stop`.
- Update `dispose`/`Symbol.asyncDispose`: abort clear promises; either await running
  promise settlement or update docs to state disposal does not wait (assumption 2
  keeps synchronous abort semantics).

**Why:** fixes stale `__flat`/`__node`, aliased contexts, duplicated collection
arrays/subscriptions, stale promise settlement after reset/stop/pause, and unbounded
resource retention.

**Verify:** new/updated tests in `packages/__tests__/core/src/interpreters/promises/`
for promise in initial state + `softReset` restart, stale settlement ignored after
reset, settlement ignored after `stop`, repeated `softReset` restores original
context, and `send` works after `softReset`; targeted
`vp test packages/__tests__/core/src/interpreters/promises`.

### Step 2 — Centralize actor event transition application

**Files:** `packages/app/src/interpreter/interpreter.ts`

**Change:**

- Add one `__performActorTransitions(from, event, transitions)` helper that sets the
  event via `__changeEvent`, runs `__performTransitions`, applies a returned string
  target with `__performConfig(target)` + `_next()`, and flushes.
- Use it for emitter `next`/`error` callbacks in `__collectPausables` and child `on`
  callbacks in `__collectChildren`; reuse it in `__settlePromise` for `then`/`catch`
  so target application/flush behavior is identical.
- Keep emitter `complete` on `__performFinally` (no target) and preserve promise
  `finally` behavior.

**Why:** emitter and child event transitions with targets currently perform
actions/guards but never change state.

**Verify:** tests for emitter `next: '/state'`, emitter `error: '/state'`, and child
`on: { CHILD_EVENT: '/state' }`; rerun existing emitter/child tests.

### Step 3 — Align resolved node shapes with their types

**Files:** `packages/app/src/emitters/functions/to.ts`,
`packages/app/src/emitters/types.ts`,
`packages/app/src/transitions/functions/toTransition.ts`,
`packages/app/src/transitions/types.ts`, `packages/app/src/promises/types.ts`,
`packages/app/src/promises/functions/to.ts`

**Change:**

- Make `toEmitter` return `{ src, next, error, complete }` matching `AsyncEmitter`,
  or remove the unused resolved conversion and `resolveNode.emitters` conversion if
  the interpreter keeps reading raw config; keep `Node` types consistent with
  runtime.
- Normalize `toTransition` string branch to `{ target, actions: [], guards: [] }`
  (and object branch to always provide arrays) or make
  `AsyncTransition.actions`/`guards` optional; ensure `Node.on` resolved transitions
  have arrays at runtime.
- Make `AsyncPromise.src` optional (`src?: PromiseFunction<...>`) or return a
  discriminated resolved/missing source shape from `toPromiseSrc`/`toPromise`; update
  consumers (`__promiseSource`/`__collectPromises`) to handle missing source
  explicitly.
- Consolidate duplicated `AsyncTransition`/`SyncTransition` and
  `AsyncEmitter`/`SyncEmitter` types into single `Transition`/`Emitter` definitions
  with deprecated aliases if needed.

**Why:** public `resolveNode` output must match its declared types; string
transitions currently expose `undefined` `actions`/`guards`, and resolved emitters
expose wrong property names.

**Verify:** extend `packages/__tests__/helpers/src/states/resolveNode.test.ts` with
non-empty emitter/child/promise actor fixtures asserting exact resolved shapes; add
runtime tests accessing `node.on[event].actions` and `node.emitters`.

### Step 4 — Short-circuit guards and make missing-guard behavior explicit

**Files:** `packages/app/src/interpreter/interpreter.ts`,
`packages/app/src/guards/functions/toPredicate.ts`,
`packages/app/src/guards/types.ts`

**Change:**

- Replace `__performPredicates` eager map/every with sequential loop that returns
  `false` on the first failing predicate; keep warning/error collection for missing
  predicates.
- Define missing guards as false in both modes or error in strict mode (assumption 3)
  rather than silently dropping them; update `toPredicateFn`/`__performPredicates`
  accordingly.
- Remove dead async guard implementation (`_ToPredicateAsyncF`, `AsyncPredicateMap`,
  `toPredicate.async`, `asyncRecursive` import) and stale "Async" JSDoc in
  `guards/types.ts`.

**Why:** current implementation runs every guard even after one fails and contradicts
README “fail-fast”; dead async guard code adds bundle/type noise.

**Verify:** test with a spy on a second guard that must not run when first guard is
false; test missing guard warning/error in strict/normal modes; rerun guard tests.

### Step 5 — Wire promise source return types into options typing

**Files:** `packages/contract/src/internal/options.ts`,
`packages/contract/src/internal/events.ts`,
`packages/app/src/machine/types.types.ts`, `packages/app/src/promises/types.ts`,
`packages/app/src/machine/machine.ts` / `packages/app/src/options.ts` re-exports as
needed

**Change:**

- Move/reuse `PromiseReturn`/`PromiseError` extraction in `packages/contract` so
  options types can correlate each promise key `K` to `PromiseDef.then`/`catch` from
  `ContractActorsMapOf<Ct>`.
- Replace `PromiseFunction<Ct, any>` in
  `MachineOptions2`/`SimpleMachineOptions`/`PromisesMap` with a mapped
  `PromiseSourcesMap<Ct, Keys>` that maps each actor key to
  `PromiseFunction<Ct, PromiseReturn<K, ContractActorsMapOf<Ct>>>` plus a loose
  string-key fallback for unnamed/untyped contracts.
- Keep `GetPromisesSrcFromFlat` in `packages/app/src/machine/types.types.ts` aligned
  with the new helper (no duplicate extraction logic).
- Export any new helper types from `@bemedev/app` type entrypoints and re-exported
  contract surfaces.

**Why:** an invalid `actors.promises.load` return type is currently accepted as
`Promise<any>`; promise payload typing only works for events/actions, not source
functions.

**Verify:** add `expectTypeOf` tests in
`packages/__tests__/options/src/overloads.test-d.ts` or
`packages/__tests__/helpers/src/transitions/promises.test-d.ts`: `then: number`
requires `Promise<number>`, mismatch rejected with `@ts-expect-error`, catch payload
inference, named Register and unnamed configs both covered. Run `vp check`.

### Step 6 — Harden promise event and config type edges

**Files:** `packages/contract/src/internal/events.ts`,
`packages/contract/src/internal/machine.types.ts`,
`packages/app/src/actors/types.ts`, `packages/app/src/transitions/types.ts`,
`packages/app/src/machine/types.types.ts`

**Change:**

- Make `_PromiseConfigR` emit `${key}::catch` only when `catch` is declared on that
  promise entry (conditional over `keyof U[keyof U]`/optional property), keeping
  `::then` always derived; add a type test for catch-less promise event union and
  multi-promise payload unions.
- Require at least one of `then`, `catch`, `finally` in `PromiseConfig` (or intersect
  a non-empty union) so `{}` / arbitrary typos are rejected at compile time; add
  `NoExtraKeys` validation for `finally` activity entries.
- Widen/document `PromiseDef` payload type beyond `PrimitiveObject` if needed for
  `void`/common values (keep `PrimitiveObject` if compatibility requires; add tests
  documenting supported payloads and `type` constraints).
- Add tests for promise `finally` string shorthand, guarded tuple entries, and
  action/guard key extraction in
  `packages/__tests__/helpers/src/transitions/promises.test-d.ts`.

**Why:** optional catch is currently modeled loosely, empty promise configs only fail
at runtime, and `finally` validation is weaker than emitter completion configs.

**Verify:** type tests compile with `vp check`; runtime tests for catch-less promise
still work; tests for invalid empty actor config fail typecheck where expected.

### Step 7 — Fix events list typing and deduplication

**Files:** `packages/app/src/machine/machine.ts`,
`packages/app/src/interpreter/types.ts`, `packages/options/src/internal/events.ts`

**Change:**

- Type `__eventsList`/`eventsList` using the full event-name union (custom `eventMap`
  names plus actor-derived `::next`/`::error`/`::then`/`::catch`/`child::on::*`
  names), not just `keyof ContractEventsMapOf<Ct>`.
- Deduplicate `constructEventsMap` output (preserve first occurrence order) so
  repeated events across states do not produce duplicate entries in `eventsList` and
  subscriber/reducer event arrays.
- Update `Subscriber`/`toAction`/`toPredicate`/`toDelay` callers if their event-list
  types need the widened union.

**Why:** runtime `eventsList` already includes actor events; the public type
under-approximates it and duplicates waste work.

**Verify:** type test comparing `eventsList` element type to expected event-name
union including promise/emitter/child events; runtime test asserting deduplicated
`eventsList` for a machine with repeated event names.

### Step 8 — Make machine/interpreter construction and getters cheaper/safer

**Files:** `packages/app/src/machine/machine.ts`,
`packages/app/src/interpreter/interpreter.ts`

**Change:**

- Stop calling `machine.renew` twice: constructor passes `machine` to `__init` or
  `__init` accepts an already renewed machine; keep one renewal point.
- Split `__elements` into cheap getters so `Machine.context`/`pContext`/`options` do
  not clone `config`; clone only where mutation isolation is required (`renew`,
  `provideOptions` snapshots).
- Replace `structuredClone` in hot getters with a targeted clone helper or
  document/enforce primitive JSON context constraints; add tests for context
  containing non-cloneable values or explicitly verify expected error behavior.
- Remove unused `this.__value = ...` duplicate assignments in `softReset`/`__init`.

**Why:** avoids unnecessary deep cloning on every getter read and double machine
cloning per `interpret`.

**Verify:** existing machine tests pass; add a test that `machine.context` does not
mutate shared config/context and measure no regression in targeted tests.

### Step 9 — Unify strict/normal error reporting for async and actor failures

**Files:** `packages/app/src/interpreter/interpreter.ts`

**Change:**

- Add a small `_reportErrorOrWarning(message)` helper: strict mode uses `_addError`
  (and existing `__throwing` semantics), normal mode uses `_addWarning`.
- Route unsupported async action/guard/child returns and promise settlement/finally
  failures through it (replacing direct `_addWarning` at `2217-2226`, `2258-2269`,
  `2852-2863`, `2977-2986`).
- Keep behavior that unsupported returns are ignored and promise handler failures do
  not reject unhandled.

**Why:** strict mode currently only warns for async/actor errors, so callers relying
on strict mode miss invalid async usage and settlement failures.

**Verify:** tests for async action/guard/child in strict vs normal mode assert
error/warning collector differences; update `promises.coverage.test.ts` expectations
to match chosen modes.

### Step 10 — Clean stale sync/async surfaces and deprecated-name leakage

**Files:** `packages/app/src/index.ts`, `packages/app/src/types/index.ts`,
`packages/app/src/interpreter/options.types.ts`,
`packages/app/src/machine/options.types.ts`, `packages/app/src/machine/types.ts`,
`packages/app/src/machine/types.types.ts`, `packages/app/src/machine/machine.ts`,
`packages/app/src/interpreter/interpreter.ts`,
`packages/app/src/exports/interpret.ts`, `packages/app/src/utils/fn.ts`,
`packages/app/src/machine/functions/fnMap.ts`,
`packages/app/src/machine/functions/types.ts`,
`packages/options/src/plugins/anyMachine.ts`,
`packages/options/src/plugins/types.ts`,
`packages/options/src/plugins/addons/types.ts`,
`packages/options/src/plugins/merge.ts`

**Change:**

- Replace `MaybePromise<R>` in `CommonChildFunction2` with synchronous `FnR<Ct, R>`;
  remove `CommonChildFunction2` duplicate if `ChildFunction2` covers it.
- Remove active async-only implementations/types (`toPredicate.async`,
  `AsyncPredicateMap`, `IsAsyncConfig`/`IsPromise`/`IsAsyncFn`/`IsAsyncFnMap` if
  unused, `isAsyncFnMap`/`isFnPromise` if unused); keep deprecated exported aliases
  only where required.
- Use single primary names (`Machine`, `Interpreter`, `Action`, `Transition`,
  `Emitter`, `PromiseConfig` etc.) and keep `Sync*`/`Async*` as type-only deprecated
  aliases; remove `SyncPerform*` imports from active interpreter implementation in
  favor of `Perform*` names.
- Keep `Machine.TYPE`/`Interpreter.TYPE` at `'async'` for compatibility if required,
  but narrow `MachineType`/`AnyMachine.TYPE` to the actual runtime value (or document
  the compatibility union); remove `sync` stripping in `interpret.ts` only if no
  consumer config still types `sync`.
- Deduplicate `UtilityPair` between `packages/options/src/plugins/types.ts` and
  `packages/options/src/plugins/addons/types.ts`; update stale JSDoc mentioning "sync
  flag selects…" in `packages/contract/src/internal/options.ts` and
  `packages/options/src/plugins/merge.ts` (promises missing in doc list).

**Why:** removes contradictory type/API surface and dead code while preserving
one-release aliases.

**Verify:** `vp check` across packages and targeted type tests; grep for active
`SyncPerform`/`AsyncPredicateMap`/`MaybePromise` usages; update affected tests
(`packages/__tests__/utilities/options/types.test-d.ts`,
`packages/__tests__/options/src/registry.test.ts`) if aliases changed.

### Step 11 — Fix CLI type extraction/regeneration and config evaluation gaps

**Files:** `packages/cli/src/core/helpers/extract.ts`,
`packages/cli/src/core/helpers/evaluate.ts`,
`packages/cli/src/core/helpers/serializeTypes.ts`,
`packages/cli/src/core/generator.ts`, `packages/cli/src/core/helpers/index.ts`,
`packages/cli/src/core/helpers/pContext.ts`

**Change:**

- When `createMachine('name', config)` / `createContract('name', config)` has no
  third argument, `extractMachineInfo` must not silently emit `DEFAULT_TYPES`; read
  the previous generated entry for that name (from existing `app.gen.ts` parsed
  before emission) and preserve its `context`, `pContext`, `eventMap`, `actorsMap`,
  `tags` fields; if none exists, emit `DEFAULT_TYPES` and warn.
- Update `generator.ts` to load existing entries before processing files and pass
  them to `extractMachineInfo`/`emitRegisterEntry`, so regeneration does not degrade
  typed named entries.
- Extend `evaluateNode` to handle `SatisfiesExpression`, `ParenthesizedExpression`,
  and imported config identifiers (same resolution strategy as `serializeTypes` local
  named-import support).
- Extend `serializeTypes.resolveIdentifier` to report a warning when a third
  argument/identifier cannot be resolved; cover namespace imports/type aliases or
  explicitly warn + fallback to `any`; add tests for `satisfies`, imported `types`,
  imported `config`, and catch-less promise schemas.
- Remove dead `pContext.ts` export/usage or redirect it to `serializeTypes` so only
  one serializer exists.

**Why:** the new named-call API becomes unusable on regeneration without preserving
existing entries; current evaluator/resolver silently loses or skips typed configs.

**Verify:** CLI tests in `packages/cli/src/core/helpers/extract.test.ts`,
`packages/cli/src/cli.test.ts`, `packages/cli/src/commands/generate.test.ts`:
no-third-arg named call preserves previous entry; absent entry warns; `satisfies`
config and imported identifiers extract correctly; regenerate checked-in `app.gen.ts`
files.

### Step 12 — Correct docs and API documentation mismatches

**Files:** `packages/app/README.md`, `packages/app/src/exports/createMachine.ts`,
`packages/app/src/machine/machine.ts` JSDoc,
`packages/contract/src/internal/options.ts` JSDoc,
`packages/options/src/plugins/merge.ts` JSDoc

**Change:**

- Replace `service.addOptions`/`machine.addOptions` mentions with
  `provideOptions`/`provide` and clarify that machine `provideOptions` returns a new
  machine while interpreter `provideOptions` mutates the service.
- Describe promise re-entry as “leaving a state path and entering it again restarts
  the source”; note self-target transitions do not re-enter and `softReset`/`reset`
  reinitialize/restart initial-state promises.
- Document `__longRuns` as removing `DEFAULT_MAX_TIME_PROMISE` while the absolute
  `MAX_TIMEOUT` cap remains; document timeout rejection payloads as strings and
  settlement/finally error routing in strict vs normal mode (per Step 9).
- Update `Symbol.asyncDispose` description to match Step 1 behavior (does not wait
  unless implemented; if Step 1 aborts synchronously, state “aborts running promise
  timers/entries without awaiting source settlement”).
- Update guards section to state sequential short-circuit behavior (once Step 4
  lands) and missing-guard strict/normal behavior.
- Update `MergeOptions` docs to include `actors.promises`; update
  `emitters`/`promises` JSDoc stale sync/async wording.

**Why:** docs currently promise APIs/behavior that do not exist (addOptions,
asyncDispose waiting, guard short-circuit, timeout removal).

**Verify:** review doc snippets against tests; run docs tests if present;
`vp test docs/tan-react`/targeted tests if configured, otherwise grep for stale
claims.

### Step 13 — Add regression tests for all new behavior

**Files:**

- `packages/__tests__/core/src/interpreters/promises/promises.test.ts`
- `packages/__tests__/core/src/interpreters/promises/promises.coverage.test.ts`
- `packages/__tests__/helpers/src/states/resolveNode.test.ts`
- `packages/__tests__/helpers/src/transitions/promises.test-d.ts`
- `packages/__tests__/options/src/overloads.test-d.ts`
- new/extended emitter/child/guard tests under
  `packages/__tests__/core/src/interpreters/` and
  `packages/__tests__/core/src/emitters/`

**Change:**

- Runtime tests: initial-state promise + `softReset` restart and stale settlement
  ignored; promise settlement ignored after `stop`; repeated reset context
  restoration; send after reset uses reset state; self-target does not restart while
  leave/re-enter does; emitter/child target transitions change state;
  pauses/stop/dispose abort behavior; guard short-circuit with spy; strict vs normal
  error/warning routing; eventsList dedupe; resolved node shape assertions.
- Type tests: promise source return type matches `actorsMap.promises[id].then` (and
  mismatch rejected); catch-less promise event union; multiple promise payload
  unions; optional `finally` guards/actions extraction; named and unnamed source
  typing.
- CLI tests: no-third-arg register preservation, `satisfies` config, imported
  config/types resolution, unresolved identifier warning.

**Why:** locks in behavior and prevents regressions; addresses the previously missing
coverage list.

**Verify:** targeted tests first, then full suite.

### Step 14 — Regenerate generated files and snapshots affected by CLI changes

**Files:** `packages/__tests__/{core,helpers,contract,options}/src/app.gen.ts`,
`apps/editor/src/app.gen.ts`, `apps/graph-app/src/services/app.gen.ts`,
`packages/machines/src/machines/app.gen.ts`, CLI snapshot/expectation tests under
`packages/cli/src/**`

**Change:** run generation after Step 11 and commit only expected diffs; update any
CLI snapshot expectations for warnings/preserved entries; verify generated entries
remain valid against required `RegisterType` fields.

**Why:** CLI extraction changes affect generated TypeScript files and test
expectations.

**Verify:** `vp run generate` in each package with a `generate` script
(`packages/__tests__/core`, `helpers`, `contract`, `options`) plus app/machine
commands where defined; inspect `git diff --stat`; run `vp check`.

## 5. Validation

1. Targeted behavior tests:
   - `vp test packages/__tests__/core/src/interpreters/promises`
   - `vp test packages/__tests__/core/src/interpreters`
   - `vp test packages/__tests__/core/src/emitters`
   - `vp test packages/__tests__/helpers/src/states/resolveNode.test.ts`
   - `vp test packages/__tests__/helpers/src/transitions`
   - `vp test packages/__tests__/options/src/overloads.test-d.ts`
   - `vp test packages/cli`
2. Build workspace packages used by tests: `vp run -r pack` (or `vp run -r pretest`).
3. Type/lint/format: `vp check`; run after Steps 5, 6, 9 and 10 (type-surface steps),
   then at the end.
4. Regenerate: run `vp run generate` in `packages/__tests__/core`, `helpers`,
   `contract`, `options`; run `app-cli generate` for `apps/editor`, `apps/graph-app`,
   `packages/machines` where configured.
5. Full suite: `vp test`.

## 6. Risks & rollback

- **Lifecycle changes:** `softReset`/`reset` and `stop` semantics are behavior
  changes; tests relying on old stale-state behavior or warning-only strict mode may
  fail. Mitigate with focused tests and a dedicated rollback of interpreter lifecycle
  commits.
- **Emitter/child target application:** fixing target transitions can change runtime
  behavior for existing machines with emitter/child targets. Verify existing
  emitter/child tests and add explicit target tests.
- **Promise type wiring:** mapped promise source return types may cause type errors
  in existing fixtures where sources intentionally return `Promise<any>` or
  mismatched values. Keep a loose fallback for untyped register/actor maps and update
  fixtures deliberately.
- **Strict-mode error routing:** existing tests using default strict mode and
  expecting warnings (`promises.coverage.test.ts`, unsupported-async tests) must be
  updated intentionally; document the breaking behavior in the migration notes.
- **CLI preservation logic:** preserving previous `Register` entries when no `types`
  argument exists must handle renames/deleted files and avoid reusing entries for a
  changed name; include warnings and tests. Regenerate all `app.gen.ts` after
  changing extraction.
- **Type/alias cleanup:** removing active async code and renaming exports can break
  downstream imports; keep deprecated type-only aliases for
  `Sync*`/`Async*`/`UtilityMode`/`UtilityPair` and verify with `vp check` and the
  `test-libs` skill if needed.
- **Rollback:** changes are source/type/config only with no persisted data; revert in
  dependency order `contract → options → app → cli → generated files → tests/docs`,
  or revert per-step commits. Regenerate `app.gen.ts` after reverting `Register`/CLI
  changes.

## 7. Out of scope

- Promise cancellation/AbortController support for the underlying source function
  beyond aborting the current timeout race.
- Per-actor timeout customization or replacing
  `DEFAULT_MAX_TIME_PROMISE`/`MAX_TIMEOUT` with a new scheduler.
- Removing deprecated `Sync*`/`Async*` aliases in this release.
- Reworking CLI dynamic schema evaluation beyond static/supported
  `type(...)`/identifier forms.
- Changing the state machine's general self-transition/config-diff semantics beyond
  defining promise re-entry behavior.
- New UI/docs features unrelated to the corrected claims.
