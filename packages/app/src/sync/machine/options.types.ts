import type { Contract, ContractOptions } from '@bemedev/app-contract';
import type { OptionsPlugin, PluginAddons } from '@bemedev/app-options';
import type { SimpleMachineOptions2, SyncAddons } from '@bemedev/app-plugins/addons';
import type { ResolveUtilities } from '@bemedev/app-plugins/types';

import type { SyncMachine } from './machine';

export type {
  SyncChildFunction2,
  SyncMachineOptions2,
  SyncSimpleMachineOptions,
} from '@bemedev/app-contract';

/**
 * Parameters type signature for providing options to a synchronous machine.
 *
 * @template `E` - Event object type.
 * @template `Pc` - Private context type.
 *
 * @template `T` - State tag string type.
 * @template `Mo` - Simple machine options type.
 * @template `L` - Legacy options type.
 */
export type SyncAddOptionsParam_F<
  Ct extends Contract = Contract,
  Mo = SimpleMachineOptions2,
  L = SimpleMachineOptions2,
  Ps extends readonly OptionsPlugin<any, any>[] = [],
> = (
  option: SyncAddons<Ct> & ResolveUtilities<PluginAddons<Ps>, 'sync'>,
  /**
   * Access to previously defined options from previous addOptions or provideOptions calls.
   * Provides actions, guards, emitters, machines, promises, and delays.
   */
  legacyOptions: { _legacy: L },
) => Mo;

/**
 * Function type signature for adding options to a synchronous machine
 * configuration.
 *
 * Every option type is derived from the contract: events, contexts and tags are
 * read through the contract helpers instead of being passed separately.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type SyncAddOptions_F<
  Ct extends Contract = Contract,
  L extends SimpleMachineOptions2 = SimpleMachineOptions2,
  Ps extends readonly OptionsPlugin<any, any>[] = [],
> = <const T extends ContractOptions<Ct>>(
  option: SyncAddOptionsParam_F<Ct, T, L, Ps>,
) => ContractOptions<Ct>;

/**
 * Detects the `any` type.
 *
 * Used by {@linkcode MergeRecord} so an untyped options surface does not erase
 * the keys declared by the other side of the merge.
 *
 * @template `T` - Type to test.
 */
type IsAny<T> = 0 extends 1 & T ? true : false;

/**
 * Extracts the record stored under `K` in `O`, dropping `undefined`.
 *
 * @template `O` - Options object type.
 * @template | {@linkcode PropertyKey} `K` - Property holding the record.
 */
type RecordAt<O, K extends PropertyKey> = [O] extends [never]
  ? never
  : K extends keyof O
    ? NonNullable<O[K]>
    : never;

/**
 * Extracts the `actions` record of an options type.
 *
 * @template `O` - Options object type.
 */
type ActionsOf<O> = RecordAt<O, 'actions'>;

/**
 * Extracts the `guards` record of an options type.
 *
 * @template `O` - Options object type.
 */
type GuardsOf<O> = RecordAt<O, 'guards'>;

/**
 * Extracts the `delays` record of an options type.
 *
 * @template `O` - Options object type.
 */
type DelaysOf<O> = RecordAt<O, 'delays'>;

/**
 * Extracts the `actors` record of an options type.
 *
 * @template `O` - Options object type.
 */
type ActorsOf<O> = RecordAt<O, 'actors'>;

/**
 * Extracts the `actors.children` record of an options type.
 *
 * @template `O` - Options object type.
 */
type ChildrenOf<O> = RecordAt<ActorsOf<O>, 'children'>;

/**
 * Extracts the `actors.emitters` record of an options type.
 *
 * @template `O` - Options object type.
 */
type EmittersOf<O> = RecordAt<ActorsOf<O>, 'emitters'>;

/**
 * Concatenates the keys of two records.
 *
 * Every key of `A` and `B` is present in the result. When both records declare
 * the same key, the value of `B` wins, mirroring the runtime behavior where the
 * options provided last override the previous ones. `never` acts as an empty
 * record, and `any` is ignored so an untyped options surface does not erase the
 * keys of the other side.
 *
 * @template `A` - Existing record.
 * @template `B` - Incoming record.
 */
type MergeRecord<A, B> = [A] extends [never]
  ? [B] extends [never]
    ? Record<never, never>
    : B
  : [B] extends [never]
    ? A
    : IsAny<A> extends true
      ? IsAny<B> extends true
        ? any
        : B
      : IsAny<B> extends true
        ? A
        : Omit<A, keyof B> & B;

/**
 * Merges two machine options types by concatenating the keys of their
 * `actions`, `guards`, `delays`, `actors.children` and `actors.emitters`
 * records.
 *
 * Each group keeps the value types of both sides, and the incoming options `U`
 * override `T` on key collisions. Groups absent from both sides become empty
 * records.
 *
 * @template | {@linkcode SimpleMachineOptions2} `T` - Existing options.
 * @template | {@linkcode SimpleMachineOptions2} `U` - Incoming options.
 *
 * @example
 * ```ts
 * type Merged = MergeOptions<
 *   { actions: { inc: () => void }; delays: { DELAY: 100 } },
 *   { actions: { dec: () => void }; actors: { children: { child: any } } }
 * >;
 * // Merged['actions'] is { inc: () => void } & { dec: () => void }
 * // Merged['delays'] is { DELAY: 100 }
 * // Merged['actors']['children'] is { child: any }
 * ```
 */
export type MergeOptions<
  T extends SimpleMachineOptions2,
  U extends SimpleMachineOptions2,
> = {
  actions: MergeRecord<ActionsOf<T>, ActionsOf<U>>;
  guards: MergeRecord<GuardsOf<T>, GuardsOf<U>>;
  delays: MergeRecord<DelaysOf<T>, DelaysOf<U>>;
  actors: {
    children: MergeRecord<ChildrenOf<T>, ChildrenOf<U>>;
    emitters: MergeRecord<EmittersOf<T>, EmittersOf<U>>;
  };
};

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
  Ps extends readonly OptionsPlugin<any, any>[] = [],
> = <const T extends ContractOptions<Ct>>(
  option: SyncAddOptionsParam_F<Ct, T, L, Ps>,
) => SyncMachine<Ct, MergeOptions<L, T>, Ps>;
