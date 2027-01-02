import { inferT, PrimitiveObject, StandardOutput } from '@bemedev/typings/types';

import type { DescriptionProps } from './descriptions';
import type {
  ActorsConfigMap,
  CommonConfig2,
  CommonConfig3,
  ContractMachineOptions,
  ContractSimpleMachineOptions,
  ContractTypes,
  EmitterDef,
  EmptyO,
  EventsMap,
  PromiseDef,
  ToEventObject,
  ToEvents,
} from './internal';
import { Register } from './registry';
import type { RegisterOptions, RegisterType } from './registry.types';
import type { Contract, ContractSchemas, StatePaths } from './types';

/**
 * Resolves one schema key of `S` to its inferred output, or `D` when the key
 * is absent.
 */
type SchemaOutput<S, K extends string, D, C> = K extends keyof S
  ? S[K] extends StandardOutput<C>
    ? inferT<S[K]>
    : D
  : D;

/**
 * Resolves the events map of a schema object.
 */
export type EventMapFromSchemas<S, D = Record<string, never>> = SchemaOutput<
  S,
  'eventsMap',
  D,
  EventsMap
>;

/**
 * Resolves the actors map of a schema object.
 */
export type ActorsMapFromSchemas<S, D = ActorsConfigMap> = SchemaOutput<
  S,
  'actorsMap',
  D,
  ActorsConfigMap
>;

/**
 * Resolves the public context of a schema object.
 */
export type ContextFromSchemas<S, D = undefined> = SchemaOutput<
  S,
  'context',
  D,
  PrimitiveObject
>;

/**
 * Resolves the private context of a schema object.
 */
export type PContextFromSchemas<S, D = any> = SchemaOutput<S, 'pContext', D, any>;

/**
 * Full {@linkcode ContractTypes} surface resolved from schema overrides with
 * the loose defaults of an unnamed contract.
 *
 * @template | {@linkcode ContractSchemas} `S` - Schema override object.
 * @template `Paths` - Resolved path union.
 */
export type ContractTypesFromSchemas<
  S extends ContractSchemas = EmptyO,
  Paths extends string = string,
> = {
  events: ToEventObject<ToEvents<EventMapFromSchemas<S>, ActorsMapFromSchemas<S>>>;
  eventMap: EventMapFromSchemas<S>;
  actorsMap: ActorsMapFromSchemas<S>;
  context: ContextFromSchemas<S>;
  pContext: PContextFromSchemas<S>;
  paths: Paths;
  tags: string;
};

/**
 * Extracts the keys of an object type `V`, or `never` when `V` is undefined.
 *
 * @template `V` - Value type to inspect.
 */
type ActorKeys<V> = [V] extends [undefined]
  ? never
  : V extends object
    ? keyof V
    : never;

/**
 * Extracts the event map of a registry entry, mapping any declared events that
 * are missing from the map to `never`.
 *
 * @template | {@linkcode RegisterType} `Current` - Registry entry of the contract.
 */
type RegisterEventMap<Current extends RegisterType[string]> = Current['eventMap'] &
  Record<Exclude<Current['events'], keyof Current['eventMap']>, never>;

/**
 * Extracts the actors map of a registry entry, completing each actor kind
 * (`children`, `emitters`, `promises`) with the options declared on the entry.
 *
 * @template | {@linkcode RegisterType} `Current` - Registry entry of the contract.
 */
type RegisterActorsMap<Current extends RegisterType[string]> =
  Current['actorsMap'] & {
    children?: Record<
      Exclude<
        Current['options']['children'],
        ActorKeys<Current['actorsMap']['children']>
      >,
      EventsMap
    >;
    emitters?: Record<
      Exclude<
        Current['options']['emitters'],
        ActorKeys<Current['actorsMap']['emitters']>
      >,
      EmitterDef
    >;
    promises?: Record<
      Exclude<
        Current['options']['promises'],
        ActorKeys<Current['actorsMap']['promises']>
      >,
      PromiseDef
    >;
  };

/**
 * Full {@linkcode ContractTypes} surface resolved from a `Register` entry,
 * optionally overridden field by field by a `types` argument.
 *
 * @template | {@linkcode RegisterType} `Current` - Registry entry of the contract.
 * @template | {@linkcode CommonConfig3} `Config` - Machine configuration type.
 * @template | {@linkcode ContractSchemas} `Overrides` - Optional schema overrides.
 */
export type ContractTypesFromRegister<
  Current extends RegisterType[string],
  Config extends CommonConfig3 = CommonConfig3,
  Overrides extends ContractSchemas = EmptyO,
> = {
  events: ToEventObject<
    ToEvents<
      EventMapFromSchemas<Overrides, RegisterEventMap<Current>>,
      ActorsMapFromSchemas<Overrides, RegisterActorsMap<Current>>
    >
  >;
  eventMap: EventMapFromSchemas<Overrides, RegisterEventMap<Current>>;
  actorsMap: ActorsMapFromSchemas<Overrides, RegisterActorsMap<Current>>;
  context: ContextFromSchemas<Overrides, Current['context']>;
  pContext: PContextFromSchemas<Overrides, Current['pContext']>;
  paths: string extends Current['paths']['all']
    ? StatePaths<Config>
    : Current['paths']['all'];
  tags: Current['tags'];
  optionNames: Current['options'];
};

/**
 * Internal contract surface used to select the options type before the
 * contract is fully assembled.
 */
type ContractSurface<
  Config extends CommonConfig3,
  Types extends ContractTypes,
  On extends RegisterOptions | undefined = undefined,
> = {
  config: Config;
  types: Types & (On extends RegisterOptions ? { optionNames: On } : EmptyO);
  describe: (props: DescriptionProps<Contract>) => any;
};

/**
 * Resolves the options surface of a contract from its resolved types.
 */
type OptionsOf<
  Config extends CommonConfig3,
  Types extends ContractTypes,
  On extends RegisterOptions | undefined,
> = On extends RegisterOptions
  ? ContractMachineOptions<ContractSurface<Config, Types, On>, On>
  : ContractSimpleMachineOptions<ContractSurface<Config, Types>>;

/**
 * Function signature for creating an unnamed contract.
 *
 * The arguments intentionally match the unnamed overload of `createMachine`
 * from `@bemedev/app`: a JSON config and optional type schemas.
 *
 * @template | {@linkcode CommonConfig2} `Config` - Machine configuration type.
 * @template | {@linkcode ContractSchemas} `Schemas` - Optional type definition schemas.
 *
 * @param config - The machine configuration object.
 * @param types - Optional type definition schemas.
 *
 * @returns Resolved contract of type {@linkcode Contract}.
 */
export type CreateContractNoName_F = <
  const Config extends CommonConfig2,
  const Schemas extends ContractSchemas = EmptyO,
>(
  config: Config,
  types?: Schemas,
) => Contract<
  Config,
  ContractTypesFromSchemas<Schemas, StatePaths<Config>>,
  OptionsOf<Config, ContractTypesFromSchemas<Schemas, StatePaths<Config>>, undefined>
>;

/**
 * Function signature for creating a named contract backed by interface
 * {@linkcode Register}.
 *
 * The registered entry drives the full typing surface: `context`, `pContext`,
 * `eventMap`, `actorsMap`, `tags`, `paths` and `options` are resolved from it.
 * An explicit `types` argument overrides only the fields it provides.
 *
 * @template | {@linkcode Register} `Name` - Registered contract identifier.
 * @template | {@linkcode RegisterType} `Current` - Resolved registry entry for `Name`.
 * @template | {@linkcode CommonConfig2} `Config` - Machine configuration type.
 * @template | {@linkcode ContractSchemas} `Overrides` - Optional schema overrides.
 *
 * @param _ - Registered contract name string.
 * @param config - The machine configuration object.
 * @param types - Optional type definition schemas overriding the register entry.
 *
 * @returns Resolved contract of type {@linkcode Contract}.
 */
export type CreateContractNamed_F = <
  Name extends keyof Register & string,
  Current extends RegisterType[Name] = Register[Name],
  const Config extends CommonConfig2<Current['paths']['all']> = CommonConfig2<
    Current['paths']['all']
  >,
  const Overrides extends ContractSchemas = EmptyO,
>(
  _: Name,
  config: Config,
  types?: Overrides,
) => Contract<
  Config,
  ContractTypesFromRegister<Current, Config, Overrides>,
  OptionsOf<
    Config,
    ContractTypesFromRegister<Current, Config, Overrides>,
    Current['options']
  >
>;

/**
 * Combined function signature for creating a contract (named or unnamed).
 *
 * @see -- type {@linkcode CreateContractNamed_F}, -- type {@linkcode CreateContractNoName_F}
 */
export type CreateContract_F = CreateContractNamed_F & CreateContractNoName_F;
