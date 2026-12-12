/**
 * Public typing surface of `@bemedev/app-options`.
 *
 * The option helpers mirror the ones injected by `machine.createOptions`, but
 * their generic parameters are resolved from a contract instead of a machine
 * instance. The `sync` flag carried by the contract selects the synchronous or
 * the asynchronous surface.
 */

import type { Contract, ContractOptions, ContractSync } from '@bemedev/app-contract';

import { Addons, AsyncAddons, SyncAddons } from './addons';
import { MergeOptions } from './plugins/merge';
import type { LegacyOptions } from './plugins/plugin';
import type {
  ResolveUtilities,
  SimpleMachineOptions2,
  UtilityMode,
} from './plugins/types';

export type { LegacyOptions } from './plugins/plugin';

/**
 * Helper surface injected into an options callback.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode UtilityMode} `M` - Execution mode.
 */
export type ResolveHelpers<
  C extends Contract,
  M extends UtilityMode,
> = ResolveUtilities<Addons<C>, M>;

/**
 * Synchronous helper surface of a contract.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 *
 * @deprecated Use {@linkcode SyncAddons} instead.
 */
export type SyncOptionsHelpers<C extends Contract> = SyncAddons<C>;

/**
 * Asynchronous helper surface of a contract.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 *
 * @deprecated Use {@linkcode AsyncAddons} instead.
 */
export type AsyncOptionsHelpers<C extends Contract> = AsyncAddons<C>;

/**
 * Options helper callback resolved from the contract's `sync` flag.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode SimpleMachineOptions2} `L` - Accumulated options type.
 * @template `O` - Resulting machine options type.
 */
export type OptionsHelper_F<
  C extends Contract,
  O = ContractOptions<C>,
  L extends SimpleMachineOptions2 = SimpleMachineOptions2,
> =
  ContractSync<C> extends true
    ? (option: ResolveHelpers<C, 'sync'>, legacy: LegacyOptions<L>) => O
    : (option: ResolveHelpers<C, 'async'>, legacy: LegacyOptions<L>) => O;

/**
 * Options builder callable of a contract.
 *
 * The callable receives an options helper of type
 * {@linkcode OptionsHelper_F} and returns the machine options object, which is
 * accumulated in `L` for chained `provideOptions` calls.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode SimpleMachineOptions2} `L` - Accumulated options type.
 *
 * @see -- type {@linkcode OptionsHelper_F}
 */
export type CreateOptions2_F<
  C extends Contract,
  L extends SimpleMachineOptions2 = SimpleMachineOptions2,
> = <const O extends ContractOptions<C>>(helper: OptionsHelper_F<C, O, L>) => O;

/**
 * Curried options callable.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 */
export type CreateOptionsWith<
  C extends Contract,
  L extends SimpleMachineOptions2 = SimpleMachineOptions2,
> = {
  /**
   * Builds the options object.
   *
   * @param helper - Options callback receiving the resolved helpers.
   */
  <const O extends ContractOptions<C>>(helper: OptionsHelper_F<C, O, L>): O;

  provideOptions: <const O extends ContractOptions<C>>(
    helper: OptionsHelper_F<C, O, L>,
  ) => CreateOptionsWith<C, MergeOptions<L, O>>;

  provide: <const O extends ContractOptions<C>>(
    helper: OptionsHelper_F<C, O, L>,
  ) => CreateOptionsWith<C, MergeOptions<L, O>>;
};
