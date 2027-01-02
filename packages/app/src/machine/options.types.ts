import type {
  AnyMachineOptions,
  Contract,
  ContractOptionsOf,
} from '@bemedev/app-contract';
import type { MergeOptions } from '@bemedev/app-options/plugins';
import type { Addons } from '@bemedev/app-options/plugins/addons';
import type { OptionsHelper_F } from '@bemedev/app-options/types';

import type { Machine } from './machine';

export type {
  ChildFunction2,
  MachineOptions2,
  SimpleMachineOptions,
} from '@bemedev/app-contract';

/**
 * Helper surface of a machine.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 */
export type MachineAddons<Ct extends Contract = Contract> = Addons<Ct>;

/**
 * @deprecated There is a single runtime now: use {@linkcode Addons}.
 */
export type AsyncAddons<Ct extends Contract = Contract> = Addons<Ct>;

/**
 * Function type signature for providing options to a machine class
 * {@linkcode Machine}.
 *
 * The machine stays parameterized by the same contract, so the returned
 * instance exposes the contract options surface.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type ProvideOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = <const T extends ContractOptionsOf<Ct>>(
  option: OptionsHelper_F<Ct, T, L>,
) => Machine<Ct, MergeOptions<L, T>>;

/**
 * @deprecated There is a single runtime now: use {@linkcode ProvideOptions_F}.
 */
export type SyncProvideOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = ProvideOptions_F<Ct, L>;

/**
 * @deprecated There is a single runtime now: use {@linkcode ProvideOptions_F}.
 */
export type AsyncProvideOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = ProvideOptions_F<Ct, L>;
