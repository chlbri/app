import type {
  Contract,
  GuardAnd,
  GuardConfig,
  GuardOr,
  PredicateS,
  PredicateS2,
  RecordS,
} from '@bemedev/app-contract';
import type { DefinedValue } from '@bemedev/app-options/plugins/addons';
import type { ReduceArray } from '~types';

import type { FromActionConfig, NoExtraKeysAction } from '#actions';

export type { DefinedValue };

export type {
  GuardAnd,
  GuardConfig,
  GuardOr,
  GuardUnion,
  PredicateS,
  PredicateS2,
  PredicateS3,
} from '@bemedev/app-contract';

/**
 * Enforces no extra keys on guard configuration objects.
 *
 * @template `T` - Input guard configuration type.
 */
export type NoExtraKeysGuardConfig<T> = T extends string
  ? NoExtraKeysAction<T>
  : T extends GuardAnd
    ? { readonly and: NoExtraKeysGuardConfigArray<T['and']> } & Record<
        Exclude<keyof T, 'and'>,
        never
      >
    : T extends GuardOr
      ? { readonly or: NoExtraKeysGuardConfigArray<T['or']> } & Record<
          Exclude<keyof T, 'or'>,
          never
        >
      : never;

/**
 * Enforces no extra keys on tuple or array of guard configurations.
 *
 * @template | {@linkcode GuardConfig} `T` - Array of guard configurations.
 */
export type NoExtraKeysGuardConfigArray<T extends ReadonlyArray<GuardConfig>> =
  T extends [
    infer S extends GuardConfig,
    ...infer R extends ReadonlyArray<GuardConfig>,
  ]
    ? readonly [NoExtraKeysGuardConfig<S>, ...NoExtraKeysGuardConfigArray<R>]
    : [];

/**
 * Enforces no extra keys across single value or array of guard configurations.
 *
 * @template `T` - Guard configuration type.
 */
export type NoExtraKeysGuardConfigSoA<T> =
  T extends ReadonlyArray<GuardConfig>
    ? NoExtraKeysGuardConfigArray<T>
    : NoExtraKeysGuardConfig<T>;

/**
 * Retrieves guard names from a guard configuration.
 *
 * @template | {@linkcode GuardConfig} `T` - GuardConfig to reduce.
 *
 * @returns The guard name or names.
 *
 * @see {@linkcode FromActionConfig}, -- type {@linkcode ReduceArray}, {@linkcode GuardAnd}, {@linkcode GuardOr}
 */
export type FromGuard<T extends GuardConfig> = T extends string
  ? FromActionConfig<T>
  : T extends GuardAnd
    ? FromGuard<ReduceArray<T['and']>>
    : T extends GuardOr
      ? FromGuard<ReduceArray<T['or']>>
      : never;

/**
 * Union of all predicate functions.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 *
 * @returns A union type that can be a single predicate function, a combination
 * of guards with AND logic, or a combination of guards with OR logic.
 *
 * @see {@linkcode AsyncPredicateS2}, {@linkcode PredicateAnd}, {@linkcode PredicateOr}
 */
export type Predicate<Ct extends Contract = Contract> =
  | PredicateS2<Ct>
  | PredicateAnd<Ct>
  | PredicateOr<Ct>;

/**
 * Async logical AND predicate wrapper.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 */
export type PredicateAnd<Ct extends Contract = Contract> = { and: Predicate<Ct>[] };

/**
 * Async logical OR predicate wrapper.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 */
export type PredicateOr<Ct extends Contract = Contract> = { or: Predicate<Ct>[] };

/**
 * Represents a map of guards, where each key is a string and each value is an
 * {@linkcode Predicate}.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 *
 * @see -- type {@linkcode RecordS}
 */
export type PredicateMap<Ct extends Contract = Contract> = Partial<
  RecordS<PredicateS<Ct>>
>;

/**
 * `DefinedValue` is owned by `@bemedev/app-options/plugins/addons` and re-exported at
 * the top of this module.
 */
