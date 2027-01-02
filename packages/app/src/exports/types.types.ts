import type {
  AnyMachineOptions,
  Contract,
  ContractMachineOptions,
  ContractSchemas,
  ContractSimpleMachineOptions,
  ContractTypes,
  ContractTypesFromRegister,
  ContractTypesFromSchemas,
  Register,
  RegisterOptions,
  RegisterType,
} from '@bemedev/app-contract';
import type { AnyMachine } from '@bemedev/app-options/plugins';
import type { EmptyObject } from '@bemedev/typings';

import type { InterpretArgs } from '#common/interpreter';
import type {
  CommonConfig,
  CommonConfig2,
  CommonConfig3,
  NoExtraKeysConfig,
} from '#common/machine';

import type { InterpreterFrom } from '../sync/interpreter';
import type { Machine } from '../sync/machine';

/**
 * Assembles the contract typing surface produced by `createMachine`.
 *
 * @template `C` - Machine configuration type.
 * @template `Types` - Resolved typing surface of the machine.
 * @template `Options` - Machine options surface.
 */
export type OutContract<
  C extends CommonConfig3 = CommonConfig3,
  Types extends ContractTypes = ContractTypes,
  Options extends AnyMachineOptions = AnyMachineOptions,
> = Contract<C, Types, Options>;

/**
 * Machine class resolved from a contract.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 */
export type OutMachine<Ct extends Contract = Contract> = Machine<Ct, EmptyObject>;

/**
 * Function overload signature for creating an unnamed state machine.
 *
 * @template | {@linkcode CommonConfig2} `C` - Machine configuration type.
 * @template | {@linkcode ContractSchemas} `Schemas` - Optional type definition schemas.
 *
 * @param config - The machine configuration object.
 * @param types - Optional type definition schemas.
 *
 * @returns Resolved machine instance of type {@linkcode OutMachine}.
 */
export type CreateMachineNoName_F = <
  const C extends CommonConfig2,
  const Schemas extends ContractSchemas = Record<never, never>,
>(
  config: NoExtraKeysConfig<C>,
  types?: Schemas,
) => OutMachine<
  OutContract<
    C,
    ContractTypesFromSchemas<Schemas, string>,
    ContractSimpleMachineOptions<
      Contract<C, ContractTypesFromSchemas<Schemas, string>, AnyMachineOptions>
    >
  >
>;

/**
 * Function overload signature for creating a named state machine backed by interface {@linkcode Register}.
 *
 * The registered entry types the whole machine (`context`, `pContext`,
 * `eventMap`, `actorsMap`, `tags`, `paths`, `options`); an explicit `types`
 * argument overrides only the fields it provides.
 *
 * @template `Name` - Registered machine identifier.
 * @template `Current` - Resolved registry entry for `Name`.
 * @template `C` - Machine configuration type.
 * @template `Overrides` - Optional type schema overrides.
 *
 * @param _ - Registered machine name string.
 * @param config - The machine configuration object.
 * @param types - Optional type definition schemas overriding the register entry.
 *
 * @returns Resolved machine instance of type {@linkcode OutMachine}.
 */
export type CreateMachineNamed_F = <
  Name extends keyof Register & string,
  Current extends RegisterType[Name] = Register[Name],
  const C extends CommonConfig<Current['paths']['map']> = CommonConfig<
    Current['paths']['map']
  >,
  const Overrides extends ContractSchemas = Record<never, never>,
>(
  _: Name,
  config: NoExtraKeysConfig<C>,
  types?: Overrides,
) => OutMachine<
  OutContract<
    C,
    ContractTypesFromRegister<Current, C, Overrides>,
    ContractMachineOptions<
      Contract<
        C,
        ContractTypesFromRegister<Current, C, Overrides>,
        AnyMachineOptions
      >,
      Current['options']
    >
  >
>;

/**
 * Machine resolved from a contract.
 *
 * It is exactly {@linkcode OutMachine}.
 *
 * @template | {@linkcode Contract} `C` - Contract of the machine.
 */
export type ContractMachine<C extends Contract> = OutMachine<C>;

/**
 * Function signature for creating a state machine from a contract.
 *
 * @param contract - Contract of type `Contract`.
 *
 * @returns Resolved machine instance of type {@linkcode ContractMachine}.
 */
export type CreateMachineContract_F = <C extends Contract>(
  contract: C,
) => ContractMachine<C>;

/**
 * Combined function signature for creating a state machine.
 *
 * Accepts a contract, or the named/unnamed machine forms.
 *
 * @see -- type {@linkcode CreateMachineNamed_F}, -- type {@linkcode CreateMachineNoName_F}, -- type {@linkcode CreateMachineContract_F}
 */
export type CreateMachine_F = CreateMachineNamed_F &
  CreateMachineNoName_F &
  CreateMachineContract_F;

/**
 * Interpreter type resolved from a machine type.
 *
 * @template | {@linkcode AnyMachine} `M` - Target state machine type.
 */
export type OutInterpreter<M extends AnyMachine> = InterpreterFrom<M>;

/**
 * Function signature for instantiating an interpreter for a machine instance.
 *
 * @template | {@linkcode AnyMachine} `M` - Target machine type.
 *
 * @param args - Arguments matching type {@linkcode InterpretArgs} for the target machine.
 *
 * @returns Interpreter of type {@linkcode OutInterpreter}.
 */
export type CreateInterpreter_F = <M extends AnyMachine>(
  ...args: InterpretArgs<M>
) => OutInterpreter<M>;

export type { RegisterOptions };
