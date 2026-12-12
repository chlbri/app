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
import type { ResolveUtilities, UtilityMode } from './plugins/types';
import type { LegacyOptions } from './utility';

export type { LegacyOptions } from './utility';

/**
 * Helper surface injected into an options callback.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode UtilityMode} `M` - Execution mode.
 */
export type OptionsHelpers<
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
 * @template `O` - Resulting machine options type.
 */
export type OptionsHelper<C extends Contract, O = ContractOptions<C>> =
  ContractSync<C> extends true
    ? (option: OptionsHelpers<C, 'sync'>, legacy: LegacyOptions<C>) => O
    : (option: OptionsHelpers<C, 'async'>, legacy: LegacyOptions<C>) => O;

/**
 * Curried options callable.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 */
export type CreateOptionsWith<C extends Contract> = {
  /**
   * Builds the options object.
   *
   * @param helper - Options callback receiving the resolved helpers.
   */
  <const O extends ContractOptions<C>>(helper: OptionsHelper<C, O>): O;
};
