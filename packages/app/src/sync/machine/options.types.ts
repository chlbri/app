import type { Contract, ContractOptions } from '@bemedev/app-contract';
import type {
  MergeOptions,
  SimpleMachineOptions2,
} from '@bemedev/app-options/plugins';
import type { OptionsHelper_F } from '@bemedev/app-options/types';

import type { SyncMachine } from './machine';

export type {
  SyncChildFunction2,
  SyncMachineOptions2,
  SyncSimpleMachineOptions,
} from '@bemedev/app-contract';

/**
 * Function type signature for providing options to a synchronous machine class
 * {@linkcode SyncMachine}.
 *
 * The machine stays parameterized by the same contract, so the returned
 * instance exposes the contract options surface.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type SyncProvideOptions_F<
  Ct extends Contract = Contract,
  L extends SimpleMachineOptions2 = SimpleMachineOptions2,
> = <const T extends ContractOptions<Ct>>(
  option: OptionsHelper_F<Ct, T, L>,
) => SyncMachine<Ct, MergeOptions<L, T>>;
