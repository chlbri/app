import type { Contract } from '@bemedev/app-contract';

import { createHelpers } from './internal';
import type { CreateOptionsWith } from './types';

export type {
  AsyncOptionsHelpers,
  CreateOptionsWith,
  LegacyOptions,
  OptionsHelper_F as OptionsHelper,
  ResolveHelpers as OptionsHelpers,
  SyncOptionsHelpers,
} from './types';

export * from '@bemedev/app-contract';

/**
 * Runtime shape of the accumulated options passed as `_legacy`.
 *
 * Mirrors the records carried by a machine: `actions`, `guards`, `delays` and
 * the `actors.children` / `actors.emitters` / `actors.promises` groups.
 */
type Legacy = {
  actions?: Record<string, unknown>;
  guards?: Record<string, unknown>;
  delays?: Record<string, unknown>;
  actors?: {
    children?: Record<string, unknown>;
    emitters?: Record<string, unknown>;
    promises?: Record<string, unknown>;
  };
};

/** Options callback accepted by the runtime. */
type RuntimeHelper = (options: any, legacy: any) => any;

/** Legacy of a freshly built contract. */
const EMPTY_LEGACY: Legacy = Object.freeze({});

/**
 * Merges two option records, the incoming one overriding the previous keys.
 *
 * @param left - Previously accumulated record.
 * @param right - Newly provided record.
 *
 * @returns A frozen merged record.
 */
const mergeRecords = (
  left?: Record<string, unknown>,
  right?: Record<string, unknown>,
) => Object.freeze({ ...left, ...right });

/**
 * Merges the accumulated legacy with the options just provided.
 *
 * The incoming options override the previous ones on key collisions, matching
 * the `MergeOptions` type used by the `provideOptions` / `provide` builders.
 *
 * @param legacy - Options accumulated by the previous calls.
 * @param provided - Options produced by the current call.
 *
 * @returns A frozen, cumulative legacy.
 */
const mergeLegacy = (legacy: Legacy, provided: Legacy): Legacy => {
  const leftActors = legacy.actors ?? {};
  const rightActors = provided.actors ?? {};

  return Object.freeze({
    ...legacy,
    ...provided,
    actions: mergeRecords(legacy.actions, provided.actions),
    guards: mergeRecords(legacy.guards, provided.guards),
    delays: mergeRecords(legacy.delays, provided.delays),
    actors: Object.freeze({
      ...leftActors,
      ...rightActors,
      children: mergeRecords(leftActors.children, rightActors.children),
      emitters: mergeRecords(leftActors.emitters, rightActors.emitters),
      promises: mergeRecords(leftActors.promises, rightActors.promises),
    }),
  });
};

/**
 * Builds a callable carrying the given legacy, with the recursive builders.
 *
 * @param contract - Contract used to resolve the helpers.
 * @param legacy - Options accumulated so far.
 *
 * @returns The callable used by {@linkcode createOptions}.
 */
const buildWith = (contract: Contract, legacy: Legacy) => {
  const helpers = createHelpers(contract);

  const apply = (helper: RuntimeHelper) =>
    helper(helpers, Object.freeze({ _legacy: legacy }));

  const builder = ((helper: RuntimeHelper) => apply(helper)) as any;

  const provide = (helper: RuntimeHelper) =>
    buildWith(contract, mergeLegacy(legacy, apply(helper) ?? {}));

  builder.provideOptions = provide;
  builder.provide = provide;
  return builder;
};

/**
 * Curried `createOptions` signature.
 *
 * The returned function accepts an options callback and produces the machine
 * options object, typed with the contract option surface. Plugins are part of
 * the machine options, not of this callable.
 *
 * @example
 * ```ts
 * const options = createOptions(contract)(({ assign }) => ({
 *   actions: { increment: assign('count', ({ context }) => context.count + 1) },
 * }));
 * ```
 */
export type CreateOptions_F = <const C extends Contract>(
  contract: C,
) => CreateOptionsWith<C>;

/**
 * Creates machine options from a contract, without a machine instance.
 *
 * The returned function receives the same helpers as
 * `machine.createOptions` and produces the contract options object. Its
 * `provideOptions` and `provide` methods accumulate the provided options, so a
 * later callback can read them through `_legacy`.
 *
 * @example
 * ```ts
 * import { createContract } from '@bemedev/app-contract';
 * import { createOptions } from '@bemedev/app-options';
 *
 * const contract = createContract(
 *   {
 *     initial: 'idle',
 *     states: { idle: { on: { INC: '/idle' } } },
 *   },
 *   { context: type({ count: 'number' }) },
 * );
 *
 * const options = createOptions(contract)(({ assign }) => ({
 *   actions: {
 *     increment: assign('count', ({ context }) => context.count + 1),
 *   },
 * }));
 * ```
 *
 * @see -- type {@linkcode CreateOptions_F}
 */
export const createOptions: CreateOptions_F = ((contract: Contract) =>
  buildWith(contract, EMPTY_LEGACY)) as CreateOptions_F;
