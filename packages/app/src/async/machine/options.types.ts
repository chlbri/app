import type {
  AnyMachineOptions,
  Contract,
  ContractOptionsOf,
} from '@bemedev/app-contract';
import type { MergeOptions } from '@bemedev/app-options/plugins';
import type { AsyncAddons } from '@bemedev/app-options/plugins/addons';
import type { OptionsHelper_F } from '@bemedev/app-options/types';

import type { AsyncMachine } from './machine';

export type { AsyncAddons };

/**
 * Function type signature for providing options to an async machine class
 * {@linkcode AsyncMachine}.
 *
 * The machine stays parameterized by the same contract, so the returned
 * instance exposes the contract options surface.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type AsyncProvideOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = <const T extends ContractOptionsOf<Ct>>(
  option: OptionsHelper_F<Ct, T, L>,
) => AsyncMachine<Ct, MergeOptions<L, T>>;
