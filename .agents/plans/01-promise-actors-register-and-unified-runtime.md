#01 => Promise actors, fully-typed CLI Register, and a unified Machine runtime

## 1. Goal

Four coupled changes:

1. **Promise actors** — async work becomes a `promises` actor kind declared on a
   state:
   `{ then?: TransitionConfig, catch?: TransitionConfig, finally?: ActivityArray }`,
   typed under `actorsMap.promises` as `{ then: result, catch?: error }` using the
   `type` helper from `@bemedev/typings`, started on state entry after entry actions
   finish, running non-blocking alongside other transitions.
2. **CLI `Register` types the entire machine** — generated `app.gen.ts` entries carry
   the full contract type surface (`context`, `pContext`, `eventMap`, `actorsMap`,
   `tags`, paths, options, …) so `createMachine('name', config)` /
   `createContract('name', config)` get the complete machine typing without restating
   `types`.
3. **Merge Sync/Async** — with async work moved into promise actors, there is no
   reason for `SyncMachine`/`AsyncMachine`, `SyncInterpreter`/`AsyncInterpreter`,
   `SyncAction`/`AsyncAction`, or `sync: true`; collapse them into one `Machine`, one
   `Interpreter`, and one synchronous transition engine plus async actors.
4. **Reduce TypeScript typing overloads** — the fully-typed `Register` makes the
   third `types` argument redundant for named calls, so the factory overloads and
   option helper types must shrink rather than grow: one shared type resolver per
   concern, one schema-shaped generic instead of the per-field schema/inference
   lists, one call-signature overload per call form, and no new overloads or
   conditional helper types added by `promises`.

## 2. Context

**Promises / actors**

- `packages/contract/src/internal/machine.types.ts`: `ActorConfig` (L186) =
  `EmitterConfig | ChildConfig`; `ActivityArray` / `ActivityMap` (L189-202);
  `TransitionsConfig.actors` (L221).
- `packages/contract/src/internal/events.ts`: `EmitterDef = { next; error }` using
  `PrimitiveObject` from `@bemedev/typings` (L54); `ActorsConfigMap` (L79-82) has
  only `children`/`emitters`; `ToEventsR` derives `::next`/`::error`/`::on::` events
  (L89-125).
- `packages/contract/src/internal/options.ts`: `MachineOptions2.actors` /
  `SimpleMachineOptions.actors` / `AnyMachineOptions.actors` (L429-470); `_FnMap`
  (L257-265) lacks `::then`/`::catch`.
- `packages/app/src/states/functions/resolveNode.ts` (L46-98) classifies actors with
  `'next' in actor` and `'on' in actor || 'contexts' in actor`;
  `packages/app/src/common/interpreter/interpreter.ts` collects raw configs in
  `__collectEmitterConfigs` / `__collectChildrenConfig` (called from `__init`,
  L527-532) and runs activities/emitters/children in `__preNext` (L1578-1612).
- Anterior model (commit `b8f859e1`): `src/actor.ts` `PromiseeConfig` in
  `ActorConfig`; `src/events/types.ts` `PromiseeDef = { then; catch }`,
  `PromiseeMap`, `ActorConfigMap.promisses`; interpreter `#performPromisee` /
  `#collectedPromisees` (fire-and-forget, `${id}::then`/`::catch` events, runs
  `finally`, skips when origin state left).

**CLI / Register**

- `packages/contract/src/registry.types.ts`: `RegisterOptions` lists
  `children | emitters | tags | actions | guards | delays`; `RegisterType` entry only
  has `paths`, `events`, `options`, `pContext?`.
- Named overloads: `CreateContractNamed_F` (`packages/contract/src/contract.types.ts`
  L136-196) and `CreateMachineNamed_F` (`packages/app/src/exports/types.types.ts`
  L211-270) read only `Current['paths']`, `Current['events']`, `Current['options']`,
  `Current['pContext']`; `E` defaults to
  `Record<Current['events'], PrimitiveObject>`, `A` defaults to names-only
  `ActorsConfigMap<children, emitters>`, `Sync` defaults to `undefined`.
- CLI extraction: `packages/cli/src/core/helpers/extract.ts` takes the 3rd argument
  and calls `extractPContextType` (`pContext.ts`), only handling inline
  object/`type(...)` literals; it does not resolve the `types` identifier used in
  `packages/__tests__/contract/src/auth.fsm.ts`, so generated `pContext` is `any`.
- Emission: `packages/cli/src/core/helpers/entry.ts` `emitRegisterEntry`;
  `packages/cli/src/core/generator.ts`; generated files exist at
  `packages/__tests__/{async,contract,helpers,options,sync}/src/app.gen.ts`,
  `apps/editor/src/app.gen.ts`, `apps/graph-app/src/services/app.gen.ts`,
  `packages/machines/src/machines/app.gen.ts`.
- CLI actor parsing: `packages/cli/src/utils/reducers/reduceActors.ts`,
  `reduceTransitionsConfig.ts` (L91-99), `parseTree.ts`, `parseTree.helpers.ts`,
  `parseTree.types.ts`, `src/types.types.ts`.

**Sync/Async split**

- Machines: `packages/app/src/sync/machine/machine.ts` and
  `packages/app/src/async/machine/machine.ts` are near-identical subclasses of
  `CommonMachine`; `exports/createMachine.ts` picks one by
  `contract.types?.sync === true`.
- Interpreters: `packages/app/src/sync/interpreter/interpreter.ts` (~900 lines, sync
  engine, `@bemedev/scheduler/sync`) vs
  `packages/app/src/async/interpreter/interpreter.ts` (~1085 lines, awaits
  actions/predicates, `withTimeout`, `longRuns`, `anyPromises`); both extend
  `CommonInterpreter` (~2170 lines). `exports/interpret.ts` picks by
  `machine.TYPE === 'sync'`.
- Types: `SyncAction`/`AsyncAction` are already identical
  `FnMap<Ct, ActionResult<Ct>>` (`packages/app/src/actions/types.ts`); the difference
  is `ActionResult`/`PredicateS`/`ChildFunction2` using `MaybePromise2<Ct, T>` driven
  by `IsSync` (`packages/contract/src/internal/options.ts` L76-108) and duplicate
  `Sync*`/`Async*` types (`sync/types.types.ts`, `async/types.types.ts`,
  `transitions/types.ts`).
- Options package also branches on mode: `packages/options/src/internal/engine.ts`
  (`contract.types?.sync === true ? 'sync' : 'async'`), `plugins/types.ts`
  (`UtilityMode`, `UtilityPair`, `ResolveUtilities`), `plugins/addons/index.ts`
  (`SyncAddons`/`AsyncAddons`), `plugins/addons/actions/actions.types.ts`
  (`AsyncOptions`, `AsyncArgs`, `IsSync`, `MaybePromise2`), `internal/sync.ts` /
  `internal/async.ts`.
- Existing sync tests rely on synchronous state/subscriber updates
  (`packages/__tests__/sync/src/interpreters/subscriber.throttle-debounce.test.ts`
  asserts immediately after `send`); docs state `sync: true` makes `send` synchronous
  (`docs/tan-react/markdown/guide/installation.en.md`).

**Typing overloads (to reduce)**

- Contract factories, `packages/contract/src/contract.types.ts`: `ContractSurface`
  (L22-46, 10 generics), `CreateContractNoName_F` (L71-103, 11 generics: `Config`,
  `Pc`, `Tc`, `E`, `A`, `_E`, `_A`, `_Pc`, `_Tc`, `Eo`, `Sync`),
  `CreateContractNamed_F` (L136-196, 14 generics) and
  `CreateContract_F = Named & NoName` (L203). The unnamed and named overloads
  duplicate the same `Pc/Tc/E/A` schema + `_Pc/_Tc/_E/_A` inference pairs.
- Machine factories, `packages/app/src/exports/types.types.ts`: `OutContractSurface`
  (L40-64) duplicates `ContractSurface`; `OutContract` (L85-116, 11 generics);
  `OutMachine` (L124-127) and `OutInterpreter` (L317-319) conditionals;
  `CreateMachineNoName_F` (L150-185, 12 generics); `CreateMachineNamed_F` (L211-270,
  14 generics); `CreateMachineContract_F` (L297-299);
  `CreateMachine_F = Named & NoName & Contract` (L308-310).
- Options helpers, `packages/options/src/types.ts`: `OptionsHelper_F` (L60-67)
  branches on `ContractSyncOf`; `CreateOptionsWith` (L91-109) repeats the same
  generic call signature three times (`__call`/`provideOptions`/`provide`).
- Addons, `packages/options/src/plugins/addons/index.ts`: `Same<T>` (L58),
  `FnR2`/`FnMap2` (L66/L74), every `Addons` entry wrapped in `Same<...>` (L88-175),
  `SyncAddons`/`AsyncAddons` via `ResolveUtilities` (L178-187); `UtilityMode`/
  `ResolveUtilities` (`packages/options/src/plugins/types.ts` L5-15); `UtilityPair`
  (`packages/options/src/plugins/addons/types.ts` L29).
- Action helpers, `packages/options/src/plugins/addons/actions/actions.types.ts`:
  `Assign` has two overloads (L104-122) both forwarding `...args: AsyncArgs<F, Ct>`;
  `AsyncArgs` (L138-145) is a three-level conditional; `TraversableTuple` (L88-93)
  wraps `MaybePromise2`; `ActionHelper` (L153-156) carries the conditional rest args.
- Contract options, `packages/contract/src/internal/options.ts`: `IsSync`/
  `MaybePromise2` (L83-98), `ActionResult` (L105-108), `PredicateS`/`PredicateS3`
  (L301-313), `ChildFunction2` (L396-399), `_FnMap` (L257-265) intersects three
  mapped/partial arms.
- Descriptions, `packages/contract/src/descriptions.ts`: `SimpleDescriptionProps`
  (L33-42) duplicates `DescriptionProps` (L68-95) with loose helpers.

## 3. Assumptions & decisions to confirm

1. **Merge direction (recommended):** single **synchronous transition engine** +
   actor-based async. Actions and guards run synchronously; async work is done by
   promise actors (new), timers/activities, emitters and children.
   `SyncMachine`/`AsyncMachine` → `Machine`; `SyncInterpreter`/`AsyncInterpreter` →
   `Interpreter`.
2. **Async actions are removed** (per “no need to have async actions”): actions,
   guards and child factories are synchronous; `AsyncOptions` (`max`/`catch`/`then`
   on action helpers) is removed or deprecated. This is a breaking change (major);
   keep deprecated type aliases for one release.
   - _Alternative if a non-breaking rollout is needed:_ keep `MaybePromise`
     action/guard execution inside the single interpreter (await results) while still
     merging machine/interpreter classes and deprecating `sync: true`. Confirm which
     is preferred.
3. `sync?: true` in `ContractSchemas`/config is accepted as a deprecated no-op for
   one release (so apps/`docs` gallery keep compiling), then removed.
   `ContractSyncOf`/`IsSync`/`MaybePromise2` become deprecated aliases (`IsSync` →
   true, `MaybePromise2<Ct, T>` → `T`).
4. Promise config uses a single `TransitionConfig` for `then`/`catch` (not arrays),
   and `finally?: ActivityArray` exactly as at `machine.types.ts` L194-199. Promise
   sources live at `options.actors.promises[id]`, typed `(state) => Promise<R>`;
   `actorsMap.promises[id]` is `{ then: R; catch?: E }`.
5. Typing in `types.actorsMap` uses `type` from `@bemedev/typings`; `PromiseDef` uses
   `PrimitiveObject` from `@bemedev/typings` (mirroring `EmitterDef`).
6. Promise events are `${id}::then` and `${id}::catch`; settlement after the origin
   state exited is ignored; re-entry restarts the promise; `finally` runs after
   `then`/`catch` on both paths.
7. `RegisterType` extends with full typing fields as **optional** members so
   hand-written registers keep compiling; CLI-generated registers fill them.
   Unsupported dynamic type schemas (e.g. `type(({ optional }) => …)` with non-static
   arguments) fall back to `any` with a CLI warning.
8. The CLI's extracted types must be import-free inline declarations (keeping
   `app.gen.ts` hermetic).
9. **Overload reduction scope:** the named factories derive the full type surface
   from the `Register` entry through one resolver. The optional `types` argument
   stays accepted (existing call sites pass it) and overrides only the fields it
   provides, but each factory takes a single `ContractSchemas`-shaped generic instead
   of the `Pc`/`Tc`/`E`/`A` + inferred generic lists. Keep one call-signature
   overload per legitimate call form (contract / named / unnamed) — do not merge them
   into one conditional rest-tuple signature, which would deepen inference. "Reduce
   overloads" means removing duplicated generic lists, conditional branches and
   paired helper types, not removing call forms.
10. **No new overloads from promises:** `promises` reuses the existing actor
    extraction and typing paths (`ActorsConfigMap` third generic, `ToEventsR`,
    `GetActorsFromFlat*`, `_FnMap`) with at most one promise-specific extractor;
    `Assign`/`ActionHelper` lose their conditional rest args instead of gaining
    promise variants.
11. Deprecated `Sync*`/`Async*`/`SyncAddons`/`AsyncAddons`/`UtilityMode`/
    `UtilityPair` names are type-only re-exports; they must not reintroduce
    conditional overloads (`Same<T>`, `IsSync`, `MaybePromise2`) into active
    signatures.

## 4. Steps

### Track A — Contract & app typing for promises

**Step 1 — `PromiseConfig` actor config**

- **Files:** `packages/contract/src/internal/machine.types.ts`,
  `packages/app/src/actors/types.ts`
- **Change:** add
  ```ts
  export type PromiseConfig<Paths = string> = {
    readonly then?: TransitionConfig<Paths>;
    readonly catch?: TransitionConfig<Paths>;
    readonly finally?: ActivityArray;
  };
  ```
  extend
  `ActorConfig<Paths> = EmitterConfig<Paths> | ChildConfig<Paths> | PromiseConfig<Paths>`;
  re-export from `#actors`; add `NoExtraKeysPromiseConfig` (validate `then`/`catch`
  with `NoExtraKeysTransitionConfigSoA`, keep `finally` as `ActivityArray`) and a
  `PromiseConfig` branch in `NoExtraKeysActorConfig` **after** the emitter/child
  checks.
- **Why:** requirements 1 and 4 (state-level actor config like the old
  `PromiseeConfig`).
- **Verify:** type test
  `actors: { fetch: { then: '/done', catch: { actions: 'log', target: '/idle' }, finally: [{ guards: 'g', actions: 'a' }] } } satisfies TransitionsConfig`.

**Step 2 — Typed `promises` actors in contracts, events and options**

- **Files:** `packages/contract/src/internal/events.ts`,
  `packages/contract/src/internal/options.ts`,
  `packages/contract/src/registry.types.ts`, `packages/contract/src/descriptions.ts`,
  `packages/contract/src/contract.types.ts`,
  `packages/app/src/exports/types.types.ts`
- **Change:**
  - `events.ts`: `PromiseDef = { then: PrimitiveObject; catch?: PrimitiveObject }`;
    `PromiseConfigMap<S> = Record<S, PromiseDef>`; extend
    `ActorsConfigMap<Sc, Se, Sp = string>` with `promises?: PromiseConfigMap<Sp>`;
    add `_PromiseConfigR` producing `{ type: \`${key}::then\`; payload: then } | {
    type: \`${key}::catch\`; payload: catch }`; include it in `ToEventsR`.
  - `options.ts`: `PromiseFunction<Ct, R = any> = FnR<Ct, Promise<R>>`,
    `PromisesMap<Ct>`; add `promises` to `MachineOptions2.actors`
    (`ExtendedRecord<O['promises'], PromiseFunction<Ct, any>>`),
    `SimpleMachineOptions.actors`, `AnyMachineOptions.actors`; fold `::then` and
    `::catch` into the existing template-literal arm of `_FnMap`
    (`` `${string}::${'next' | 'error' | 'then' | 'catch'}` ``) instead of adding two
    more mapped arms.
  - `registry.types.ts`: add `'promises'` to `RegisterOptions`.
  - `descriptions.ts`: add `promises` to `SimpleDescriptionProps.actors`,
    `DescriptionProps.actors` (`OptionKeysOf<Ct, 'promises', …>`), and merge in
    `mergeDescriptions`.
  - `contract.types.ts` / `exports/types.types.ts`: thread
    `Current['options']['promises']` into the actors-map fallback
    `ActorsConfigMap<children, emitters, promises>` through the Step 3 resolver
    instead of re-declaring the generic in each overload.
- **Why:** requirement 2/3 — category named `promises`, typed `{ then, catch? }`,
  events and action handler keys typed; descriptions and named options stay
  consistent.
- **Verify:** `expectTypeOf` checks on `ToEvents`, `EventArgAll` (`fetch::then`
  payload = number, `fetch::catch` payload = string), and `actors.promises.fetch`
  returning `Promise<number>`.

**Step 3 — Full-machine `Register` type surface**

- **Files:** `packages/contract/src/registry.types.ts`,
  `packages/contract/src/contract.types.ts`,
  `packages/app/src/exports/types.types.ts`
- **Change:**
  - Extend `RegisterType` entry (new optional members, backward compatible):
    ```ts
    export type RegisterType = Record<
      string,
      {
        paths: { map: TargetDef; all: string };
        events: string; // keep for descriptions/compat
        options: RegisterOptions;
        pContext?: any; // kept
        context?: any; // new: full context type
        eventMap?: EventsMap; // new: payload map
        actorsMap?: ActorsConfigMap; // new: children/emitters/promises payloads
        tags?: string; // new: tag union
        sync?: true; // temporary until merge removes it
      }
    >;
    ```
    Every new member stays optional so hand-written registers keep compiling; the
    resolver falls back field-by-field (Assumption 7).
  - Add two single-purpose resolvers shared by `createContract` and `createMachine`
    instead of duplicating derivation in each overload:
    - `ContractTypesFromRegister<Current>`: builds the full `ContractTypes` surface
      from the entry (`events` from `ToEventObject<ToEvents<_E, _A>>` with
      `_E = Current['eventMap'] ?? EmptyObject` and
      `_A = Current['actorsMap'] ?? ActorsConfigMap<children, emitters, promises>`,
      `context` from `Current['context']`, `pContext` from `Current['pContext']`,
      `paths` from `Current['paths']['all']` (or `StatePaths<Config>` when it is
      `string`), `tags` from `Current['tags'] ?? Current['options']['tags']`,
      `optionNames: Current['options']`, `sync` from `Current['sync']`), falling back
      to the current derivations when a member is absent.
    - `ContractTypesFromSchemas<S extends ContractSchemas>`: maps one schema object
      to the same `ContractTypes` shape (`inferT<S['eventsMap']>`,
      `inferT<S['actorsMap']>`, `inferT<S['context']>`, `inferT<S['pContext']>`) with
      today's defaults (`context: undefined`, `pContext: any`, `eventsMap: never`,
      `actorsMap: ActorsConfigMap<children, emitters, promises>`, `tags: string`,
      `sync: undefined`).
  - Collapse the factory generic lists around those resolvers:
    - Named overloads become `<Name, Current, Config>` plus one optional
      `Overrides extends ContractSchemas` (only if the third argument stays
      accepted); `createMachine('name', config)` and `createContract('name', config)`
      resolve `context`, `pContext`, `eventMap`, `actorsMap`, `tags`, `paths`, `sync`
      and `options` from `Current`; an explicit `types` argument overrides only the
      fields it provides. No per-field generic defaults/fallbacks (`Tc`, `Pc`, `E`,
      `A`, `_E`, `_A`, `_Pc`, `_Tc`, `Eo`, `Tags`, `Sync`) remain in the overloads.
    - Unnamed overloads become `<Config, Schemas extends ContractSchemas = {}>`
      instead of `Pc`/`Tc`/`E`/`A` + `_Pc`/`_Tc`/`_E`/`_A` + `Eo` + `Sync`.
    - Keep exactly one signature per call form: `CreateContract_F = Named & NoName`
      (2 signatures), `CreateMachine_F = Named & NoName & Contract` (3 signatures).
      `CreateMachineContract_F`/`createMachine(contract)` stay as-is; do not add a
      fourth overload for the full Register.
  - Deduplicate the surfaces:
    - Delete `OutContractSurface` (it repeats `ContractSurface`); define one
      `ContractSurface`/`ContractTypes` helper in `@bemedev/app-contract` and import
      it in `@bemedev/app`.
    - Reduce `OutContract`'s 11-generic list to `Contract<C, Types, Options>` (keep
      `OutContract` exported as an alias if needed); `ContractMachine` and
      `OutMachine` read `Ct['types']` instead of re-threading each field, and the
      `Sync` generic disappears from both overloads once Steps 7-8 land.
    - Keep the config constraints (`CommonConfig2<Current['paths']['all']>` for
      contracts, `CommonConfig<Current['paths']['map']>` for machines) but derive
      both `paths` reads from the resolver instead of re-declaring them in every
      overload default.
  - `ContractSchemas`/named `createContract` docs updated; `RegisterType` docs state
    the entry types the entire machine/contract and that `types` is an optional
    override for named calls.
- **Why:** requirement 1 from the user — “the cli Register will now type the entire
  machine”.
- **Verify:** contract type tests with a register entry providing
  `context`/`eventMap`/`actorsMap`/`pContext`/`tags` yield `ContractContextOf`,
  `ContractEventsOf`, `ContractActorsMapOf`, `ContractOptionsOf` correctly; named
  `createMachine('auth', config)` type-tests for events payloads and actors map
  (including promises) without a third argument; unnamed calls still infer every
  schema field after the single `ContractSchemas`-shaped generic replaces the
  per-field `Pc`/`Tc`/`E`/`A` generic lists.

### Track B — App promise types, resolution, options

**Step 4 — App-level promise actor types & transition inference**

- **Files:** new `packages/app/src/promises/{types.ts,index.ts}` (add `#promises`
  path in `packages/app/tsconfig.json`), `packages/app/src/actors/types.ts`,
  `packages/app/src/transitions/types.ts`, `packages/app/src/states/types.ts`,
  `packages/app/src/types/index.ts`
- **Change:** export `PromiseConfig`/`PromiseDef`/`PromiseConfigMap`; define
  `AsyncPromise<Ct, R = any> = { src: PromiseFunction<Ct, R>; then: AsyncTransition<Ct>[]; catch: AsyncTransition<Ct>[]; finally: ActivityMap[] }`,
  `PromiseReturn<K, A>`, `PromiseError<K, A>`; add `promises: AsyncPromise<Ct>[]` to
  `AsyncTransitions`; in `transitions/types.ts` add `PromiseConfig` branches to
  `GetEventKeysFromActor` (`'then' | 'catch'`), `ExtractActionKeysFromActor` and
  `ExtractGuardsKeysFromActor` (from `then`/`catch` transitions and `finally`
  activity entries; avoid new `#states` ↔ `#transitions` cycle), add promise src-key
  extraction; in `async/types.types.ts` derive promise keys from the existing actor
  walk (generalize `_GetEmitterSrcKeyFromFlat` /
  `ExtractEmitterSrcKeyFromTransitions` to carry the actor kind instead of adding a
  parallel promise-only walker), export `GetPromisesSrcFromFlat` next to
  `GetEmittersSrcFromFlat`, and include `promises` in `GetActorsFromFlat` /
  `GetActorsSrcKeysFromFlat` / `GetActorsSrcKeysFromFlat2`.
- **Why:** actions/guards in promise transitions/finally are inferred into
  `provideOptions`; promise types are public.
- **Verify:** type tests in
  `packages/__tests__/helpers/src/transitions/types.test-d.ts` for
  `actors.fetch.then`/`catch` keys and action/guard key extraction.

**Step 5 — Resolve promise actors & machine store**

- **Files:** new `packages/app/src/promises/functions/{src.ts,to.ts}`,
  `packages/app/src/states/functions/resolveNode.ts`,
  `packages/app/src/common/machine/machine.ts`
- **Change:** `toPromiseSrc(id, promises)` and
  `toPromise(config, options, ...events)` (converts `then`/`catch` via
  `toTransition`, keeps `finally` as `ActivityMap[]`); in `resolveNode`, add
  `promises` = actors that are neither emitters (`'next' in`) nor children
  (`'on' in || 'contexts' in`), mapped through `toPromise`, and include `promises` in
  the resolved node; add `Machine.promises` getter, `_addPromises` merge and call it
  in `_addOptions`.
- **Why:** runtime source resolution with the same lifecycle as emitters/children;
  weak promise configs classified by complement.
- **Verify:** resolver test; `machine.promises` visible after `provideOptions` and
  `renew`.

**Step 6 — Options package: merge promises + unify helpers**

- **Files:** `packages/options/src/createOptions.ts` (`Legacy`, `mergeLegacy`),
  `packages/options/src/plugins/merge.ts` (`PromisesOf`,
  `MergeOptions.actors.promises`), `packages/options/src/internal/engine.ts`,
  `packages/options/src/internal/sync.ts`, `packages/options/src/internal/async.ts`,
  `packages/options/src/plugins/types.ts`,
  `packages/options/src/plugins/addons/index.ts`,
  `packages/options/src/plugins/addons/actions/actions.types.ts`,
  `packages/options/src/plugins/addons/guards.types.ts`,
  `packages/options/src/types.ts`, `packages/options/src/addons.ts`,
  `packages/options/src/index.ts`
- **Change:**
  - Add `promises` to legacy merging (`actors: { children, emitters, promises }`) and
    `MergeOptions`.
  - Collapse
    `UtilityMode`/`UtilityPair`/`ResolveUtilities`/`Same<T>`/`SyncAddons`/`AsyncAddons`/`createSyncUtilities`/`createAsyncUtilities`/`engine.ts`
    mode selection into one helper surface: `Addons<Ct>` entries become plain helper
    types (no `Same<...>` pairs), `ResolveHelpers<C>`/`OptionsHelper_F` become one
    callback type (no `ContractSyncOf` conditional), and `FnR2`/`FnMap2` are deleted
    in favor of `FnR`/`FnMap`. Keep `SyncAddons`/`AsyncAddons`/`UtilityMode`/
    `UtilityPair`/`ResolveUtilities` as deprecated type aliases only
    (`SyncAddons = AsyncAddons = Addons`, `UtilityMode = 'sync' | 'async'`,
    `UtilityPair<T> = { sync: T; async: T }`).
  - `packages/options/src/types.ts`: factor the three identical call signatures of
    `CreateOptionsWith` (`__call`, `provideOptions`, `provide`) into one
    `OptionsBuilder_F<C, L>` helper so the generic callback signature appears once.
  - Update action/guard helper types (`Assign`, `AsyncOptions`, `AsyncArgs`,
    `ActionHelper`, `TraversableTuple`) to drop `MaybePromise2`/`IsSync`
    conditionals: `TraversableTuple` returns the plain tuple, `Assign` keeps its two
    semantic overloads (`keys + fn`, `fn`) but loses `...args: AsyncArgs<F, Ct>` on
    both, `ActionHelper` loses `AsyncArgs`, and `AsyncArgs`/`AsyncOptions`/`ErrorFn`
    are removed or deprecated type-only (async work moves to promise actors).
- **Why:** chained options typing/runtime and the type-level mode split disappear
  with the async-action removal.
- **Verify:** `packages/__tests__/options/src/options.test.ts` updated (`actors`
  legacy includes `promises: {}`), option helper type tests pass.

### Track C — Merge Sync/Async

**Step 7 — Unify contract-level types (no async actions)**

- **Files:** `packages/contract/src/internal/options.ts`,
  `packages/contract/src/contract.types.ts`, `packages/contract/src/types.ts`,
  `packages/contract/src/internal/contractLike.ts`,
  `packages/app/src/actions/types.ts`, `packages/app/src/guards/types.ts`,
  `packages/app/src/delays/types.ts`, `packages/app/src/transitions/types.ts`,
  `packages/app/src/states/types.ts`, `packages/app/src/sync/types.types.ts`,
  `packages/app/src/async/types.types.ts`, `packages/app/src/types/index.ts`
- **Change:**
  - `ActionResult<Ct> = _ActionResult<Ct>`;
    `Action2<Ct> = FnMap<Ct, _ActionResult<Ct>>`;
    `PredicateS<Ct> = boolean | FnMap<Ct, boolean>`;
    `PredicateS3<Ct> = FnR<Ct, boolean>`; `ChildFunction2<Ct, R> = FnR<Ct, R>`.
  - Deprecate `IsSync`, `MaybePromise2`, `ContractSyncOf` (retain as aliases:
    `IsSync = true`, `MaybePromise2<Ct, T> = T`, `ContractSyncOf = undefined`),
    remove `sync?: true` from `ContractSchemas`/`ContractTypes` (accept but ignore in
    configs during deprecation).
  - Collapse duplicate app types: single `Action`/`ActionMap`,
    `Transition`/`Transitions`, `NodeConfig`, `Node`, `Emitter`, `Child`, plus
    `Promise`; keep `Sync*`/`Async*` names as deprecated aliases where exported
    (`AsyncAction`, `SyncAction`, `SyncMachine`, `AsyncMachine`, `SyncInterpreter`,
    `AsyncInterpreter`, `SyncConfig`, `AsyncConfig`, `SyncTransition`,
    `AsyncTransition`, …).
  - Remove the `Sync` generic and `sync` field from the factory overload results and
    `ContractTypes`; `OutMachine<Ct>` becomes one class/alias (no
    `SyncMachine | AsyncMachine` conditional) and `OutInterpreter<M>` one return type
    (no `M['TYPE'] extends 'sync'` conditional, completed in Steps 8-9).
  - Simplify the remaining overload unions: `CreateContract_F` keeps two call
    signatures (named/unnamed) and `CreateMachine_F` keeps three
    (contract/named/unnamed), with no `Sync`/`Pc`/`Tc`/`E`/`A` generic lists;
    `Assign` keeps only its two call forms (no `AsyncArgs` rest args).
- **Why:** the rationale behind the merge — with no async actions there is one type
  surface.
- **Verify:** `vp check` type checks all packages; `packages/__tests__/helpers` type
  tests pass after alias updates.

**Step 8 — Single `Machine` class**

- **Files:** `packages/app/src/sync/machine/*`, `packages/app/src/async/machine/*`,
  `packages/app/src/common/machine/machine.ts`,
  `packages/app/src/exports/createMachine.ts`,
  `packages/app/src/exports/types.types.ts`,
  `packages/options/src/plugins/anyMachine.ts` (`MachineType`, `AnyMachine.TYPE`),
  `packages/app/src/types/index.ts`
- **Change:**
  - Create one `Machine<Ct, L>` (e.g. `packages/app/src/machine/machine.ts`) merging
    `SyncMachine` + `AsyncMachine`; move `longRuns` onto it; `TYPE` becomes a single
    value (e.g. `'machine'` or kept `'async'` for compatibility — update
    `MachineType`/`AnyMachine`); keep
    `SyncMachine`/`AsyncMachine`/`createSyncMachine`/`createAsyncMachine` as
    deprecated aliases/factories to `Machine`.
  - `createMachine`/`builder` stop branching on `contract.types.sync`;
    `OutMachine<Ct>` / `ContractMachine` become the unified machine type (no
    conditional on `sync`).
- **Why:** removes duplicated machine classes; prerequisite for unified interpreter
  typing.
- **Verify:** machine tests for sync and async configs both pass against `Machine`;
  `machine instanceof Machine`.

**Step 9 — Single `Interpreter` class (synchronous engine + async actors)**

- **Files:** `packages/app/src/sync/interpreter/*`,
  `packages/app/src/async/interpreter/*`,
  `packages/app/src/common/interpreter/interpreter.ts`,
  `packages/app/src/exports/interpret.ts`, `packages/app/src/exports/types.types.ts`,
  `packages/app/src/types/index.ts`, `packages/vitest/src/types.ts`
- **Change:**
  - Create one `Interpreter<Ct, L>` built on the **sync** transition engine
    (`@bemedev/scheduler/sync`, immediate state/subscriber flushes) and keep actor
    subsystems: timeouts (`after`), activities intervals, emitters (`Pausable`),
    children, and promises (Step 10).
  - Delete/alias
    `SyncInterpreter`/`AsyncInterpreter`/`interpretSync`/`interpretAsync`;
    `interpret` always returns the unified `Interpreter`
    (`OutInterpreter`/`CreateInterpreter_F` updated; `MachineType` in vitest types
    updated or defaulted).
  - Remove async action plumbing: `withTimeout` around actions, `anyPromises` in
    self-transitions, async predicates, `AsyncPerform*` types; if an
    action/guard/child returns a thenable, record a warning/error (“Async actions are
    not supported; use a promise actor”) and ignore the promise (or throw in strict
    mode).
  - Preserve immediate sync semantics asserted in
    `packages/__tests__/sync`/`subscriber.throttle-debounce.test.ts`.
- **Why:** one runtime; async work is only actors/timers.
- **Verify:** existing sync tests pass; promise/timer/emitter/child tests adapted;
  `service.status`/value changes synchronously after `send`.

### Track D — Promise actors runtime in the unified Interpreter

**Step 10 — Promise actor lifecycle**

- **Files:** `packages/app/src/common/interpreter/interpreter.ts`, unified
  interpreter (`packages/app/src/machine`/`interpreter` module),
  `packages/app/src/common/interpreter/types.ts`
- **Change:**
  - Collection: `__collectPromiseConfigs()` from `this.__machine.flat` using the same
    complement classification as `resolveNode`; call it in `__init` alongside
    `__collectEmitterConfigs()`/`__collectChildrenConfig()`; add `toPromiseSrc(id)`
    returning `options.actors.promises[id]` with the standard warning when missing
    (`Promise (<id>) is not defined`).
  - Start timing: after all entry actions complete — `__startInitialEntries`
    continues after entry actions (including the no-actions branch) to start promises
    for active states; event/always/after transitions start them after entry actions
    finish and config updates. Track `{ from, id }` per active state; prune on exit
    so re-entry restarts.
  - Non-blocking: call the source with `this.__cloneState` and attach
    `.then`/`.catch` without awaiting anywhere in the entry/transition path; the
    current transition and other transitions proceed immediately.
  - Settlement handler (runs later): if origin state is no longer active
    (`__cannotPerform(from)` / `!__isInsideValue(from)`) ignore; else set event
    `{ type: \`${id}::then\` | \`${id}::catch\`, payload
    }`via`__changeEvent`, run `then`/`catch`transition via`__performTransitions`, apply target via `__performConfig`+`_next()`+`__flush()`, then run `finally` (`ActivityArray`, reuse `__executeActivity(from,
    toArray.typed(_finally))()` or shared helper) on both paths. Catch handler errors
    to avoid unhandled rejections; route to interpreter error/warning channels.
  - Optional: wrap source in timeout honoring `longRuns`/`DEFAULT_MAX_TIME_PROMISE`
    (confirm).
- **Why:** requirements 5 and 6.
- **Verify:** new tests under `packages/__tests__/async/src/interpreters/promises/`
  (or merged test location):
  1. entry action completes before source invocation;
  2. while promise pending, another `send` transitions immediately;
  3. `then` / `catch` events and payloads typed (`'id::then'`, `'id::catch'`
     handlers);
  4. `finally` runs on both paths (guards + actions, string shorthand);
  5. missing source warning;
  6. settlement after exit ignored; re-entry restarts;
  7. `then`/`catch` target switches state and continues `_next`;
  8. no unhandled rejections.

### Track E — CLI: full Register typing + promises parsing

**Step 11 — Serialize the entire `types` argument into Register**

- **Files:** `packages/cli/src/core/helpers/extract.ts`,
  `packages/cli/src/core/helpers/pContext.ts` (generalize to
  `types.ts`/`serializeTypes.ts`), `packages/cli/src/core/generator.ts`,
  `packages/cli/src/core/helpers/entry.ts`, `packages/cli/src/core/helpers/index.ts`
- **Change:**
  - Resolve the third argument even when it is an identifier or imported constant
    (e.g. `auth.fsm.ts`'s exported `types` object) using ts-morph variable
    declarations / symbol resolution; handle `as const` / `satisfies`.
  - Generalize serialization to emit inline TS types for `context`, `pContext`,
    `eventsMap`, `actorsMap` (children/emitters/promises with payload strings like
    `'number'`, `'never'`, `'string'`, object payloads, arrays — including
    `promises: { p: { then: ..., catch?: ... } }`), `sync` (temporary), with fallback
    `any` + warning for dynamic callbacks (`type(({ optional }) => …)`).
  - Emit full fields in `emitRegisterEntry`: keep `paths`, `events`, `options`; add
    `context`, `eventMap`, `actorsMap`, `tags`, `sync` (omit `sync` once Step 7
    removes it); `pContext` no longer `any` when extractable.
  - Emit each type union once: `events` stays the event-name union used by
    descriptions; payloads live only in `eventMap`/`actorsMap` (children, emitters,
    promises); `context`, `pContext`, `tags` and `sync` are emitted once. The
    generated entry is the single typing source for named calls, so
    `createMachine('name', config)`/`createContract('name', config)` need no third
    argument (existing sources that still pass `types` keep compiling because it is
    an optional override).
  - Update `packages/cli/src/core/helpers/extract.test.ts`, `generate.test.ts`,
    `cli.test.ts` expected outputs; regenerate all checked-in `app.gen.ts` files and
    update inline `Register` declarations
    (`packages/__tests__/contract/src/contract.test.ts`).
- **Why:** requirement 2 — the generated Register must type the entire machine,
  including the new `promises` actor payloads.
- **Verify:** `extractMachineInfo` test with
  `const types = {...}; createContract('auth', config, types)` produces full
  serialized context/eventsMap/actorsMap/pContext; named
  `createMachine('name', config)` type tests resolve events payloads and actorsMap.

**Step 12 — CLI actor parsing and entry emission for promises**

- **Files:** `packages/cli/src/utils/reducers/reduceActors.ts`, new
  `reducePromise.ts`, `reducers/index.ts`, `reduceTransitionsConfig.ts`,
  `parseTree.ts`, `parseTree.types.ts`, `parseTree.helpers.ts`,
  `packages/cli/src/types.types.ts`, `packages/cli/src/core/helpers/entry.ts`, CLI
  tests
- **Change:** classify actors as emitter (`'next' in`), child
  (`'on' in || 'contexts' in`), else promise; `reducePromise` collects
  actions/guards/targets from `then`/`catch` (via `reduceTransitions`) and `finally`
  activity entries; add `promises` set to parse-tree context/output and
  `reduceTransitionsConfig`; emit `promises: <union>;` in the `options` block; update
  `cli.test.ts`, `parseTree.test.ts`, `generate.test.ts` expectations.
- **Why:** generated options list and agent metadata must know promise actor ids (and
  `RegisterOptions` now requires `promises`).
- **Verify:** CLI tests; regenerated `.gen.ts` contain `promises:` and full type
  fields.

### Track F — Tests, migration, docs

**Step 13 — Tests & migration**

- **Files:**
  - New promise runtime/type tests (Step 10 verify list), in
    `packages/__tests__/async` (or merged test package location).
  - `packages/__tests__/helpers/src/transitions/types.test-d.ts` (promise actor keys,
    action/guard extraction);
    `packages/__tests__/helpers/src/common/functions/utils.types.test-d.ts` (if
    async-guard utilities change).
  - Merge updates: `packages/__tests__/sync` and `packages/__tests__/async` both run
    against the unified `Machine`/`Interpreter`; migrate/remove async-action coverage
    (`packages/__tests__/async/src/machine/asyncActions.test.ts`,
    `asyncActions.*.machine.ts`, async guards/child factories) into promise-actor
    equivalents or drop with the feature; keep sync behavior tests (immediate `send`,
    subscriber throttle tests) intact.
  - `packages/__tests__/contract/src/contract.test.ts` (register full types,
    descriptions include promises, options surface),
    `packages/__tests__/options/src/options.test.ts` (legacy `actors.promises`,
    unified helpers),
    `packages/__tests__/helpers/src/machine/provide-describe.test.ts` (sync/async
    aliases or updates).
  - `docs/tan-react/src/__tests__/examples.test.ts` and any
    `apps`/`packages/machines` configs using `sync: true` (should still work as
    deprecated no-op or be cleaned).
  - Overload/inference guard type tests (in `packages/__tests__/contract`,
    `packages/__tests__/helpers` and `packages/__tests__/options`): named
    `createContract('auth', config)` / `createMachine('name', config)` resolve
    `context`, `pContext`, `eventMap`, `actorsMap` (including `promises`), `tags`,
    `paths` and `options` with two arguments; `types` overrides only the fields it
    provides; a 4th argument is rejected with `@ts-expect-error`; unnamed calls still
    infer every schema field after the generic collapse; `Assign` keeps its two call
    forms and rejects the removed options argument.
- **Why:** validate feature, merge, CLI typing and keep coverage at repo standards.
- **Verify:** targeted Vitest runs, then full suite and typecheck.

**Step 14 — Documentation & migration guide**

- **Files:** `packages/app/README.md` (section 9 actors add promises; remove/replace
  “Synchronous vs Asynchronous Machines” L374-395 and “Async actions & AsyncOptions
  (AsyncMachine vs SyncMachine)” L926-979; TOC L209-215, L240);
  `docs/tan-react/markdown/guide/*` EN/FR/ES files referencing `sync: true`/async
  actions (`actions.*`, `assign.*`, `services.*`, `index.*`, `installation.*`,
  `context.*`, `typing.*`, `send-to.*`, `for.*`, `do-while.*`, `flow-authoring.*`);
  `docs/tan-react/src/routes/(home)/-i18n/home.i18n.ts` wording.
- **Change:** document promise actors
  (`actors: { fetchData: { then, catch, finally } }`,
  `actors.promises: { fetchData: async () => … }`,
  `actorsMap: type({ promises: { fetchData: { then: '…', catch: '…' } } })`), note
  start-after-entry-actions and non-blocking behavior; document the unified runtime
  and migration from async actions/guards to promise actors, and deprecation of
  `sync: true`; mention CLI-generated Register now types the whole machine (no third
  argument needed).
- **Verify:** doc examples compile/run (`docs/tan-react` tests); markdown link/nav
  checks if any.

## 5. Validation

1. Regenerate generated files after Step 12:
   - `vp run generate` in `packages/__tests__/{async,contract,helpers,options,sync}`
     (where defined)
   - `vp run app:types` in `apps/editor` and `apps/graph-app`; regenerate
     `packages/machines/src/machines/app.gen.ts` with `app-cli generate`.
2. Build workspace packages used by tests: `vp run -r pack` (or `vp run -r pretest`).
3. Type/lint/format: `vp check` (fmt + oxlint type-aware + tsgo); run it right after
   Track A (Step 3) to catch overload inference regressions before the CLI
   regeneration, and again at the end.
4. Tests: targeted first
   (`vp test packages/__tests__/async/src/interpreters/promises`,
   `vp test packages/__tests__/helpers/src/transitions`,
   `vp test packages/__tests__/contract packages/__tests__/options`,
   `vp test packages/cli`), then full `vp test` (typecheck enabled).
5. Optional size check: `vp run size` (posttest).

## 6. Risks & rollback

- **Breaking API:** removing async actions/guards/child factories, `AsyncOptions`,
  `sync` flag, `Sync*`/`Async*` classes/types affects tests, docs, apps, and
  downstream consumers. Mitigate with deprecated aliases, a migration guide, and an
  explicit major bump; confirm Assumption 2 (keep MaybePromise alternative) before
  implementing.
- **Sync semantics drift:** unified interpreter must keep synchronous
  state/subscriber updates relied on by `packages/__tests__/sync` and docs
  (`installation.en.md`: “`sync: true` makes `send` synchronous”). Benchmark/verify
  with throttle/debounce and `examples.test.ts`.
- **Weak `PromiseConfig` type ambiguity:** all-optional props overlap other shapes;
  keep emitter/child checks first in conditional types and use the complement at
  runtime (`!next && !on && !contexts`).
- **Register type serialization limitations:** dynamic `type(({ … }) => …)` schemas
  and imported types may serialize poorly; fallback to `any` + CLI warning, and
  document the supported statically-serializable subset. Generated `app.gen.ts` churn
  is large; regenerate via CLI rather than hand editing.
- **Type complexity / cycles:** `GetKeyActionsFromFlat`, `ActorsConfigMap`,
  `FlatMapN`, and new promise extractors can hit instantiation limits; avoid
  `#states` ↔ `#transitions` cycles and run `vp check` early. The overload collapse
  (one `ContractSchemas`-shaped generic, shared resolvers, single helper surface)
  must reduce instantiation count; re-measure `vp check` time after Steps 3, 6 and 7
  and keep resolvers mapped rather than recursive.
- **Overload collapse inference regressions:** replacing the per-field schema
  generics (`Pc`/`Tc`/`E`/`A` + `_Pc`/`_Tc`/`_E`/`_A`) with one
  `ContractSchemas`-shaped generic can lose contextual typing for inline
  `type({...})` / `as const` objects and widen `eventsMap` payloads. Keep one
  call-signature overload per call form (never merge named/unnamed/contract into one
  conditional rest-tuple signature), add `expectTypeOf` checks per field before
  removing the old generics, and revert to the previous generic list for one step if
  inference regresses.
- **Non-blocking promise races:** settlement handlers re-enter the interpreter; guard
  with `__cannotPerform(from)`/active-state tracking, catch handler errors to prevent
  unhandled rejections, and ensure `_next`/`__performConfig` updates don't
  double-flush.
- **Rollback:** changes are type/source only with no persisted data; revert in
  dependency order (`contract` → `options` → `app` → `cli` → generated files →
  tests/docs) or revert feature commits. Regenerate `app.gen.ts` after reverting
  `RegisterOptions`/`RegisterType`.

## 7. Out of scope

- Async actions/guards/child factories kept as a long-term feature (unless Assumption
  2 alternative is chosen).
- Promise cancellation/abort controllers, `max` timeout option, pause/resume of
  promises.
- `then`/`catch` accepting arrays (`SingleOrArrayT`); only `TransitionConfig`.
- Changes to timer/activity/emitter/child semantics beyond running them inside the
  unified interpreter.
- Arbitrary dynamic schema evaluation in the CLI (only statically serializable
  `type(...)` forms; others fall back with a warning).
- Merging the named/unnamed/contract call signatures into a single conditional
  rest-tuple signature (one overload per call form is kept), and removing the
  deprecated type-only aliases (`SyncAddons`, `AsyncAddons`, `UtilityMode`,
  `UtilityPair`, `Sync*`/`Async*`) in the same release.
- Release/version bump and changelog updates.
