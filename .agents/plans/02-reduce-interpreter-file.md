#02 => Reduce `interpreter.ts` by extracting runtime modules

## 1. Goal

Reduce `packages/app/src/interpreter/interpreter.ts` from 3,067 lines to under 1,200
lines by extracting cohesive runtime logic into internal modules, while preserving
every public export, type signature, and runtime behaviour. The split must also bring
every emitted file under `packages/app/lib/interpreter/` below the 10 kB brotli size
limit enforced by `.size-limit.ts`.

## 2. Context

- `packages/app/src/interpreter/interpreter.ts` contains a single
  `Interpreter<Ct, L>` class from L114-3017, plus type aliases and `interpret` from
  L3019-3067. Current composition: ~1,600 code lines, ~1,098 JSDoc/comment lines,
  ~370 blank lines.
- Public entry points and exports that must not change:
  - `Interpreter`, `InterpreterFrom`, `Interpreter_F`, `interpret` in
    `interpreter.ts`.
  - Re-exports via `packages/app/src/interpreter/index.ts`.
  - Type re-exports in `packages/app/src/types/index.ts` (L216-220).
  - Creation wrapper in `packages/app/src/exports/interpret.ts`.
  - `InterpreterProvideMachineOptions_F` in
    `packages/app/src/interpreter/options.types.ts`.
- No class extends `Interpreter` inside this repository (checked with
  `extends Interpreter`), but `protected` members are part of the package's internal
  surface and are emitted in `packages/app/lib/interpreter/interpreter.d.ts`. Keep
  existing `private`/`protected` modifiers on existing members.
- The class relies heavily on private fields and arrow-function members that are
  passed as callbacks (`__pause`, `__start`, `__open`, `__close`, `__resume`,
  `__stop`, `__dispose`, `__unsubscribe`, `toActionFn`, `toPredicateFn`,
  `__executeAction`, `__executePredicate`, `__executeDelay`, `__performDelay`,
  `__executeActivity`). Arrow-property binding and callback order must be preserved.
- Path alias `#interpreter/*` -> `./src/interpreter/*` and `#interpreter` ->
  `./src/interpreter/index.ts` are declared in `packages/app/tsconfig.json` (L26-27).
  New runtime files can live under `packages/app/src/interpreter/runtime/` and import
  existing aliases such as `#actions`, `#actor`, `#constants`, `#events`, `#guards`,
  `#machine`, `#states`, and `#utils`.
- Main test suites covering the class:
  - `packages/__tests__/sync/src/interpreters/**`
  - `packages/__tests__/async/src/interpreters/**`
  - Additional consumers in `packages/__tests__/helpers`,
    `packages/__tests__/options`, `packages/__tests__/utilities`, and
    `packages/__tests__/valibot`.
- Root validation setup: `vite.config.ts` defines `lint`, `test:only`, and size
  tasks; `package.json` exposes `vp` scripts. Coverage is enabled by default in
  `vite.config.ts` and typecheck is enabled for tests.
- `.size-limit.ts` applies a `10 kB` brotlied limit to every `packages/*/lib/**/*.js`
  and `packages/*/lib/**/*.d.ts` file. Current measured sizes for the interpreter:
  - `packages/app/lib/interpreter/interpreter.js`: ~14.31 kB brotlied (fails).
  - `packages/app/lib/interpreter/interpreter.d.ts`: ~9.03 kB brotlied (passes, but
    has little headroom). The extraction must split both runtime code and
    declarations/docs across files rather than increasing the limit in
    `.size-limit.ts`.

## 3. Assumptions

- Behaviour must stay identical, including ordering of scheduler callbacks,
  subscriber flushes, activity/timeout starts, child/promise collection, and
  self-transition loops.
- Only the internals of `interpreter.ts` are reorganised. No new runtime dependency
  is added.
- Existing private/protected member names on `Interpreter` stay available so existing
  `packages/__tests__/helpers/src/interpreters/types.test-d.ts` and consumer typings
  remain valid.
- JSDoc for moved code moves with it. Public members keep their JSDoc in
  `interpreter.ts`; private helpers keep documentation in their new modules.
- Latent issues observed while reading (for example collector arrays being appended
  again in `softReset` through `__init`) are intentionally not fixed by this plan;
  preserve current behaviour exactly.
- Extracted runtime functions receive narrow callback host objects from the class
  rather than changing field visibility. No new file imports the `Interpreter` class
  at runtime; use `import type` where type references are needed to avoid circular
  runtime imports.

## 4. Steps

### Step 1 — Record baseline and run the interpreter suites

- Files: none (read-only baseline).
- Run `wc -l packages/app/src/interpreter/interpreter.ts` and record the starting
  line count (currently 3,067).
- Run the closest existing suites before editing:
  - `vp test run packages/__tests__/sync/src/interpreters`
  - `vp test run packages/__tests__/async/src/interpreters`
- Run `vp run size` and record the expected baseline failure on
  `packages/app/lib/interpreter/interpreter.js`.
- Why: establish a known test baseline and a known size-limit baseline so regressions
  are attributable to a single extraction step.
- Verify: both test commands pass, and the recorded baseline is used to compare final
  source and emitted-file sizes.

### Step 2 — Extract pure helpers

- Create `packages/app/src/interpreter/runtime/helpers.ts`.
- Move these self-contained helpers out of `Interpreter`:
  - `__isInsideValue2` (currently L312-322) -> exported
    `isInsideValue(sv: StateValue, value: string): boolean`, preserving the
    empty/`DEFAULT_DELIMITER` short-circuit, `decomposeSV`, `replaceAll`, and
    `includes` behaviour.
  - `__getFrom` (L641-644) -> `getFromId(id: string): string`.
  - `__mapperFn` (L877-879) -> `mapMethod(key)`.
  - `__displayConsole` (L984-986) -> `formatMessages(messages)`.
  - The interval range validation inside `_pauser` (L1890-1904) ->
    `checkActivityInterval(id, interval, addWarning)` returning `true` when the
    warning indicates the activity must be paused.
- In `interpreter.ts`, keep the protected members (`__isInsideValue`,
  `__isInsideValue2`, `__getFrom`, `__displayConsole`, `_pauser`, `__mapperFn`) as
  thin delegations or assignments so protected member names remain stable.
- Why: removes logic with no `Interpreter` state dependency and establishes the
  runtime folder.
- Verify: `vp test run packages/__tests__/sync/src/interpreters/activities` and
  `vp test run packages/__tests__/async/src/interpreters/activities` pass; `vp fmt`
  leaves the new file clean.

### Step 3 — Unify actor configuration collection

- Create `packages/app/src/interpreter/runtime/configs.ts`.
- Replace the three near-identical collectors:
  - `__collectEmitterConfigs` (L758-777; filter `'next' in actor`),
  - `__collectChildrenConfig` (L792-809; filter
    `'on' in actor || 'contexts' in actor`),
  - `__collectPromiseConfigs` (L827-848; complement: none of `next`, `on`,
    `contexts`), with one function `collectActorConfigs(flat)` that walks
    `machine.flat` once and returns `{ emitters, children, promises }` entries using
    the exact same predicates and `{ ...actor, id }` shape.
- In `__init` (L523-525), replace the three calls with a single call to
  `collectActorConfigs(this.__machine.flat)` and push each group into the existing
  `__collectedEmitterConfigs`, `__collectedChildrenConfig`, and
  `__collectedPromiseConfigs` arrays, preserving current append-on-`__init`
  semantics.
- Why: removes duplicated object-walking/filter logic (~90 lines) and keeps actor
  classification in one place.
- Verify:
  `vp test run packages/__tests__/sync/src/interpreters/children.test.ts packages/__tests__/async/src/interpreters/children.test.ts`
  and the promise / emitter suites pass.

### Step 4 — Extract diagnostics and subscription state helpers

- Create `packages/app/src/interpreter/runtime/diagnostics.ts`.
  - Move `__throwing` (L993-1019) to
    `runDiagnostics({ mode, errors, warnings, addError, addWarning })`, preserving
    strict/normal logging and throw order.
  - Move `__returnWithWarning` (L1929-1938) to
    `returnWithWarning(out, messages, addWarning)`.
  - Keep the `_errorsCollector` / `_warningsCollector` fields and test getters on the
    class; pass them into the helper.
- Create `packages/app/src/interpreter/runtime/subscriptions.ts`.
  - Move `subscribe` (L1178-1190) and `__subscribe` (L1200-1207) into a
    `createSubscriberFor(...)` helper that accepts `events`, the target
    `Set<Subscriber>`, current state, and `createSubscriber`.
  - Move `__flush` (L918-921) to `flushSubscribers(inner, publicSets, snapshot)`
    preserving inner-before-public order and `Object.freeze(this.__cloneState)`.
  - Move `__cloneState` (L1660-1674) to a `cloneState(state, contexts)` helper
    preserving the live `pContext` getter/setter semantics.
  - Move `__uncache` (L489-501) to a helper accepting subscribe, `getFromId`,
    cannotPerform, and the entries; preserve `deepEqual` comparator.
- Replace class bodies with delegation to these helpers while keeping arrow
  properties and public method signatures intact.
- Why: removes stateful boilerplate and is a low-risk area to validate the
  callback-host pattern before larger runtime extractions.
- Verify: `packages/__tests__/sync/src/interpreters/subscriber*.test.ts` and
  `packages/__tests__/async/src/interpreters/subscriber*.test.ts` pass.

### Step 5 — Extract action, predicate, resolver, and context runtime

- Create `packages/app/src/interpreter/runtime/actions.ts`.
  - Move `__executeAction` (L2217-2234), `__performActions` (L2241-2247),
    `__performsExtendedActions` (L2190-2208), `__performForceSendAction`
    (L2170-2181), `__performSendToAction` (L1633-1636), `__performResendAction`
    (L1645-1653), `__performPredicate` (L2258-2269), `__executePredicate`
    (L2280-2285), `__performPredicates` (L2294-2301), and `__mergeContexts`
    (L1683-1699).
  - Define a narrow `ActionsHost<Ct>` with the state/context/status operations used
    by these functions. Do not import `Interpreter` as a value.
- Create `packages/app/src/interpreter/runtime/resolvers.ts`.
  - Move the resolver bodies of `toActionFn` (L1970-1980), `toPredicateFn`
    (L1989-1996), `toDelayFn` (L2005-2013), `toChildFn` (L2022-2030), `toEmitterSrc`
    (L2039-2046), and `toPromiseSrc` (L2055-2062) into
    `createResolvers({ machine, returnWithWarning })`, preserving warning text and
    the existing `toAction`, `toPredicate`, `toDelay`, `toChildSrc`, `toEmitterSrc`,
    and `toPromiseSrc` calls/argument order.
  - Keep the public method names on `Interpreter` because `AnyInterpreter` declares
    them.
- Add a private host builder/adapter on `Interpreter` that exposes only the members
  needed by these modules via getters/setters and bound arrow callbacks. Cache it on
  the instance so hot paths do not allocate a fresh host per event.
- Keep each new module small enough that its emitted `.js` and `.d.ts` files stay
  under 10 kB brotlied; if the proposed boundaries would exceed that, split the
  module by concern (for example actions vs. resolvers) instead of merging them.
- Why: centralises action/predicate execution and removes repeated resolver
  scaffolding (~250 lines).
- Verify: sync/async interpreter suites and `vp check` pass; specifically exercise
  action, guard, and context-heavy fixtures under
  `packages/__tests__/sync/src/machines` and `packages/__tests__/async/src/machines`
  if those suites exist as configured by the project Vite configs.

### Step 6 — Extract activities, timers, and `after` scheduling

- Create `packages/app/src/interpreter/runtime/activities.ts`.
- Move:
  - activity lookup/cache lifecycle: `__collectedActivities` (L584-596),
    `__currentActivities` (L603-616), `__performActivities` (L621-623),
    `__pauseAllActivities` (L628-630);
  - timeout cache control: `__pauseAllTimeouts` (L649-651), `__resumeAllTimeouts`
    (L656-661), `__disposeInvalidTimeouts` (L667-674), `__disposeAllTimeouts`
    (L679-686);
  - activity actions: `__performPauseActivityAction` (L1447-1450),
    `__performResumeActivityAction` (L1457-1460), `__performStopActivityAction`
    (L1467-1470);
  - delay/activity execution: `__performDelay` (L1710-1713), `__executeDelay`
    (L1724-1729), `__executeActivities` (L1746-1802), `__executeTimeout`
    (L1832-1855), `__executeActivity` (L2493-2513);
  - `after` scheduling: `__performAfter` (L2417-2458), `__collectedAfters`
    (L2465-2477).
- Keep `createInterval`, `createTimeout`, `__cachedIntervals`, `__cachedTimeouts`,
  and the protected method names on `Interpreter`; pass them through the host object.
- Preserve exact cache reuse/rebuild rules (`idle`/`paused` replacement, interval
  callback evaluation order, `DEFAULT_MIN_ACTIVITY_TIME` / `DEFAULT_MAX_TIME_PROMISE`
  warnings).
- Why: moves the timing-heavy code (~330 lines) into a focused module and keeps timer
  state controlled by the facade. If the emitted `activities.js` or `activities.d.ts`
  approaches or exceeds 10 kB brotlied, split `after` scheduling from
  interval/timeout execution.
- Verify: the full activities suites in sync and async pass, including
  `delay.tooShort`, `delay.tooLong`, `delay.notDefined`, and `after` coverage tests.

### Step 7 — Extract actor runtimes (children, emitters, promises)

- Create `packages/app/src/interpreter/runtime/actors.ts`.
- Move:
  - pausable emitter handling: `__startPausables`, `__resumePausables`,
    `__stopPausables`, `__pausePausables` (L701-743) and `__collectPausables`
    (L2587-2639);
  - child services: `__startChildren`, `__pauseChildren`, `__stopChildren`,
    `__resumeChildren` (L926-975), `__collectChildren` (L2739-2843), `__executeChild`
    (L2852-2864), and `__sendTo` (L2999-3007);
  - promise actors: `__collectedPromises` (L2869-2874), `__promiseGeneration`
    (L2880), `__promiseSource` (L2894-2898), `__collectPromises` (L2904-2937), and
    `__settlePromise` (L2948-2987).
- Because these methods mutate class-owned arrays/scalars, keep the storage fields on
  `Interpreter` and expose get/set accessors plus bound callbacks on the actor host.
  Preserve generation pruning, abort-on-exit, `longRuns` timeout selection, child
  `on`/`contexts` subscriptions, and emitter subscription callback order.
- Why: this is the largest independent domain block (~400 lines) and removes nested
  collection pipelines from the main class.
- Verify: `packages/__tests__/async/src/interpreters/children.test.ts`,
  `packages/__tests__/async/src/interpreters/promises/*.test.ts`,
  `packages/__tests__/sync/src/interpreters/children.test.ts`, and emitter suites
  pass.

### Step 8 — Extract the transition pipeline

- Create `packages/app/src/interpreter/runtime/transitions.ts`.
- Move:
  - event scheduling: `__changeEvent` (L556-563) and `__changeEventInternal`
    (L572-577);
  - config transition analysis: `__proposedNextSV` (L1427), `proposedNextConfig`
    (L1436-1440), `_performConfig` (L1408-1418), `__diffNext` (L1479-1522),
    `__preNext` (L1529-1563);
  - guards/actions: `__performTransition` (L2312-2333), `__performTransitions`
    (L2344-2352), `__performFinally` (L2359-2379);
  - `always`/self transitions: `__collectedAlways` (L2395-2407), `__performAlways`
    (L2523-2527), `__collectedSelfTransitions0` (L2534-2553),
    `__collectedSelfTransitions` (L2560-2580), `__performSelfTransitions`
    (L2644-2652);
  - send pipeline: `send` (L1620-1624), `__presend` (L2661-2685), `_next`
    (L2692-2712), `__send` (L2719-2732), `__performConfig` (L1588-1604), `_iterate`
    (L1611), and `__throwMaxCounter` (L1570-1579).
- Also extract the pure pieces used by `__diffNext`/`__extractTransitions`
  (`__extractTransitions` L1286-1327, `possibleEvents` L1334-1336, `canEvents`
  L1345-1347, `__cannotPerformEvents` L1356-1360, `sender` L1371-1379) into
  `packages/app/src/interpreter/runtime/selectors.ts` or keep them delegating to pure
  functions from `runtime/helpers.ts` / a new `runtime/transitions.helpers.ts`.
  Prefer a pure `extractTransitions(flat, event)` and keep event-type matching logic
  identical.
- Preserve exact ordering: exit actions, transition actions, entry actions; guard
  evaluation before actions; internal `AFTER_EVENT`/`ALWAYS_EVENT` change before
  transitions; `__sent` toggling around `__presend`; and `__performStates`/`__flush`
  call order.
- Why: removes the largest orchestration cluster (~450 lines) and splits pure
  transition selection from side-effecting execution.
- Verify: self-transition suites (`selftransitions/*.test.ts`), parallel-atomic,
  filter-erase, composition, legacy-options, and `interpret.no.textra.args` tests
  pass in both sync and async projects.

### Step 9 — Extract lifecycle and scheduler control

- Create `packages/app/src/interpreter/runtime/lifecycle.ts`.
- Move:
  - initialization/reset: `__init` (L509-529), `softReset` (L534-539), `reset`
    (L544-547);
  - run control: `start` (L1024-1042), `pause` (L1094-1102), `resume` (L1107-1117),
    `stop` (L1122-1134);
  - state/status scheduling: `__performStates` (L1049-1052), `__setStatus`
    (L1061-1068), `__schedulers` (L1075-1082), `__stopSchedulers` (L1087-1089),
    `__initSchedulers` (L2157-2162);
  - disposal: `dispose`, `[Symbol.dispose]`, `[Symbol.asyncDispose]` (L2068-2087).
- Keep public/protected names on `Interpreter` and pass lifecycle dependencies
  through a cached host object. Preserve scheduler creation order (contexts, value,
  event, status) and the exact `start`/`pause`/`resume`/`stop` call sequence.
- Why: moves the remaining lifecycle coordinator (~250 lines) and leaves
  `interpreter.ts` as a facade and state owner. Ensure the lifecycle module stays
  below the 10 kB brotli per-file limit.
- Verify: interpreter lifecycle tests in
  `packages/__tests__/sync/src/interpreters/interpreter.test.ts` and
  `packages/__tests__/async/src/interpreters/composition.test.ts` pass, along with
  the pause/resume/stop paths covered by activities/children suites.

### Step 10 — Slim `Interpreter` and move factory types

- Create `packages/app/src/interpreter/runtime/factory.ts` (or
  `packages/app/src/interpreter/factory.ts` if no runtime helpers are needed)
  containing `MachineLegacyOf`, `InterpreterFrom`, `Interpreter_F`, and `interpret`
  moved from L3019-3067.
- Re-export these symbols from `packages/app/src/interpreter/interpreter.ts` so
  existing imports from `#interpreter/interpreter` and
  `packages/app/src/types/index.ts` remain valid.
- In `packages/app/src/interpreter/interpreter.ts`:
  - remove all moved implementations and now-unused imports;
  - keep fields, constructor, public getters/setters, public API wrappers, and the
    cached host adapters;
  - keep arrow-function properties where methods are passed as callbacks or where
    `this` binding is part of current behaviour;
  - make sure `dispose`, `[Symbol.dispose]`, `[Symbol.asyncDispose]`, `start`,
    `pause`, `resume`, `stop`, `send`, `subscribe`, `provideOptions`, `provide`,
    `renew`, `machine`, and all existing getters are still declared on the class with
    the same signatures.
- Why: completes the reduction and leaves `interpreter.ts` focused on the public
  facade and owned state. Because the emitted `.d.ts` currently has little headroom
  under the 10 kB brotli limit, moving private/protected implementations and their
  docs out of the class declaration is required; keep public facade declarations and
  their JSDoc intact.
- Verify: `wc -l packages/app/src/interpreter/interpreter.ts` is at most 1,200 lines
  and no file under `src/interpreter/runtime/` exceeds roughly 700 lines.
  `vp run pack` succeeds and the public declarations in
  `packages/app/lib/interpreter/interpreter.d.ts` still expose every public member
  used by `InterpreterFrom`, `AnyInterpreter`, and downstream apps.

### Step 11 — Final cleanup and full validation

- Files: `packages/app/src/interpreter/interpreter.ts`,
  `packages/app/src/interpreter/runtime/*.ts`, and
  `packages/app/src/interpreter/index.ts` only if exports need adjusting.
- Remove unused imports/helpers and stale comments that described logic now in
  runtime modules. Do not delete public JSDoc from facade members.
- Run `vp run lint` (runs `vp fmt && vp lint --fix`) and confirm no formatting,
  import-order, or lint diagnostics remain.
- Run `vp check` and `vp test` from the repository root.
- Run `vp run -r pack` so generated `lib/` and declarations are checked.
- Run `vp run size` and confirm no `packages/app/lib/interpreter/**/*.js` or `.d.ts`
  file exceeds 10 kB brotlied. If any module is over the limit, split that module
  along its existing concern boundary and repack instead of raising the limit in
  `.size-limit.ts`.
- Verify public API compatibility with existing type tests under
  `packages/__tests__/helpers/src/interpreters/types.test-d.ts`.
- Why: ensures the split is mechanically clean, covered by the full suite, and
  resolves the existing bundle-size failure.
- Verify: all commands pass; the final `wc -l` target is met and `vp run size`
  reports no failure for interpreter files.

## 5. Validation

Run from the repository root after implementation:

```sh
vp fmt
vp run lint
vp check
vp test
vp run -r pack
vp run size
wc -l packages/app/src/interpreter/interpreter.ts
wc -l packages/app/src/interpreter/runtime/*.ts
```

Check brotli sizes of emitted interpreter files directly if needed:

```sh
node -e "const fs=require('fs'),z=require('zlib');for(const f of fs.readdirSync('packages/app/lib/interpreter').filter(f=>/\\.(js|d\\.ts)$/.test(f))){const p='packages/app/lib/interpreter/'+f;const b=fs.readFileSync(p);console.log(p, z.brotliCompressSync(b).length)}"
```

Targeted regression runs during the individual steps:

```sh
vp test run packages/__tests__/sync/src/interpreters
vp test run packages/__tests__/async/src/interpreters
```

Optional focused checks:

```sh
vp test run packages/__tests__/sync/src/interpreters/activities
vp test run packages/__tests__/async/src/interpreters/activities
vp test run packages/__tests__/sync/src/interpreters/children.test.ts
vp test run packages/__tests__/async/src/interpreters/children.test.ts
vp test run packages/__tests__/async/src/interpreters/promises
```

## 6. Risks & rollback

- **`this` binding regressions**: many methods are arrow-function class fields and
  are passed directly to `forEach`/`filter`/`map`. Keep them as arrow properties or
  explicitly bind adapter functions. Verify with activity, subscriber, and actor
  suites.
- **Ordering and scheduler regressions**: `start`, `pause`, `resume`, `stop`,
  `__preNext`, and `__presend` rely on exact sequencing of `__setStatus`, `__flush`,
  `__collect*`, and `__perform*` calls. Preserve call order verbatim; do not
  "simplify" sequences.
- **Collector append semantics**: `__init` is called both from the constructor and
  `softReset`; the current collector methods append to their arrays. Step 3 must
  preserve that append behaviour even if it looks unintended.
- **Private/protected visibility**: do not convert existing `private` or `protected`
  members to public just to share state. Use getters/setters and bound callbacks in
  narrow host objects. This keeps the emitted declaration shape for existing members
  stable.
- **Coverage**: new runtime files contribute branch coverage. Moving code unchanged
  should preserve coverage; avoid adding defensive branches that tests do not
  exercise. If coverage drops, inspect the moved condition before altering logic.
- **Circular imports**: runtime modules must not import `Interpreter` as a value.
  Pass dependencies explicitly and use `import type` for generic/type references.
- **Size-limit regressions**: `.size-limit.ts` limits every emitted `.js` and `.d.ts`
  file independently to 10 kB brotlied. Do not merge all extracted runtime helpers
  into one large `runtime.ts`; keep concern-focused modules and split any file that
  approaches the limit. Re-run `vp run -r pack` and `vp run size` after each
  extraction step, since stale `lib/` output can hide declaration growth.
- **Rollback**: each step is independently committable. To roll back one step,
  restore only the files touched by that step from git. To roll back the whole
  refactor, delete `packages/app/src/interpreter/runtime/` and restore
  `packages/app/src/interpreter/interpreter.ts` from the pre-refactor commit.

## 7. Out of scope

- Changing interpreter semantics, scheduler ordering, or public API/type signatures.
- Refactoring `packages/app/src/interpreter/subscriber.ts`, `subscriber.base.ts`,
  `options.types.ts`, or `types.ts`.
- Changing machine, state, transition, actor, or event helper modules outside the new
  `interpreter/runtime/` folder.
- Fixing latent issues in existing logic (including the append-on-reset collector
  behaviour) unless separately requested.
- Rewriting or deleting JSDoc; only moving it alongside extracted code.
- Raising or bypassing the 10 kB limit in `.size-limit.ts`, or altering build/pack
  configuration to work around size failures. The expected fix is splitting emitted
  files, not relaxing the check.
- Adding new dependencies.
