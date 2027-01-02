/**
 * Public typing surface of `@bemedev/app-options`.
 *
 * The option helpers mirror the ones injected by `machine.createOptions`, but
 * their generic parameters are resolved from a contract instead of a machine
 * instance. There is a single (synchronous) helper surface.
 */

import type {
  AnyMachineOptions,
  Contract,
  ContractOptionsOf,
} from '@bemedev/app-contract';

import { type Addons, AsyncAddons, SyncAddons } from './addons';
import { MergeOptions } from './plugins/merge';
import type { LegacyOptions } from './plugins/plugin';

export type { LegacyOptions } from './plugins/plugin';

/**
 * Helper surface injected into an options callback.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 */
export type ResolveHelpers<C extends Contract> = Addons<C>;

/**
 * Synchronous helper surface of a contract.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 *
 * @deprecated Use {@linkcode Addons} instead.
 */
export type SyncOptionsHelpers<C extends Contract> = SyncAddons<C>;

/**
 * Asynchronous helper surface of a contract.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 *
 * @deprecated There is a single runtime now: use {@linkcode Addons}.
 */
export type AsyncOptionsHelpers<C extends Contract> = AsyncAddons<C>;

/**
 * Options helper callback of a contract.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode AnyMachineOptions} `L` - Accumulated options type.
 * @template `O` - Resulting machine options type.
 */
export type OptionsHelper_F<
  C extends Contract,
  O = ContractOptionsOf<C>,
  L extends AnyMachineOptions = AnyMachineOptions,
> = (option: ResolveHelpers<C>, legacy: LegacyOptions<L>) => O;

/**
 * Shared callable signature of the options builder.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode AnyMachineOptions} `L` - Accumulated options type.
 */
export type OptionsBuilder_F<
  C extends Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = <const O extends ContractOptionsOf<C>>(helper: OptionsHelper_F<C, O, L>) => O;

/**
 * Chained builder signature accumulating the provided options in `L`.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode AnyMachineOptions} `L` - Accumulated options type.
 */
export type ProvideOptions_F<
  C extends Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = <const O extends ContractOptionsOf<C>>(
  helper: OptionsHelper_F<C, O, L>,
) => CreateOptionsWith<C, MergeOptions<L, O>>;

/**
 * Options builder callable of a contract.
 *
 * The callable receives an options helper of type
 * {@linkcode OptionsHelper_F} and returns the machine options object, which is
 * accumulated in `L` for chained `provideOptions` calls.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template | {@linkcode AnyMachineOptions} `L` - Accumulated options type.
 *
 * @see -- type {@linkcode OptionsHelper_F}
 */
export type CreateOptions2_F<
  C extends Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = OptionsBuilder_F<C, L>;

/**
 * Curried options callable.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 */
export type CreateOptionsWith<
  C extends Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = OptionsBuilder_F<C, L> & {
  provideOptions: ProvideOptions_F<C, L>;
  provide: ProvideOptions_F<C, L>;
};
