import type {
  AnyMachineOptions,
  Contract,
  ContractOptionsOf,
  EmptyObject,
} from '@bemedev/app-contract';
import type { MergeOptions } from '@bemedev/app-options/plugins';
import type { OptionsHelper_F } from '@bemedev/app-options/types';

import type { Interpreter } from '../../sync/interpreter/interpreter';

export type {
  Interpreter as AsyncInterpreter,
  InterpreterFrom as AsyncInterpreterFrom,
  Interpreter_F as AsyncInterpreter_F,
} from '../../sync/interpreter/interpreter';

/**
 * Function type signature for providing machine options to an interpreter.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type AsyncProvideMachineOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = EmptyObject,
> = <const T extends ContractOptionsOf<Ct>>(
  option: OptionsHelper_F<Ct, T, L>,
) => Interpreter<Ct, MergeOptions<L, T>>;
