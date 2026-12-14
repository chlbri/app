import type { PrimitiveObject, StandardOutput } from '@bemedev/typings/types';

import type { DescriptionProps } from './descriptions';
import type {
  ActorsConfigMap,
  AnyMachineOptions,
  CommonConfig3,
  ContractTypes,
  EventsMap,
} from './internal';

export type * from './registry.types';

/**
 * Joins a parent state path with a child state key.
 *
 * @template `Prefix` - Parent state path.
 * @template `Key` - Child state key.
 */
type JoinPath<Prefix extends string, Key extends string> = Prefix extends ''
  ? `/${Key}`
  : `${Prefix}/${Key}`;

/**
 * Resolves the union of every state path declared by a machine configuration.
 *
 * The root path `/` is always included. Nested states produce both their own
 * path and the paths of their descendants, matching the output of the CLI
 * `parseTree` helper.
 *
 * @template `Config` - Machine configuration type.
 * @template `Prefix` - Internal path prefix used during recursion.
 *
 * @example
 * ```ts
 * type Paths = StatePaths<{
 *   initial: 'idle';
 *   states: {
 *     idle: {};
 *     working: { initial: 'busy'; states: { busy: {} } };
 *   };
 * }>;
 * // '/' | '/idle' | '/working' | '/working/busy'
 * ```
 */
export type StatePaths<Config, Prefix extends string = ''> = Config extends {
  states: infer States;
}
  ? | (Prefix extends '' ? '/' : never)
    | {
        [Key in keyof States & string]:
          | JoinPath<Prefix, Key>
          | (States[Key] extends { states: any }
              ? StatePaths<States[Key], JoinPath<Prefix, Key>>
              : never);
      }[keyof States & string]
  : Prefix extends ''
    ? '/'
    : never;

/**
 * Schema map accepted by {@linkcode createContract}.
 *
 * It deliberately mirrors the `types` argument of `createMachine` from
 * `@bemedev/app`: only the machine `context`, `pContext`, `eventsMap`,
 * `actorsMap` and `sync` flag are described. Implementations (actions, guards,
 * delays, actors) are intentionally absent.
 */
export type ContractSchemas = {
  context?: StandardOutput<PrimitiveObject>;
  pContext?: StandardOutput<any>;
  eventsMap?: StandardOutput<EventsMap>;
  actorsMap?: StandardOutput<ActorsConfigMap>;
  sync?: true | undefined;
};

/**
 * A lightweight state machine contract: the machine JSON config, its inferred
 * types and the machine options surface.
 *
 * It carries no option implementation: actions, guards, delays and actors are
 * described by type {@linkcode MachineOptions} only.
 *
 * @template `Config` - Machine configuration type.
 * @template `Types` - Inferred typing surface.
 * @template `Options` - Strict machine options surface, selected by the `sync`
 * flag: `SyncMachineOptions2` / `SyncSimpleMachineOptions` when `sync` is `true`,
 * `AsyncMachineOptions2` / `AsyncSimpleMachineOptions` otherwise.
 */
export type Contract<
  Config extends CommonConfig3 = CommonConfig3,
  Types extends ContractTypes = ContractTypes,
  Options extends AnyMachineOptions = AnyMachineOptions,
> = {
  /** Machine JSON configuration. */
  readonly config: Config;
  /** Inferred typing surface of the contract. */
  readonly types: Types;
  /** Description hierarchy attached with `describe`. */
  readonly descriptions?: DescriptionProps<Contract<Config, Types, Options>>;
  /**
   * Type-only options surface: the return type of `createOptions`. Never
   * defined at runtime.
   */
  readonly options?: Options;
  /**
   * Appends a description hierarchy to the contract.
   *
   * Calls are cumulative: existing token arrays receive the tail of the new
   * array, and missing tokens are created.
   *
   * @param props - Description hierarchy of every token category.
   *
   * @returns The contract itself.
   */
  describe(
    props: DescriptionProps<Contract<Config, Types, Options>>,
  ): Contract<Config, Types, Options>;
};
