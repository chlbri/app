#02 => Fix app runtime caveats, promise lifecycle, actor transitions and typing gaps

## 1. Goal

Address the remaining caveats found in `@bemedev/app` and its immediate
contract/options/CLI surface: harden interpreter lifecycle and promise cleanup, make
emitter/child transitions apply targets, align resolved node shapes and public types
with runtime, short-circuit guards, wire promise source return typing, clean stale
async/sync surfaces, correct docs, and add regression tests.

Additionally, fully split the monolithic interpreter
([interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L1), currently
3190 lines) into meaningful, cohesive runtime modules so that `interpreter.ts` is
under 1400 lines. The split must cover every concern domain (not only a few helper
functions) and preserve public exports, types and runtime behavior.

## 2. Context

**Status at HEAD `81eca8f7`:** Steps 1–14 below were authored against `f7e84e01` and
have already been implemented on `beta` since then. Their line references describe
`f7e84e01` and several original claims no longer match HEAD (for example `__init` now
resolves `__node`/`__flat`, `__performPredicates` already short-circuits, `toEmitter`
returns `{ src, next, error, complete }`, and `__settlePromise` already ignores
stopped/idle/paused statuses). Verified evidence at HEAD:

- Lifecycle/reset
  ([interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L526)):
  `__resetCollections`
  ([526–545](../../packages/app/src/interpreter/interpreter.ts#L526-L545)),
  `__abortPromises`
  ([518–520](../../packages/app/src/interpreter/interpreter.ts#L518-L520)), cloned
  contexts and re-init in `softReset`
  ([578–582](../../packages/app/src/interpreter/interpreter.ts#L578-L582)), status
  guard in `__settlePromise`
  ([3080–3084](../../packages/app/src/interpreter/interpreter.ts#L3080-L3084)),
  active/terminal guard in `__startService`
  ([1072–1080](../../packages/app/src/interpreter/interpreter.ts#L1072-L1080)).
- Actor target transitions: `__performActorTransitions`
  ([1374–1390](../../packages/app/src/interpreter/interpreter.ts#L1374-L1390)) is
  used by emitters
  ([2741](../../packages/app/src/interpreter/interpreter.ts#L2741)/[2749](../../packages/app/src/interpreter/interpreter.ts#L2749)),
  children ([2905](../../packages/app/src/interpreter/interpreter.ts#L2905)) and
  promises ([3097](../../packages/app/src/interpreter/interpreter.ts#L3097)).
- Resolved shapes: `toEmitter` returns `{ src, next, error, complete }`
  ([to.ts:63](../../packages/app/src/emitters/functions/to.ts#L63)), `toTransition`
  string branch returns `{ target, actions: [], guards: [] }`
  ([toTransition.ts:45](../../packages/app/src/transitions/functions/toTransition.ts#L45)),
  `PromiseActor.src` is optional
  ([promises/types.ts:20-28](../../packages/app/src/promises/types.ts#L20-L28)).
- Guards: `__performPredicates` already loops with early exit
  ([interpreter.ts:2417-2428](../../packages/app/src/interpreter/interpreter.ts#L2417-L2428));
  dead async guard code is removed from
  [toPredicate.ts](../../packages/app/src/guards/functions/toPredicate.ts#L1).
- Promise typing: `PromiseSourcesMap`/`PromiseReturn` in
  [options.ts:380-396](../../packages/contract/src/internal/options.ts#L380-L396) and
  `GetPromisesSrcFromFlat` in
  [types.types.ts:276-284](../../packages/app/src/machine/types.types.ts#L276-L284).
- Promise events: conditional `::catch` in `_PromiseConfigR`
  ([events.ts:124-131](../../packages/contract/src/internal/events.ts#L124-L131)).
- Events list: `EventListOf<...>` typing
  ([machine.ts:124](../../packages/app/src/machine/machine.ts#L124)) and
  deduplicating `constructEventsMap`
  ([events.ts:20-30](../../packages/options/src/internal/events.ts#L20-L30)).
- Single renew / cheap `__elements`: constructor calls `__init(machine, mode)` once
  ([2222–2226](../../packages/app/src/interpreter/interpreter.ts#L2222-L2226)),
  `__init` renews once
  ([547–572](../../packages/app/src/interpreter/interpreter.ts#L547-L572));
  [machine.ts:793-813](../../packages/app/src/machine/machine.ts#L793-L813) and
  [machine.ts:845-862](../../packages/app/src/machine/machine.ts#L845-L862).
- Diagnostics: `_reportErrorOrWarning`
  ([1356–1360](../../packages/app/src/interpreter/interpreter.ts#L1356-L1360)) routes
  async action/guard/child and promise failures by mode.
- Cleanup: no `AsyncPredicateMap`/`toPredicate.async`/`MaybePromise` active usages
  remain; `CommonChildFunction2` is re-exported from
  [types/index.ts:133](../../packages/app/src/types/index.ts#L133); CLI preserves
  previous register entries
  ([extract.ts:160-168](../../packages/cli/src/core/helpers/extract.ts#L160-L168)),
  handles `SatisfiesExpression` and `ParenthesizedExpression`
  ([evaluate.ts:76-77](../../packages/cli/src/core/helpers/evaluate.ts#L76-L77)), and
  `pContext.ts` is gone.
- Docs/tests/generated files already updated (e.g.
  [README.md:2019](../../packages/app/README.md#L2019), promise tests covering
  `softReset`, stale settlement and re-entry).

**Remaining work:** full interpreter split (Step 0). The file is still 3190 lines.
The caveats list below is retained as historical context for Steps 1–14.

Historical record (original `@bemedev/app` implementation on the `beta` branch at
`f7e84e01`; quoted line numbers refer to that commit):

- Interpreter lifecycle and collection live in
  [interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L547): `__init`
  (`509-529`), `softReset` (`534-539`), `reset` (`544-547`), `start` (`1024-1042`),
  `pause` (`1094-1102`), `stop` (`1122-1134`),
  `dispose`/`Symbol.dispose`/`Symbol.asyncDispose` (`2068-2087`).
- `__init` calls `__collectEmitterConfigs`, `__collectChildrenConfig`,
  `__collectPromiseConfigs`, which push into arrays
  ([interpreter.ts:801](../../packages/app/src/interpreter/interpreter.ts#L801),
  [835](../../packages/app/src/interpreter/interpreter.ts#L835),
  [870](../../packages/app/src/interpreter/interpreter.ts#L870)) without clearing
  them; `__collectedPromises` is defined at `2869-2874` and only filtered/pruned in
  `__collectPromises` at `2904-2937`
  ([interpreter.ts:3029](../../packages/app/src/interpreter/interpreter.ts#L3029)).
- `softReset` assigns the same context object (`536`) and `__init` does not update
  `__node`/`__flat`, which are only updated by `_performConfig` (`1408-1418`)
  ([interpreter.ts:578](../../packages/app/src/interpreter/interpreter.ts#L578)).
- Promise settlement runs in `__settlePromise`
  ([interpreter.ts:3073](../../packages/app/src/interpreter/interpreter.ts#L3073));
  `__promiseSource`
  ([interpreter.ts:3018](../../packages/app/src/interpreter/interpreter.ts#L3018))
  wraps sources with `withTimeout` from `@bemedev/better-promise`
  (`DEFAULT_MAX_TIME_PROMISE` unless `longRuns`).
- Emitter subscription handling is in `__collectPausables`
  ([interpreter.ts:2714](../../packages/app/src/interpreter/interpreter.ts#L2714));
  child subscriptions are in `__collectChildren`
  ([interpreter.ts:2862](../../packages/app/src/interpreter/interpreter.ts#L2862));
  both call `__performTransitions` and discard the returned target.
  `__performTransitions`
  ([interpreter.ts:2471](../../packages/app/src/interpreter/interpreter.ts#L2471))
  only executes guards/actions.
- Concrete transitions (`__performTransition`) and transition helpers:
  [toTransition.ts:45](../../packages/app/src/transitions/functions/toTransition.ts#L45),
  [transitions/types.ts:506](../../packages/app/src/transitions/types.ts#L506).
- Resolved emitter conversion had wrong keys: `toEmitter` returned
  `{ src, resolves, catch, finally }`, while
  [emitters/types.ts:48-65](../../packages/app/src/emitters/types.ts#L48-L65)
  declares `{ src, next, error, complete }`; `resolveNode` returns these arrays on
  each node.
- Promise actor types live in
  [promises/types.ts](../../packages/app/src/promises/types.ts#L1), re-exported from
  `packages/app/src/types/index.ts`;
  [machine/types.types.ts:276-284](../../packages/app/src/machine/types.types.ts#L276-L284)
  has `GetPromisesSrcFromFlat`, but options surfaces in
  [options.ts:380-396](../../packages/contract/src/internal/options.ts#L380-L396)
  still typed promise sources as `PromiseFunction<Ct, any>`.
- Contract event helpers:
  [events.ts:64](../../packages/contract/src/internal/events.ts#L64),
  [events.ts:124-131](../../packages/contract/src/internal/events.ts#L124-L131),
  [events.ts:156](../../packages/contract/src/internal/events.ts#L156).
- Guard evaluation: `__performPredicates` mapped all predicates before `.every`, so
  all guards ran eagerly
  ([interpreter.ts:2417](../../packages/app/src/interpreter/interpreter.ts#L2417)).
  [toPredicate.ts](../../packages/app/src/guards/functions/toPredicate.ts#L1) still
  contained `_ToPredicateAsyncF`, `AsyncPredicateMap`, `toPredicate.async` and
  imported `asyncRecursive`.
- Events list: [machine.ts:124](../../packages/app/src/machine/machine.ts#L124) typed
  `__eventsList` from `ContractEventsMapOf<Ct>` only, while
  [machine.ts:505](../../packages/app/src/machine/machine.ts#L505) builds it with
  `constructEventsMap`
  ([events.ts:20](../../packages/options/src/internal/events.ts#L20)), which also
  includes actor-derived events.
- Machine options/context getters clone through `Machine.__elements`
  ([machine.ts:845-862](../../packages/app/src/machine/machine.ts#L845-L862));
  `Interpreter` constructor calls `__init(machine.renew, mode)` (`2102`) and `__init`
  calls `machine.renew` again (`510`).
- Stale sync/async naming remained across `packages/app/src/index.ts`,
  `packages/app/src/types/index.ts`, `packages/app/src/interpreter/options.types.ts`,
  `packages/app/src/machine/options.types.ts`,
  `packages/app/src/machine/types.types.ts`,
  [machine.ts:758](../../packages/app/src/machine/machine.ts#L758),
  [interpreter.ts:2250](../../packages/app/src/interpreter/interpreter.ts#L2250),
  `packages/app/src/exports/interpret.ts`,
  [anyMachine.ts](../../packages/options/src/plugins/anyMachine.ts#L1), and
  `packages/options/src/plugins/addons/types.ts`.
- CLI extraction:
  [extract.ts:160-168](../../packages/cli/src/core/helpers/extract.ts#L160-L168)
  preserves previous register entries;
  [evaluate.ts:12](../../packages/cli/src/core/helpers/evaluate.ts#L12) handles
  `SatisfiesExpression`, `ParenthesizedExpression` and imported identifiers;
  [serializeTypes.ts:73](../../packages/cli/src/core/helpers/serializeTypes.ts#L73)
  handles local variables and named imports;
  `packages/cli/src/core/helpers/pContext.ts` was legacy/dead code and is gone.
- Tests and docs already include promise coverage
  (`packages/__tests__/core/src/interpreters/promises/promises.test.ts`,
  `promises.coverage.test.ts`) and README §9.6, but miss
  lifecycle/reset/stop/self-reentry/emitter-target/guard-short-circuit/type
  correlation cases. README claims (`packages/app/README.md`): `service.addOptions`
  (`572-577`, `1946`, `2000`), `Symbol.asyncDispose` waits for promises (`562-577`),
  guards short-circuit (`1050-1054`), `__longRuns` removes timeout limit
  (`1453-1494`), re-entry restarts (`1492`). At HEAD these are corrected at
  [README.md:1056](../../packages/app/README.md#L1056),
  [README.md:1501-1506](../../packages/app/README.md#L1501-L1506) and
  [README.md:2019](../../packages/app/README.md#L2019).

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
7. The interpreter split is behavior-preserving: public exports, generic parameters,
   member names/visibility, arrow-property binding, JSDoc placement for public
   members, and all ordering semantics stay identical.
8. Use host-object composition rather than class inheritance: runtime modules never
   import `Interpreter` as a value, they receive narrow host interfaces exposing
   getters/setters and bound callbacks for class-owned state. Do not widen existing
   `private`/`protected` modifiers.
9. `packages/app/src/interpreter/interpreter.ts` must stay under 1400 lines, and no
   extracted module may become a new monolith (target roughly ≤ 500 lines; split
   further before approaching the 10 kB brotli limit in `.size-limit.ts`).
   `packages/app/lib/interpreter/interpreter.js` is currently exempt from
   `.size-limit.ts`, but all new emitted `.js`/`.d.ts` files and `interpreter.d.ts`
   remain limited to 10 kB brotlied.
10. Steps 1–14 are already landed at HEAD and kept for traceability; any residual gap
    found while doing them is fixed in the new module owner, never by re-adding code
    to `interpreter.ts`.

## 4. Steps

> Steps 1–14 are already implemented at HEAD `81eca8f7` (see context above). Only
> Step 0 remains to execute.

### Step 0 — Fully split the interpreter into cohesive runtime modules (mandatory)

- **Files**: [interpreter.ts:1](../../packages/app/src/interpreter/interpreter.ts#L1)
  (facade, < 1400 lines) and new modules under
  `packages/app/src/interpreter/runtime/` (`hosts.ts`, `helpers.ts`, `configs.ts`,
  `diagnostics.ts`, `subscriptions.ts`, `lifecycle.ts`, `activities.ts`,
  `emitters.ts`, `children.ts`, `promises.ts`, `actions.ts`, `guards.ts`,
  `transitions.ts`, `self-transitions.ts`, `sending.ts`, `resolvers.ts`), plus
  `packages/app/src/interpreter/factory.ts`.
- **Actions**:
  - [ ] #GSaHlUiWXdqUXd7O23Ot4p34 Supersedes the deleted
        `.agents/plans/02-reduce-interpreter-file.md`. Perform a **full** split, not
        a partial extraction of helper functions: every concern below moves into its
        own cohesive module, leaving
        [interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L1) as a
        facade and state owner with fewer than 1400 lines (current file is 3190 lines
        at `81eca8f7`; target ≤ 1200 lines).
  - [ ] #4eoFkzcT4b8btPLQnylV0WLr Define narrow host interfaces in `runtime/hosts.ts`
        (getters/setters for mutable interpreter state, bound callbacks, and flags
        such as `isTest`). Build and cache the hosts once in the constructor
        ([interpreter.ts:2222-2226](../../packages/app/src/interpreter/interpreter.ts#L2222-L2226)).
        Runtime modules must use `import type` for type-only references and must not
        import `Interpreter` as a value.
  - [ ] #fBGmrER10GghCeEIlo16w0U2 Keep every existing `private`/`protected`/public
        member name exported on the class as a thin delegation (arrow-function
        properties remain arrow properties so callback passing keeps its binding).
        Move private/protected JSDoc with the code; public facade JSDoc stays in
        [interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L1).
  - [ ] #isQf4PkwqsA2JqdHJrHXm6hA Create `runtime/helpers.ts` for pure/stateless
        helpers: `isInsideValue` (`__isInsideValue2`,
        [interpreter.ts:312](../../packages/app/src/interpreter/interpreter.ts#L312)),
        `getFromId` (`__getFrom`,
        [684](../../packages/app/src/interpreter/interpreter.ts#L684)), `mapMethod`
        (`__mapperFn`,
        [920](../../packages/app/src/interpreter/interpreter.ts#L920)),
        `formatMessages` (`__displayConsole`,
        [1029](../../packages/app/src/interpreter/interpreter.ts#L1029)),
        `extractTransitions` (`__extractTransitions`,
        [1399](../../packages/app/src/interpreter/interpreter.ts#L1399)), and the
        activity interval range check (from `_pauser`,
        [2003](../../packages/app/src/interpreter/interpreter.ts#L2003)).
  - [ ] #b425pInwZwIeqk2JpG1Y8KR4 Create `runtime/configs.ts` with one
        `collectActorConfigs(flat)` walker returning
        `{ emitters, children, promises }` entries, replacing
        `__collectEmitterConfigs`
        ([801](../../packages/app/src/interpreter/interpreter.ts#L801)),
        `__collectChildrenConfig`
        ([835](../../packages/app/src/interpreter/interpreter.ts#L835)),
        `__collectPromiseConfigs`
        ([870](../../packages/app/src/interpreter/interpreter.ts#L870)); preserve
        predicates, `{ ...actor, id }` shape and append-on-init semantics.
  - [ ] #tdkWCdWzETHdXOL7ydyD5daD Create `runtime/diagnostics.ts` for error/warning
        collectors and reporting: `_addError`
        ([1337](../../packages/app/src/interpreter/interpreter.ts#L1337)),
        `_addWarning`
        ([1346](../../packages/app/src/interpreter/interpreter.ts#L1346)),
        `_reportErrorOrWarning`
        ([1356](../../packages/app/src/interpreter/interpreter.ts#L1356)),
        `__returnWithWarning`
        ([2042](../../packages/app/src/interpreter/interpreter.ts#L2042)),
        `__throwing`
        ([1038](../../packages/app/src/interpreter/interpreter.ts#L1038))
        (strict/normal logging and throw order).
  - [ ] #m1Saucv9vxxydjVLPJXi47EJ Create `runtime/subscriptions.ts` for `subscribe`,
        `__subscribe`, `__flush`
        ([961](../../packages/app/src/interpreter/interpreter.ts#L961))
        (inner-before-public order and frozen clone), `__cloneState`
        ([1773](../../packages/app/src/interpreter/interpreter.ts#L1773)) (live
        `pContext` getter/setter), `__uncache`
        ([489](../../packages/app/src/interpreter/interpreter.ts#L489)) and its
        subscriptions, `__performStates`
        ([1117](../../packages/app/src/interpreter/interpreter.ts#L1117)),
        `__mergeContexts`.
  - [ ] #O9HEPRQr_RVujFG_LVkDFIOS Create `runtime/lifecycle.ts` for `__init`
        ([547](../../packages/app/src/interpreter/interpreter.ts#L547)),
        `__resetCollections`
        ([526](../../packages/app/src/interpreter/interpreter.ts#L526)),
        `__abortPromises`
        ([518](../../packages/app/src/interpreter/interpreter.ts#L518)), `softReset`
        ([578](../../packages/app/src/interpreter/interpreter.ts#L578)), `reset`
        ([587](../../packages/app/src/interpreter/interpreter.ts#L587)),
        `__startService`
        ([1072](../../packages/app/src/interpreter/interpreter.ts#L1072)), `start`
        ([1108](../../packages/app/src/interpreter/interpreter.ts#L1108)), `pause`
        ([1162](../../packages/app/src/interpreter/interpreter.ts#L1162)), `resume`
        ([1175](../../packages/app/src/interpreter/interpreter.ts#L1175)), `stop`
        ([1190](../../packages/app/src/interpreter/interpreter.ts#L1190)), `dispose`
        ([2186](../../packages/app/src/interpreter/interpreter.ts#L2186)),
        `[Symbol.dispose]`
        ([2195](../../packages/app/src/interpreter/interpreter.ts#L2195)),
        `[Symbol.asyncDispose]`
        ([2205](../../packages/app/src/interpreter/interpreter.ts#L2205)),
        `__setStatus`
        ([1129](../../packages/app/src/interpreter/interpreter.ts#L1129)),
        `__initSchedulers`
        ([2276](../../packages/app/src/interpreter/interpreter.ts#L2276)),
        `__schedulers`
        ([1143](../../packages/app/src/interpreter/interpreter.ts#L1143)),
        `__stopSchedulers`
        ([1155](../../packages/app/src/interpreter/interpreter.ts#L1155)),
        `__startInitialEntries`
        ([903](../../packages/app/src/interpreter/interpreter.ts#L903)).
  - [ ] #ZbV0KBSLDogDJkTwm_EYaU7n Create `runtime/activities.ts` for
        `__collectedActivities`
        ([627](../../packages/app/src/interpreter/interpreter.ts#L627)),
        `__currentActivities`
        ([646](../../packages/app/src/interpreter/interpreter.ts#L646)),
        `__performActivities`
        ([664](../../packages/app/src/interpreter/interpreter.ts#L664)),
        `__pauseAllActivities`
        ([671](../../packages/app/src/interpreter/interpreter.ts#L671)), timeout
        pause/resume/invalidate/dispose
        ([692](../../packages/app/src/interpreter/interpreter.ts#L692),
        [699](../../packages/app/src/interpreter/interpreter.ts#L699),
        [710](../../packages/app/src/interpreter/interpreter.ts#L710),
        [722](../../packages/app/src/interpreter/interpreter.ts#L722)),
        `__executeActivities`, `createInterval`
        ([1927](../../packages/app/src/interpreter/interpreter.ts#L1927)),
        `__executeTimeout`
        ([1945](../../packages/app/src/interpreter/interpreter.ts#L1945)),
        `createTimeout`
        ([1977](../../packages/app/src/interpreter/interpreter.ts#L1977)),
        `__performDelay`
        ([1823](../../packages/app/src/interpreter/interpreter.ts#L1823)),
        `__executeDelay`
        ([1837](../../packages/app/src/interpreter/interpreter.ts#L1837)), `_pauser`
        ([2003](../../packages/app/src/interpreter/interpreter.ts#L2003)),
        `__performPause/Resume/StopActivityAction`
        ([1560](../../packages/app/src/interpreter/interpreter.ts#L1560),
        [1570](../../packages/app/src/interpreter/interpreter.ts#L1570),
        [1580](../../packages/app/src/interpreter/interpreter.ts#L1580)),
        `__collectedAfters`
        ([2592](../../packages/app/src/interpreter/interpreter.ts#L2592)),
        `__performAfter`
        ([2544](../../packages/app/src/interpreter/interpreter.ts#L2544)),
        `__executeActivity`.
  - [ ] #sjrv-TuJKFv9Pp6gUDZGF_tr Create `runtime/emitters.ts` for pausable emitters:
        `__startPausables`
        ([744](../../packages/app/src/interpreter/interpreter.ts#L744)),
        `__resumePausables`
        ([753](../../packages/app/src/interpreter/interpreter.ts#L753)),
        `__stopPausables`
        ([766](../../packages/app/src/interpreter/interpreter.ts#L766)),
        `__pausePausables`
        ([780](../../packages/app/src/interpreter/interpreter.ts#L780)),
        `__collectPausables`
        ([2714](../../packages/app/src/interpreter/interpreter.ts#L2714)), and
        emitter subscription wiring (`next`/`error`/`complete`).
  - [ ] #Qb8yCOgRPzWWlxiQm6fEHsqx Create `runtime/children.ts` for child services:
        `__startChildren`
        ([969](../../packages/app/src/interpreter/interpreter.ts#L969)),
        `__pauseChildren`
        ([982](../../packages/app/src/interpreter/interpreter.ts#L982)),
        `__stopChildren`
        ([995](../../packages/app/src/interpreter/interpreter.ts#L995)),
        `__resumeChildren`
        ([1014](../../packages/app/src/interpreter/interpreter.ts#L1014)),
        `__collectChildren`
        ([2862](../../packages/app/src/interpreter/interpreter.ts#L2862)) (including
        `on`/`contexts` subscriptions), `__executeChild`
        ([2976](../../packages/app/src/interpreter/interpreter.ts#L2976)), `__sendTo`
        ([3122](../../packages/app/src/interpreter/interpreter.ts#L3122)).
  - [ ] #rKUbMCIM_lU_g7M-Avp-X48- Create `runtime/promises.ts` for promise actors:
        `__collectedPromises`, `__promiseGeneration`
        ([3004](../../packages/app/src/interpreter/interpreter.ts#L3004)),
        `__promiseSource`
        ([3018](../../packages/app/src/interpreter/interpreter.ts#L3018)),
        `__collectPromises`
        ([3029](../../packages/app/src/interpreter/interpreter.ts#L3029)),
        `__settlePromise`
        ([3073](../../packages/app/src/interpreter/interpreter.ts#L3073)).
  - [ ] #GclFBG_AjBJ5OWqn661loRUE Create `runtime/actions.ts` for `__executeAction`
        ([2336](../../packages/app/src/interpreter/interpreter.ts#L2336)),
        `__performActions`
        ([2362](../../packages/app/src/interpreter/interpreter.ts#L2362)),
        `__performsExtendedActions`
        ([2309](../../packages/app/src/interpreter/interpreter.ts#L2309)),
        `__performForceSendAction`
        ([2289](../../packages/app/src/interpreter/interpreter.ts#L2289)),
        `__performSendToAction`
        ([1746](../../packages/app/src/interpreter/interpreter.ts#L1746)),
        `__performResendAction`
        ([1758](../../packages/app/src/interpreter/interpreter.ts#L1758)).
  - [ ] #-Vqq0oECEJ5K-Sv-IiS3DBSe Create `runtime/guards.ts` for
        `__performPredicate`, `__executePredicate`, `__performPredicates`
        ([2417](../../packages/app/src/interpreter/interpreter.ts#L2417)), and guard
        evaluation used by `__performFinally`
        ([2486](../../packages/app/src/interpreter/interpreter.ts#L2486)) and
        `__executeActivity`.
  - [ ] #xxaqEZLp4E54qoRVqIQCnpFq Create `runtime/transitions.ts` for
        `__performTransition`
        ([2439](../../packages/app/src/interpreter/interpreter.ts#L2439)),
        `__performTransitions`
        ([2471](../../packages/app/src/interpreter/interpreter.ts#L2471)),
        `__performFinally`
        ([2486](../../packages/app/src/interpreter/interpreter.ts#L2486)),
        `__performActorTransitions`
        ([1374](../../packages/app/src/interpreter/interpreter.ts#L1374)),
        `__proposedNextSV`
        ([1540](../../packages/app/src/interpreter/interpreter.ts#L1540)),
        `proposedNextConfig`
        ([1549](../../packages/app/src/interpreter/interpreter.ts#L1549)),
        `_performConfig`
        ([1521](../../packages/app/src/interpreter/interpreter.ts#L1521)),
        `__performConfig`
        ([1701](../../packages/app/src/interpreter/interpreter.ts#L1701)),
        `__diffNext`
        ([1592](../../packages/app/src/interpreter/interpreter.ts#L1592)),
        `__preNext`
        ([1642](../../packages/app/src/interpreter/interpreter.ts#L1642)),
        `possibleEvents`
        ([1447](../../packages/app/src/interpreter/interpreter.ts#L1447)),
        `canEvents`
        ([1458](../../packages/app/src/interpreter/interpreter.ts#L1458)),
        `__cannotPerformEvents`
        ([1469](../../packages/app/src/interpreter/interpreter.ts#L1469)), `sender`
        ([1484](../../packages/app/src/interpreter/interpreter.ts#L1484)),
        `__resolveNode`
        ([1501](../../packages/app/src/interpreter/interpreter.ts#L1501)),
        `makeStrict`
        ([1511](../../packages/app/src/interpreter/interpreter.ts#L1511)),
        `makeNormal`
        ([1516](../../packages/app/src/interpreter/interpreter.ts#L1516)).
  - [ ] #_EvIswO7ZXFjQv0IiuMn-Fox Create `runtime/self-transitions.ts` for
        `__collectedAlways`
        ([2522](../../packages/app/src/interpreter/interpreter.ts#L2522)),
        `__performAlways`
        ([2650](../../packages/app/src/interpreter/interpreter.ts#L2650)),
        `__collectedSelfTransitions0`
        ([2661](../../packages/app/src/interpreter/interpreter.ts#L2661)),
        `__collectedSelfTransitions`
        ([2687](../../packages/app/src/interpreter/interpreter.ts#L2687)),
        `__performSelfTransitions`
        ([2767](../../packages/app/src/interpreter/interpreter.ts#L2767)), `_next`
        ([2815](../../packages/app/src/interpreter/interpreter.ts#L2815)),
        `__throwMaxCounter`
        ([1683](../../packages/app/src/interpreter/interpreter.ts#L1683)), `_iterate`
        ([1724](../../packages/app/src/interpreter/interpreter.ts#L1724)).
  - [ ] #SYo4wyQ38z2xHO11uH9H_05V Create `runtime/sending.ts` for `send`
        ([1733](../../packages/app/src/interpreter/interpreter.ts#L1733)), `__send`
        ([2842](../../packages/app/src/interpreter/interpreter.ts#L2842)),
        `__presend`
        ([2784](../../packages/app/src/interpreter/interpreter.ts#L2784)),
        `__changeEvent`
        ([599](../../packages/app/src/interpreter/interpreter.ts#L599)),
        `__changeEventInternal`
        ([615](../../packages/app/src/interpreter/interpreter.ts#L615)).
  - [ ] #cg9m79Us1LH2-akFHyYDNWsF Create `runtime/resolvers.ts` for `toActionFn`
        ([2083](../../packages/app/src/interpreter/interpreter.ts#L2083)),
        `toPredicateFn`
        ([2102](../../packages/app/src/interpreter/interpreter.ts#L2102)),
        `toDelayFn`
        ([2122](../../packages/app/src/interpreter/interpreter.ts#L2122)),
        `toChildFn`
        ([2139](../../packages/app/src/interpreter/interpreter.ts#L2139)),
        `toEmitterSrc`
        ([2156](../../packages/app/src/interpreter/interpreter.ts#L2156)),
        `toPromiseSrc`
        ([2172](../../packages/app/src/interpreter/interpreter.ts#L2172)),
        `_provideContext`
        ([1216](../../packages/app/src/interpreter/interpreter.ts#L1216)),
        `_providePrivateContext`
        ([2062](../../packages/app/src/interpreter/interpreter.ts#L2062)), `_ppC`
        ([2074](../../packages/app/src/interpreter/interpreter.ts#L2074)),
        `_addOptions`
        ([1230](../../packages/app/src/interpreter/interpreter.ts#L1230)), and the
        `select`/`_pSelect` selector logic if not kept as facade getters
        ([406](../../packages/app/src/interpreter/interpreter.ts#L406),
        [422](../../packages/app/src/interpreter/interpreter.ts#L422)).
  - [ ] #do6qfTJte2yqWISrf3vzAC4Q Create `packages/app/src/interpreter/factory.ts`
        for `MachineLegacyOf`
        ([interpreter.ts:3147](../../packages/app/src/interpreter/interpreter.ts#L3147)),
        `InterpreterFrom`, `Interpreter_F`
        ([3172](../../packages/app/src/interpreter/interpreter.ts#L3172)),
        `interpret` ([3183](../../packages/app/src/interpreter/interpreter.ts#L3183))
        (re-exported from
        [interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L1) and
        [interpreter/index.ts](../../packages/app/src/interpreter/index.ts#L1) so
        existing import paths stay stable).
  - [ ] #tuP8Ugyg-g6JL3ucNV9i5OTe Keep only the class declaration, state fields,
        constructor, public/protected facade members (thin delegations with unchanged
        signatures and arrow binding), all getters (`status`
        [135](../../packages/app/src/interpreter/interpreter.ts#L135), `config`
        [149](../../packages/app/src/interpreter/interpreter.ts#L149), `value`
        [168](../../packages/app/src/interpreter/interpreter.ts#L168), `node`
        [201](../../packages/app/src/interpreter/interpreter.ts#L201), `initialNode`
        [187](../../packages/app/src/interpreter/interpreter.ts#L187),
        `initialConfig`
        [225](../../packages/app/src/interpreter/interpreter.ts#L225), `initialValue`
        [234](../../packages/app/src/interpreter/interpreter.ts#L234), `context`
        [253](../../packages/app/src/interpreter/interpreter.ts#L253), `mode`
        [359](../../packages/app/src/interpreter/interpreter.ts#L359), `select`
        [406](../../packages/app/src/interpreter/interpreter.ts#L406), `_pSelect`
        [422](../../packages/app/src/interpreter/interpreter.ts#L422), `isReady`
        [389](../../packages/app/src/interpreter/interpreter.ts#L389), `event`
        [449](../../packages/app/src/interpreter/interpreter.ts#L449), `eventsMap`
        [458](../../packages/app/src/interpreter/interpreter.ts#L458), `eventsList`
        [467](../../packages/app/src/interpreter/interpreter.ts#L467), `tags`
        [476](../../packages/app/src/interpreter/interpreter.ts#L476), `children`
        [272](../../packages/app/src/interpreter/interpreter.ts#L272), `getChildAt`
        [285](../../packages/app/src/interpreter/interpreter.ts#L285), `at`
        [290](../../packages/app/src/interpreter/interpreter.ts#L290), `state`
        [1285](../../packages/app/src/interpreter/interpreter.ts#L1285),
        `_errorsCollector`
        [1302](../../packages/app/src/interpreter/interpreter.ts#L1302),
        `_warningsCollector`
        [1321](../../packages/app/src/interpreter/interpreter.ts#L1321), `_pContext`
        [372](../../packages/app/src/interpreter/interpreter.ts#L372), `longRuns`
        [2256](../../packages/app/src/interpreter/interpreter.ts#L2256), `renew`
        [2265](../../packages/app/src/interpreter/interpreter.ts#L2265), `machine`
        [3137](../../packages/app/src/interpreter/interpreter.ts#L3137)), `TYPE`
        ([2250](../../packages/app/src/interpreter/interpreter.ts#L2250)),
        `provideOptions`/`provide`
        ([2235](../../packages/app/src/interpreter/interpreter.ts#L2235),
        [2243](../../packages/app/src/interpreter/interpreter.ts#L2243)), and the
        factory re-exports in
        [interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L1).
  - [ ] #c0Y8CfUsDo4Tf1xIqnmLAZvq If any module exceeds roughly 400–500 lines or its
        emitted file approaches 10 kB brotlied, split it further along its concern
        boundary (for example guard evaluation vs. transition execution or sending
        vs. self-transitions) instead of merging concerns back into
        [interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L1).
- **Why**: [interpreter.ts](../../packages/app/src/interpreter/interpreter.ts#L1) is
  a 3190-line monolith mixing lifecycle, scheduling, actors, transitions, diagnostics
  and subscription state; the split keeps the facade readable and under 1400 lines
  while isolating each concern.
- **Verify**:
  - [ ] #WMdC9EJ0rNyEZprpDeR4SP0z `wc -l packages/app/src/interpreter/interpreter.ts`
        is below 1400 (target ≤ 1200); record
        `wc -l packages/app/src/interpreter/runtime/*.ts` and
        `packages/app/src/interpreter/factory.ts`.
  - [ ] #zJoRn5MB3rMEvMcAjVhywNm6 Check
        `grep -rn "from './interpreter'" packages/app/src/interpreter/runtime` shows
        only `import type` references.
  - [ ] #FzELQ5awwca_APgoIvwufird `vp check` passes with no new diagnostics.
  - [ ] #-hy_dTfOYMmlCLBEI-9pNvPa Run
        `vp test run packages/__tests__/core/src/interpreters` and confirm it passes.
  - [ ] #sXXWfxKTIY1sJ2r_4IQbDy_O `vp test` passes.
  - [ ] #SltAePETbnRfRv2ty21MbLZ9 `vp run -r pack && vp run size` passes.

### Step 1 — Clear and rebuild interpreter collections and lifecycle state

- **Files**:
  [interpreter.ts:526](../../packages/app/src/interpreter/interpreter.ts#L526),
  [types.ts:1](../../packages/app/src/interpreter/types.ts#L1)
- **Actions**:
  - [ ] #GKITaYYr86d90pSnVTUlEwby In `__init`
        ([interpreter.ts:547](../../packages/app/src/interpreter/interpreter.ts#L547)),
        clear `__collectedEmitterConfigs`, `__collectedChildrenConfig`,
        `__collectedPromiseConfigs`, `__collectedChildren`, `__collectedPausables`,
        `__collectedPromises` (aborting live promise entries first),
        `__cachedIntervals`/`__cachedTimeouts`, and internal subscriptions created by
        `__uncache` ([489](../../packages/app/src/interpreter/interpreter.ts#L489));
        recreate/reset scheduler state via a dedicated `__resetCollections` helper
        ([526](../../packages/app/src/interpreter/interpreter.ts#L526)).
  - [ ] #r5RqjlYlUSJ5W2ioKgsEhcL5 In `softReset`
        ([578](../../packages/app/src/interpreter/interpreter.ts#L578)), clone
        `__initialContexts` into `__contexts` instead of assigning the same object
        (`this.__contexts = structuredClone(this.__initialContexts)`), resolve the
        initial node/config (`__resolveNode` + `_performConfig(true)` semantics) so
        `__flat`/`__node` match the reset state, then `__flush`.
  - [ ] #lPLOKk7m9m01JNmBdCD8_Sgp Ensure `softReset`/`reset`
        ([587](../../packages/app/src/interpreter/interpreter.ts#L587)) restart
        promise actors defined on the initial state by clearing promise entries
        before `_next`/collection.
  - [ ] #1er_fsbRxUmEDUT_i2gjQd_H In `stop`/`dispose`
        ([1190](../../packages/app/src/interpreter/interpreter.ts#L1190),
        [2186](../../packages/app/src/interpreter/interpreter.ts#L2186)), abort and
        clear `__collectedPromises`, stop/clear cached intervals, and make
        `__settlePromise`
        ([3073](../../packages/app/src/interpreter/interpreter.ts#L3073)) ignore
        settlements when status is `stopped`/`idle`/`paused` (abort on stop, not on
        pause unless pause is defined to pause promises).
  - [ ] #pJtWcxoX7Q5YxnBY7KQnp2ME In `start`
        ([1108](../../packages/app/src/interpreter/interpreter.ts#L1108)), guard
        against repeated starts while running and recreate schedulers if restarting
        after `stop` is supported; otherwise document `stop` as terminal and
        throw/ignore `start` after `stop`.
  - [ ] #MASvCeaNFQY8CbeBU9-zMDQu Update `dispose`/`Symbol.asyncDispose`
        ([2186](../../packages/app/src/interpreter/interpreter.ts#L2186),
        [2205](../../packages/app/src/interpreter/interpreter.ts#L2205)): abort clear
        promises; either await running promise settlement or update docs to state
        disposal does not wait (assumption 2 keeps synchronous abort semantics).
- **Why**: fixes stale `__flat`/`__node`, aliased contexts, duplicated collection
  arrays/subscriptions, stale promise settlement after reset/stop/pause, and
  unbounded resource retention.
- **Verify**:
  - [ ] #1ugTHArS6zzaXICi__TdnoCw Test: promise in the initial state plus `softReset`
        restart in `packages/__tests__/core/src/interpreters/promises/`.
  - [ ] #9IklnqRXDU3t5cVJCjztCCg9 Test: stale settlement is ignored after `reset`.
  - [ ] #RbadNNZApu9-A9vThtXrfydl Test: settlement is ignored after `stop`.
  - [ ] #p05eBONsUvJ2NjyPvmxRaxAd Test: repeated `softReset` restores the original
        context.
  - [ ] #LGQ6I8a_LteIcZKcsavGkafG Test: `send` works after `softReset`.
  - [ ] #KDq4XTS7HdWsbc7qIQZekoH- Run
        `vp test packages/__tests__/core/src/interpreters/promises` and confirm it
        passes.

### Step 2 — Centralize actor event transition application

- **Files**:
  [interpreter.ts:1374](../../packages/app/src/interpreter/interpreter.ts#L1374)
- **Actions**:
  - [ ] #_D636TVNHyOnwV4qPWzspuVW Add one
        `__performActorTransitions(from, event, transitions)` helper
        ([1374](../../packages/app/src/interpreter/interpreter.ts#L1374)) that sets
        the event via `__changeEvent`
        ([599](../../packages/app/src/interpreter/interpreter.ts#L599)), runs
        `__performTransitions`
        ([2471](../../packages/app/src/interpreter/interpreter.ts#L2471)), applies a
        returned string target with `__performConfig(target)`
        ([1701](../../packages/app/src/interpreter/interpreter.ts#L1701)) + `_next()`
        ([2815](../../packages/app/src/interpreter/interpreter.ts#L2815)), and
        flushes.
  - [ ] #Q1cDXsbA-QLtTHvFrEvSQILS Use it for emitter `next`/`error` callbacks in
        `__collectPausables`
        ([2741](../../packages/app/src/interpreter/interpreter.ts#L2741)/[2749](../../packages/app/src/interpreter/interpreter.ts#L2749))
        and child `on` callbacks in `__collectChildren`
        ([2905](../../packages/app/src/interpreter/interpreter.ts#L2905)); reuse it
        in `__settlePromise`
        ([3097](../../packages/app/src/interpreter/interpreter.ts#L3097)) for
        `then`/`catch` so target application/flush behavior is identical.
  - [ ] #64xXo7Sk7hlJ40vwjVQEtFm_ Keep emitter `complete` on `__performFinally`
        ([2486](../../packages/app/src/interpreter/interpreter.ts#L2486)) (no target)
        and preserve promise `finally` behavior.
- **Why**: emitter and child event transitions with targets currently perform
  actions/guards but never change state.
- **Verify**:
  - [ ] #lv59QBn8gFzHG0zstVkcdfHd Tests for emitter `next: '/state'`, emitter
        `error: '/state'`, and child `on: { CHILD_EVENT: '/state' }` pass.
  - [ ] #EBFsFyxm8VUuK0cZsBLS1z5W Existing emitter/child tests pass.

### Step 3 — Align resolved node shapes with their types

- **Files**: [to.ts:63](../../packages/app/src/emitters/functions/to.ts#L63),
  [emitters/types.ts:48-65](../../packages/app/src/emitters/types.ts#L48-L65),
  [toTransition.ts:45](../../packages/app/src/transitions/functions/toTransition.ts#L45),
  [transitions/types.ts:506](../../packages/app/src/transitions/types.ts#L506),
  [promises/types.ts:20-28](../../packages/app/src/promises/types.ts#L20-L28),
  [promises/functions/to.ts:1](../../packages/app/src/promises/functions/to.ts#L1)
- **Actions**:
  - [ ] #hA1xZhGBN0O6AsEhixrJlQdn Make `toEmitter`
        ([to.ts:63](../../packages/app/src/emitters/functions/to.ts#L63)) return
        `{ src, next, error, complete }` matching `AsyncEmitter`
        ([emitters/types.ts:48-65](../../packages/app/src/emitters/types.ts#L48-L65)),
        or remove the unused resolved conversion and `resolveNode.emitters`
        conversion if the interpreter keeps reading raw config; keep `Node` types
        consistent with runtime.
  - [ ] #ASSYW1HCRBvIetWXCFP-DiMo Normalize `toTransition`
        ([toTransition.ts:45](../../packages/app/src/transitions/functions/toTransition.ts#L45))
        string branch to `{ target, actions: [], guards: [] }` (and object branch to
        always provide arrays) or make `AsyncTransition.actions`/`guards` optional;
        ensure `Node.on` resolved transitions have arrays at runtime.
  - [ ] #kruW7vJ4V6dCMcySSnxBKhPC Make `AsyncPromise.src` optional
        (`src?: PromiseFunction<...>`)
        ([promises/types.ts:22](../../packages/app/src/promises/types.ts#L22)) or
        return a discriminated resolved/missing source shape from
        `toPromiseSrc`/`toPromise`; update consumers (`__promiseSource`
        [3018](../../packages/app/src/interpreter/interpreter.ts#L3018)/`__collectPromises`
        [3029](../../packages/app/src/interpreter/interpreter.ts#L3029)) to handle
        missing source explicitly.
  - [ ] #s433lqybLu6jqIY6nuAouJnu Consolidate duplicated
        `AsyncTransition`/`SyncTransition` and `AsyncEmitter`/`SyncEmitter` types
        into single `Transition`/`Emitter` definitions
        ([transitions/types.ts:506](../../packages/app/src/transitions/types.ts#L506),
        [emitters/types.ts:48](../../packages/app/src/emitters/types.ts#L48)) with
        deprecated aliases if needed.
- **Why**: public `resolveNode` output must match its declared types; string
  transitions currently expose `undefined` `actions`/`guards`, and resolved emitters
  expose wrong property names.
- **Verify**:
  - [ ] #zycbMAnW7o0ydk4ZAbNvCsrG Extend
        `packages/__tests__/helpers/src/states/resolveNode.test.ts` with non-empty
        emitter/child/promise actor fixtures asserting exact resolved shapes.
  - [ ] #76cjTRepBJ3Mc8Za2IJVCVaF Add runtime tests accessing
        `node.on[event].actions` and `node.emitters`.
  - [ ] #UVX96v-lWoILXX7UmYwMu9Xw Run
        `vp test packages/__tests__/helpers/src/states/resolveNode.test.ts` and
        confirm it passes.

### Step 4 — Short-circuit guards and make missing-guard behavior explicit

- **Files**:
  [interpreter.ts:2417](../../packages/app/src/interpreter/interpreter.ts#L2417),
  [toPredicate.ts:1](../../packages/app/src/guards/functions/toPredicate.ts#L1),
  [guards/types.ts:1](../../packages/app/src/guards/types.ts#L1)
- **Actions**:
  - [ ] #ciJIYHQo3rXbkSlJLcTlLcWy Replace `__performPredicates`
        ([2417](../../packages/app/src/interpreter/interpreter.ts#L2417)) eager
        map/every with a sequential loop that returns `false` on the first failing
        predicate; keep warning/error collection for missing predicates.
  - [ ] #HXXVWM7MK-vCW3nR6fXv0wFE Define missing guards as false in both modes or
        error in strict mode (assumption 3) rather than silently dropping them;
        update `toPredicateFn`
        ([2102](../../packages/app/src/interpreter/interpreter.ts#L2102))/`__performPredicates`
        accordingly.
  - [ ] #f1eHe_0rlhuos84i1pd0BZWE Remove dead async guard implementation
        (`_ToPredicateAsyncF`, `AsyncPredicateMap`, `toPredicate.async`,
        `asyncRecursive` import) from
        [toPredicate.ts](../../packages/app/src/guards/functions/toPredicate.ts#L1)
        and stale "Async" JSDoc in
        [guards/types.ts](../../packages/app/src/guards/types.ts#L1).
- **Why**: current implementation runs every guard even after one fails and
  contradicts README “fail-fast”
  ([README.md:1056](../../packages/app/README.md#L1056)); dead async guard code adds
  bundle/type noise.
- **Verify**:
  - [ ] #zwr0u0gFl5NuYPBmcy0UqGBt Test with a spy on a second guard that must not run
        when the first guard is false.
  - [ ] #FV_DLg8idlE5zuD09VQP9B89 Test missing-guard warning/error in strict/normal
        modes; rerun guard tests.

### Step 5 — Wire promise source return types into options typing

- **Files**:
  [options.ts:380-396](../../packages/contract/src/internal/options.ts#L380-L396),
  [events.ts:64](../../packages/contract/src/internal/events.ts#L64),
  [types.types.ts:276-284](../../packages/app/src/machine/types.types.ts#L276-L284),
  [promises/types.ts:20-28](../../packages/app/src/promises/types.ts#L20-L28),
  [machine.ts:1](../../packages/app/src/machine/machine.ts#L1) /
  `packages/app/src/options.ts` re-exports as needed
- **Actions**:
  - [ ] #_qUYm_zOPETZmJyQdjPbZetP Move/reuse `PromiseReturn`/`PromiseError`
        extraction in `packages/contract`
        ([events.ts:156](../../packages/contract/src/internal/events.ts#L156)) so
        options types can correlate each promise key `K` to `PromiseDef.then`/`catch`
        from `ContractActorsMapOf<Ct>`.
  - [ ] #73Oy9lkjy3fCiMcU6NeFWxR8 Replace `PromiseFunction<Ct, any>` in
        `MachineOptions2`/`SimpleMachineOptions`/`PromisesMap`
        ([options.ts:380-396](../../packages/contract/src/internal/options.ts#L380-L396))
        with a mapped `PromiseSourcesMap<Ct, Keys>` that maps each actor key to
        `PromiseFunction<Ct, PromiseReturn<K, ContractActorsMapOf<Ct>>>` plus a loose
        string-key fallback for unnamed/untyped contracts.
  - [ ] #q0IRJj9noNMrSowOk77wagPL Keep `GetPromisesSrcFromFlat` in
        [types.types.ts:276-284](../../packages/app/src/machine/types.types.ts#L276-L284)
        aligned with the new helper (no duplicate extraction logic).
  - [ ] #uo-L1dheFRorUHbmaDZOD4oJ Export any new helper types from `@bemedev/app`
        type entrypoints and re-exported contract surfaces.
- **Why**: an invalid `actors.promises.load` return type is currently accepted as
  `Promise<any>`; promise payload typing only works for events/actions, not source
  functions.
- **Verify**:
  - [ ] #qSjTlPOPKJTLzKxR5nq3SWpe Add `expectTypeOf` tests in
        `packages/__tests__/options/src/overloads.test-d.ts` or
        `packages/__tests__/helpers/src/transitions/promises.test-d.ts`:
        `then: number` requires `Promise<number>`.
  - [ ] #S0ZsoOOBcg3RfnDWF0q2Yziw Test mismatch rejected with `@ts-expect-error`,
        catch payload inference, named `Register` and unnamed configs both covered.
  - [ ] #pqtHIeEWKstcmNb7de_zQcQN `vp check` passes.

### Step 6 — Harden promise event and config type edges

- **Files**:
  [events.ts:124-131](../../packages/contract/src/internal/events.ts#L124-L131),
  [machine.types.ts:1](../../packages/contract/src/internal/machine.types.ts#L1),
  [actors/types.ts:1](../../packages/app/src/actors/types.ts#L1),
  [transitions/types.ts:325](../../packages/app/src/transitions/types.ts#L325),
  [types.types.ts:276](../../packages/app/src/machine/types.types.ts#L276)
- **Actions**:
  - [ ] #T3X4IcCs9-gtV11WDM5ryfiZ Make `_PromiseConfigR`
        ([events.ts:124-131](../../packages/contract/src/internal/events.ts#L124-L131))
        emit `${key}::catch` only when `catch` is declared on that promise entry
        (conditional over `keyof U[keyof U]`/optional property), keeping `::then`
        always derived; add a type test for catch-less promise event union and
        multi-promise payload unions.
  - [ ] #X3O4GGtI6GVsFHvb4BG2vdgy Require at least one of `then`, `catch`, `finally`
        in `PromiseConfig` (or intersect a non-empty union) so `{}` / arbitrary typos
        are rejected at compile time; add `NoExtraKeys` validation for `finally`
        activity entries.
  - [ ] #SjFPZV1wV6AZvE4A_aw0zOpS Widen/document `PromiseDef` payload type beyond
        `PrimitiveObject` if needed for `void`/common values (keep `PrimitiveObject`
        if compatibility requires; add tests documenting supported payloads and
        `type` constraints)
        ([events.ts:64](../../packages/contract/src/internal/events.ts#L64)).
  - [ ] #FTyBASDXY1S-rRMqencSVvgR Add tests for promise `finally` string shorthand,
        guarded tuple entries, and action/guard key extraction in
        `packages/__tests__/helpers/src/transitions/promises.test-d.ts`.
- **Why**: optional catch is currently modeled loosely, empty promise configs only
  fail at runtime, and `finally` validation is weaker than emitter completion
  configs.
- **Verify**:
  - [ ] #CmXhIUmNI3lkHZ87UsDP3gLA Type tests compile with `vp check`.
  - [ ] #u_Vdw0n6m2vy4b2BsiKbyWTg Runtime tests for catch-less promise still work.
  - [ ] #78cjg4PhxRFNdc5vhsdslcmg Tests for invalid empty actor config fail typecheck
        where expected.

### Step 7 — Fix events list typing and deduplication

- **Files**: [machine.ts:124](../../packages/app/src/machine/machine.ts#L124),
  [types.ts:1](../../packages/app/src/interpreter/types.ts#L1),
  [events.ts:20-30](../../packages/options/src/internal/events.ts#L20-L30)
- **Actions**:
  - [ ] #h0MCeha2d4GjwpBbWBHPGW8U Type `__eventsList`/`eventsList`
        ([machine.ts:124](../../packages/app/src/machine/machine.ts#L124)) using the
        full event-name union (custom `eventMap` names plus actor-derived
        `::next`/`::error`/`::then`/`::catch`/`child::on::*` names), not just
        `keyof ContractEventsMapOf<Ct>`.
  - [ ] #veUszlZiFfOBpdG5LvKcHOQ5 Deduplicate `constructEventsMap` output
        ([events.ts:20-30](../../packages/options/src/internal/events.ts#L20-L30))
        (preserve first occurrence order) so repeated events across states do not
        produce duplicate entries in `eventsList` and subscriber/reducer event
        arrays.
  - [ ] #9eB1SNDSlgSKGGji5cB2lD8n Update
        `Subscriber`/`toAction`/`toPredicate`/`toDelay` callers if their event-list
        types need the widened union.
- **Why**: runtime `eventsList` already includes actor events; the public type
  under-approximates it and duplicates waste work.
- **Verify**:
  - [ ] #0Lqh8p04XjWxmOVriVdsW5xm Type test comparing `eventsList` element type to
        expected event-name union including promise/emitter/child events.
  - [ ] #mmhGzUQBPwJaFAoZoOk2lQrk Runtime test asserting deduplicated `eventsList`
        for a machine with repeated event names.

### Step 8 — Make machine/interpreter construction and getters cheaper/safer

- **Files**:
  [machine.ts:793-862](../../packages/app/src/machine/machine.ts#L793-L862),
  [interpreter.ts:2222-2226](../../packages/app/src/interpreter/interpreter.ts#L2222-L2226)
- **Actions**:
  - [ ] #xgVjIA3iW3mdqEVJopQyQVn0 Stop calling `machine.renew` twice
        ([machine.ts:793-813](../../packages/app/src/machine/machine.ts#L793-L813),
        [interpreter.ts:2222-2226](../../packages/app/src/interpreter/interpreter.ts#L2222-L2226)):
        constructor passes `machine` to `__init` or `__init` accepts an already
        renewed machine; keep one renewal point.
  - [ ] #TAyAnGUK1bOiKZS-Dqf_fVzJ Split `__elements`
        ([machine.ts:845-862](../../packages/app/src/machine/machine.ts#L845-L862))
        into cheap getters so `Machine.context`/`pContext`/`options` do not clone
        `config`; clone only where mutation isolation is required (`renew`,
        `provideOptions` snapshots).
  - [ ] #aVUXy-i3EOXxeaaL2KZp8FwO Replace `structuredClone` in hot getters with a
        targeted clone helper or document/enforce primitive JSON context constraints;
        add tests for context containing non-cloneable values or explicitly verify
        expected error behavior.
  - [ ] #W6poe9h0_oROGmivoIjY-u7q Remove unused `this.__value = ...` duplicate
        assignments in `softReset`/`__init`
        ([interpreter.ts:547](../../packages/app/src/interpreter/interpreter.ts#L547),
        [578](../../packages/app/src/interpreter/interpreter.ts#L578)).
- **Why**: avoids unnecessary deep cloning on every getter read and double machine
  cloning per `interpret`.
- **Verify**:
  - [ ] #SV3I3uvLSM2dbviEyhZmSnmE Existing machine tests pass.
  - [ ] #QiYcAIhKr-mefKfHLHBfCawi Add a test that `machine.context` does not mutate
        shared config/context and measure no regression in targeted tests.

### Step 9 — Unify strict/normal error reporting for async and actor failures

- **Files**:
  [interpreter.ts:1356](../../packages/app/src/interpreter/interpreter.ts#L1356)
- **Actions**:
  - [ ] #Bm3oyEGVTTXJ3jB073A5iHUI Add a small `_reportErrorOrWarning(message)` helper
        ([1356](../../packages/app/src/interpreter/interpreter.ts#L1356)): strict
        mode uses `_addError`
        ([1337](../../packages/app/src/interpreter/interpreter.ts#L1337)) (and
        existing `__throwing` semantics), normal mode uses `_addWarning`
        ([1346](../../packages/app/src/interpreter/interpreter.ts#L1346)).
  - [ ] #DxEBc6NVRpPTyZieDkQT51Am Route unsupported async action/guard/child returns
        and promise settlement/finally failures through it (replacing direct
        `_addWarning` at `2217-2226`, `2258-2269`, `2852-2863`, `2977-2986`; current
        call sites at
        [2223](../../packages/app/src/interpreter/interpreter.ts#L2223),
        [2342](../../packages/app/src/interpreter/interpreter.ts#L2342),
        [2384](../../packages/app/src/interpreter/interpreter.ts#L2384),
        [2980](../../packages/app/src/interpreter/interpreter.ts#L2980),
        [3099](../../packages/app/src/interpreter/interpreter.ts#L3099),
        [3108](../../packages/app/src/interpreter/interpreter.ts#L3108)).
  - [ ] #68fSAACyrjyOHho52lyHRgSi Keep behavior that unsupported returns are ignored
        and promise handler failures do not reject unhandled.
- **Why**: strict mode currently only warns for async/actor errors, so callers
  relying on strict mode miss invalid async usage and settlement failures.
- **Verify**:
  - [ ] #IAWO0w7H19zn_W_qb2dv4RGg Tests for async action/guard/child in strict vs
        normal mode assert error/warning collector differences.
  - [ ] #8U5IQdtHV5gFp4guGKvL_A72 Update `promises.coverage.test.ts` expectations to
        match chosen modes.

### Step 10 — Clean stale sync/async surfaces and deprecated-name leakage

- **Files**: [index.ts](../../packages/app/src/index.ts#L1),
  [types/index.ts:133](../../packages/app/src/types/index.ts#L133),
  [options.types.ts](../../packages/app/src/interpreter/options.types.ts#L1),
  `packages/app/src/machine/options.types.ts`, `packages/app/src/machine/types.ts`,
  [types.types.ts](../../packages/app/src/machine/types.types.ts#L1),
  [machine.ts:758](../../packages/app/src/machine/machine.ts#L758),
  [interpreter.ts:2250](../../packages/app/src/interpreter/interpreter.ts#L2250),
  [interpret.ts](../../packages/app/src/exports/interpret.ts#L1),
  `packages/app/src/utils/fn.ts`, `packages/app/src/machine/functions/fnMap.ts`,
  `packages/app/src/machine/functions/types.ts`,
  [anyMachine.ts](../../packages/options/src/plugins/anyMachine.ts#L1),
  `packages/options/src/plugins/types.ts`,
  `packages/options/src/plugins/addons/types.ts`,
  [merge.ts](../../packages/options/src/plugins/merge.ts#L1)
- **Actions**:
  - [ ] #YvfbWHay0eoqF9sGZxkX1jRY Replace `MaybePromise<R>` in `CommonChildFunction2`
        ([types/index.ts:133](../../packages/app/src/types/index.ts#L133),
        [options.ts:74](../../packages/contract/src/internal/options.ts#L74)) with
        synchronous `FnR<Ct, R>`; remove `CommonChildFunction2` duplicate if
        `ChildFunction2` covers it.
  - [ ] #yLu0L1aFEyMk2-UbfeoVRKbg Remove active async-only implementations/types
        (`toPredicate.async`, `AsyncPredicateMap`,
        `IsAsyncConfig`/`IsPromise`/`IsAsyncFn`/`IsAsyncFnMap` if unused,
        `isAsyncFnMap`/`isFnPromise` if unused); keep deprecated exported aliases
        only where required.
  - [ ] #Yri7yCNLdlq3-iMp05sqytBO Use single primary names (`Machine`, `Interpreter`,
        `Action`, `Transition`, `Emitter`, `PromiseConfig` etc.) and keep
        `Sync*`/`Async*` as type-only deprecated aliases; remove `SyncPerform*`
        imports from the active interpreter implementation in favor of `Perform*`
        names.
  - [ ] #6xEi91rYOojrebNGYZdzj8FT Keep `Machine.TYPE`/`Interpreter.TYPE` at `'async'`
        for compatibility if required
        ([machine.ts:758](../../packages/app/src/machine/machine.ts#L758),
        [interpreter.ts:2250](../../packages/app/src/interpreter/interpreter.ts#L2250)),
        but narrow `MachineType`/`AnyMachine.TYPE` to the actual runtime value (or
        document the compatibility union); remove `sync` stripping in
        [interpret.ts](../../packages/app/src/exports/interpret.ts#L1) only if no
        consumer config still types `sync`.
  - [ ] #W8p1XJFxvIg3HCavZZTQ2ZLG Deduplicate `UtilityPair` between
        `packages/options/src/plugins/types.ts` and
        `packages/options/src/plugins/addons/types.ts`; update stale JSDoc mentioning
        "sync flag selects…" in
        [options.ts](../../packages/contract/src/internal/options.ts#L1) and
        [merge.ts](../../packages/options/src/plugins/merge.ts#L1) (promises missing
        in doc list).
- **Why**: removes contradictory type/API surface and dead code while preserving
  one-release aliases.
- **Verify**:
  - [ ] #m1Ji7z_7nr_oPENEgLU8mZOC `vp check` across packages and targeted type tests
        pass.
  - [ ] #yYrMhuy4JfhxsN3ZnHm612o4 Grep for active
        `SyncPerform`/`AsyncPredicateMap`/`MaybePromise` usages returns none outside
        deprecated aliases.
  - [ ] #u9gWzvOQ7MN88HfnV3Xcv03J Update affected tests
        (`packages/__tests__/utilities/options/types.test-d.ts`,
        `packages/__tests__/options/src/registry.test.ts`) if aliases changed.

### Step 11 — Fix CLI type extraction/regeneration and config evaluation gaps

- **Files**:
  [extract.ts:160-168](../../packages/cli/src/core/helpers/extract.ts#L160-L168),
  [evaluate.ts:12](../../packages/cli/src/core/helpers/evaluate.ts#L12),
  [serializeTypes.ts:73](../../packages/cli/src/core/helpers/serializeTypes.ts#L73),
  [generator.ts:137](../../packages/cli/src/core/generator.ts#L137),
  [helpers/index.ts](../../packages/cli/src/core/helpers/index.ts#L1)
- **Actions**:
  - [ ] #P4Lq5aDkYhGjndfowXy00jdA When `createMachine('name', config)` /
        `createContract('name', config)` has no third argument, `extractMachineInfo`
        ([extract.ts:160-168](../../packages/cli/src/core/helpers/extract.ts#L160-L168))
        must not silently emit `DEFAULT_TYPES`; read the previous generated entry for
        that name (from existing `app.gen.ts` parsed before emission) and preserve
        its `context`, `pContext`, `eventMap`, `actorsMap`, `tags` fields; if none
        exists, emit `DEFAULT_TYPES` and warn.
  - [ ] #QenTdHAsGoFJjqjtSQp_Xx0z Update `generator.ts`
        ([137](../../packages/cli/src/core/generator.ts#L137)) to load existing
        entries before processing files and pass them to
        `extractMachineInfo`/`emitRegisterEntry`, so regeneration does not degrade
        typed named entries.
  - [ ] #CRqZDqu5wUucUK9NB9MNdxBJ Extend `evaluateNode`
        ([evaluate.ts:12](../../packages/cli/src/core/helpers/evaluate.ts#L12)) to
        handle `SatisfiesExpression`, `ParenthesizedExpression`
        ([76-77](../../packages/cli/src/core/helpers/evaluate.ts#L76-L77)), and
        imported config identifiers (same resolution strategy as `serializeTypes`
        local named-import support).
  - [ ] #xVUG68NboYng5y4GX_KvNlQc Extend `serializeTypes.resolveIdentifier`
        ([serializeTypes.ts:73](../../packages/cli/src/core/helpers/serializeTypes.ts#L73))
        to report a warning when a third argument/identifier cannot be resolved;
        cover namespace imports/type aliases or explicitly warn + fallback to `any`;
        add tests for `satisfies`, imported `types`, imported `config`, and
        catch-less promise schemas.
  - [ ] #Ysi4GSxGerUL6Wz5GjokXdD8 Remove dead `pContext.ts` export/usage or redirect
        it to `serializeTypes` so only one serializer exists (the file is already
        gone; verify
        [helpers/index.ts](../../packages/cli/src/core/helpers/index.ts#L1) has no
        stale export).
- **Why**: the new named-call API becomes unusable on regeneration without preserving
  existing entries; current evaluator/resolver silently loses or skips typed configs.
- **Verify**:
  - [ ] #ecREd80BtM0IoGx5nEdDd6W4 CLI tests in
        `packages/cli/src/core/helpers/extract.test.ts`,
        `packages/cli/src/cli.test.ts`, `packages/cli/src/commands/generate.test.ts`:
        no-third-arg named call preserves previous entry; absent entry warns;
        `satisfies` config and imported identifiers extract correctly.
  - [ ] #0MwrVvyQURgzN68x3ACOZ1Vc Regenerate checked-in `app.gen.ts` files.
  - [ ] #8WDqwtKf0dMjNEHAroQ5kQSm `vp test packages/cli` passes.

### Step 12 — Correct docs and API documentation mismatches

- **Files**: [README.md:1056](../../packages/app/README.md#L1056),
  [README.md:1501-1506](../../packages/app/README.md#L1501-L1506),
  [README.md:2019](../../packages/app/README.md#L2019),
  [createMachine.ts](../../packages/app/src/exports/createMachine.ts#L1),
  [machine.ts:1](../../packages/app/src/machine/machine.ts#L1) JSDoc,
  [options.ts:1](../../packages/contract/src/internal/options.ts#L1) JSDoc,
  [merge.ts:1](../../packages/options/src/plugins/merge.ts#L1) JSDoc
- **Actions**:
  - [ ] #HAN85otoPehhy2GrKgE_RRHK Replace `service.addOptions`/`machine.addOptions`
        mentions with `provideOptions`/`provide`
        ([README.md:574-591](../../packages/app/README.md#L574-L591)) and clarify
        that machine `provideOptions` returns a new machine while interpreter
        `provideOptions` mutates the service.
  - [ ] #x-AImDvpT5HLjRd9Ygnp1sJt Describe promise re-entry as “leaving a state path
        and entering it again restarts the source”; note self-target transitions do
        not re-enter and `softReset`/`reset` reinitialize/restart initial-state
        promises ([README.md:1501](../../packages/app/README.md#L1501)).
  - [ ] #gOVWKpf9EBYCt_yQq1tQmDMi Document `__longRuns` as removing
        `DEFAULT_MAX_TIME_PROMISE` while the absolute `MAX_TIMEOUT` cap remains;
        document timeout rejection payloads as strings and settlement/finally error
        routing in strict vs normal mode (per Step 9)
        ([README.md:1505-1506](../../packages/app/README.md#L1505-L1506)).
  - [ ] #r6HWziBT_a4E6kIe6L-R2xne Update `Symbol.asyncDispose` description to match
        Step 1 behavior (does not wait unless implemented; if Step 1 aborts
        synchronously, state “aborts running promise timers/entries without awaiting
        source settlement”) ([README.md:2019](../../packages/app/README.md#L2019)).
  - [ ] #nbrTVCMueEOGquPD7aAg2kd_ Update guards section to state sequential
        short-circuit behavior (once Step 4 lands) and missing-guard strict/normal
        behavior ([README.md:1056](../../packages/app/README.md#L1056)).
  - [ ] #IcFdE_j1Xfv9OG9ngub4D5XN Update `MergeOptions` docs to include
        `actors.promises`; update `emitters`/`promises` JSDoc stale sync/async
        wording ([merge.ts](../../packages/options/src/plugins/merge.ts#L1),
        [options.ts](../../packages/contract/src/internal/options.ts#L1)).
- **Why**: docs currently promise APIs/behavior that do not exist (`addOptions`,
  asyncDispose waiting, guard short-circuit, timeout removal).
- **Verify**:
  - [ ] #-jq9XeC-tuuPw6M8MJ41vOsO Review doc snippets against tests; run docs tests
        if present.
  - [ ] #fIdVsalcXEJ3gBB62tCMCJnP `vp test docs/tan-react` / targeted tests if
        configured, otherwise grep for stale claims and confirm none remain.

### Step 13 — Add regression tests for all new behavior

- **Files**:
  - `packages/__tests__/core/src/interpreters/promises/promises.test.ts`
  - `packages/__tests__/core/src/interpreters/promises/promises.coverage.test.ts`
  - `packages/__tests__/helpers/src/states/resolveNode.test.ts`
  - `packages/__tests__/helpers/src/transitions/promises.test-d.ts`
  - `packages/__tests__/options/src/overloads.test-d.ts`
  - new/extended emitter/child/guard tests under
    `packages/__tests__/core/src/interpreters/` and
    `packages/__tests__/core/src/emitters/`
- **Actions**:
  - [ ] #4hjLP9BUgiD5WzWCZ7AWuBYQ Runtime tests: initial-state promise + `softReset`
        restart and stale settlement ignored; promise settlement ignored after
        `stop`; repeated reset context restoration; send after reset uses reset
        state; self-target does not restart while leave/re-enter does; emitter/child
        target transitions change state; pauses/stop/dispose abort behavior; guard
        short-circuit with spy; strict vs normal error/warning routing; eventsList
        dedupe; resolved node shape assertions.
  - [ ] #pTSNYY-ke2NhsBOYIP7JEs4u Type tests: promise source return type matches
        `actorsMap.promises[id].then` (and mismatch rejected); catch-less promise
        event union; multiple promise payload unions; optional `finally`
        guards/actions extraction; named and unnamed source typing.
  - [ ] #zOtlU7EFuX89goWpAv5dVrYn CLI tests: no-third-arg register preservation,
        `satisfies` config, imported config/types resolution, unresolved identifier
        warning.
- **Why**: locks in behavior and prevents regressions; addresses the previously
  missing coverage list.
- **Verify**:
  - [ ] #Q9flejKYt1HttuXYIyjukHwd Run
        `vp test packages/__tests__/core/src/interpreters/promises` and confirm it
        passes.
  - [ ] #sG-lhhNKgNuvAu5xjKUmfrW- `vp test packages/__tests__/core/src/interpreters`
        and `vp test packages/__tests__/core/src/emitters` pass.
  - [ ] #AnRAhHPm4wK64ttrwLk65jJs `vp test` (full suite) passes.

### Step 14 — Regenerate generated files and snapshots affected by CLI changes

- **Files**:
  - `packages/__tests__/{core,helpers,contract,options}/src/app.gen.ts`
  - `apps/editor/src/app.gen.ts`
  - `apps/graph-app/src/services/app.gen.ts`
  - `packages/machines/src/machines/app.gen.ts`
  - CLI snapshot/expectation tests under `packages/cli/src/**`
- **Actions**:
  - [ ] #sEkJo4lkNH_SSGEe4S9qX1-O Run generation after Step 11 and commit only
        expected diffs; update any CLI snapshot expectations for warnings/preserved
        entries; verify generated entries remain valid against required
        `RegisterType` fields.
- **Why**: CLI extraction changes affect generated TypeScript files and test
  expectations.
- **Verify**:
  - [ ] #GpaBGPlpCR99TVqryXglZlKM Run `vp run generate` in each package with a
        `generate` script (`packages/__tests__/core`, `helpers`, `contract`,
        `options`) plus app/machine commands where defined.
  - [ ] #GWdV0jllZRZ6Ej9J8efU4fdm Inspect `git diff --stat`; run `vp check`.

## 5. Validation

- [ ] #Pj9IAnsc3wujoQuFO3RsdFWf Split acceptance (Step 0):
      `wc -l packages/app/src/interpreter/interpreter.ts` is `< 1400`; every concern
      module exists and no runtime module imports the `Interpreter` class as a value;
      `vp run -r pack && vp run size` passes.
- [ ] #71Z9-BvW-26wl9EBvKa3e2Lg Run
      `vp test packages/__tests__/core/src/interpreters/promises` and confirm it
      passes.
- [ ] #cojS9NFNd_rjj7Zt629TQ1Up `vp test packages/__tests__/core/src/interpreters`
      passes.
- [ ] #JV0XOSOfg4_IlkuvAq4dCrex `vp test packages/__tests__/core/src/emitters`
      passes.
- [ ] #DNzRopzmc097L2RAK7vrce3K Run
      `vp test packages/__tests__/helpers/src/states/resolveNode.test.ts` and confirm
      it passes.
- [ ] #IaVc2vCtbLdX_jpjHsejWxO6 `vp test packages/__tests__/helpers/src/transitions`
      passes.
- [ ] #IecoiHJ3GVVReYEtJvG3nIAj Run
      `vp test packages/__tests__/options/src/overloads.test-d.ts` and confirm it
      passes.
- [ ] #j3lGaX0pFPX4zOI9gowcjHmM `vp test packages/cli` passes.
- [ ] #NtxiJTdllcSltBOrkxJgATs9 Build workspace packages used by tests:
      `vp run -r pack` (or `vp run -r pretest`).
- [ ] #MPO2z_zVrwvw1l5YO47_Eou6 Type/lint/format: `vp check` passes; run after Steps
      5, 6, 9 and 10 (type-surface steps), then at the end.
- [ ] #c6jwEKvGQn3CN7PiVH-r3wJb Regenerate: run `vp run generate` in
      `packages/__tests__/core`, `helpers`, `contract`, `options`; run
      `app-cli generate` for `apps/editor`, `apps/graph-app`, `packages/machines`
      where configured.
- [ ] #yRG7tBwI9Eo3ss7eUCLPOVX4 Run `vp test` (full suite) and confirm it passes.

## 6. Risks & rollback

- **Interpreter split (`this` binding, ordering, visibility):** many members are
  arrow-function fields passed to `forEach`/`filter`/`map`, and lifecycle methods
  depend on exact `__setStatus`/`__flush`/`__collect*`/`__perform*` ordering.
  Preserve them verbatim via facade delegations and cached hosts; keep all member
  visibility unchanged (host getters/setters, not widening `private`/`protected`).
  Runtime modules must not create circular value imports. Verify with the full
  interpreter suites before considering the split done; roll back the split alone by
  restoring `interpreter.ts` and deleting `runtime/`.
- **Brotli size limits after splitting:** `.size-limit.ts` exempts only
  `packages/app/lib/interpreter/interpreter.js`; every new runtime module `.js` and
  all `.d.ts` files (including `interpreter.d.ts`) must stay under 10 kB brotlied.
  Split oversized modules by concern instead of raising limits.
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

- Changing interpreter semantics, scheduler ordering, member visibility, or public
  API/type signatures while splitting; extracting only a subset of the interpreter
  (the split must cover all concern modules listed in Step 0).
- Refactoring `subscriber.ts`, `subscriber.base.ts`, `__subscriber.ts`,
  `options.types.ts` or `types.ts` as part of the split beyond what is needed to wire
  hosts.
- Raising or bypassing the 10 kB limit in `.size-limit.ts`.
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
