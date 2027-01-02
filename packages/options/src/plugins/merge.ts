import type { AnyMachineOptions } from '@bemedev/app-contract/internal';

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
 * Detects a record that behaves like `any`.
 *
 * This covers both the `any` type itself and records carrying a string index
 * signature whose values are `any`, such as `Record<string, any>`. Such a
 * surface carries no usable information, so merging must let the other side
 * win instead of intersecting with it.
 *
 * @template `T` - Type to test.
 */
type IsAnyRecord<T> =
  IsAny<T> extends true
    ? true
    : string extends keyof T
      ? T extends { [key: string]: infer V }
        ? IsAny<V>
        : false
      : false;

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
 * Extracts the `actors.promises` record of an options type.
 *
 * @template `O` - Options object type.
 */
type PromisesOf<O> = RecordAt<ActorsOf<O>, 'promises'>;

/**
 * Extracts the `plugins` record of an options type.
 *
 * @template `O` - Options object type.
 */
type PluginsOf<O> = RecordAt<O, 'plugins'>;

/**
 * Concatenates the keys of two records.
 *
 * Every key of `A` and `B` is present in the result. When both records declare
 * the same key, the value of `B` wins, mirroring the runtime behavior where the
 * options provided last override the previous ones. `never` acts as an empty
 * record, and an `any`-valued surface (the `any` type or an `any`-valued string
 * index signature such as `Record<string, any>`) is ignored so it does not
 * erase the keys of the other side.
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
    : IsAnyRecord<A> extends true
      ? IsAnyRecord<B> extends true
        ? any
        : B
      : IsAnyRecord<B> extends true
        ? A
        : Omit<A, keyof B> & B;

/**
 * Merges two machine options types by concatenating the keys of their
 * `actions`, `guards`, `delays`, `actors.children`, `actors.emitters` and
 * `actors.promises` records.
 *
 * Each group keeps the value types of both sides, and the incoming options `U`
 * override `T` on key collisions. Groups absent from both sides become empty
 * records.
 *
 * @template | {@linkcode AnyMachineOptions} `T` - Existing options.
 * @template | {@linkcode AnyMachineOptions} `U` - Incoming options.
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
 * // Merged['actors']['promises'] is a merged record of promise sources
 * ```
 */
export type MergeOptions<
  T extends AnyMachineOptions,
  U extends AnyMachineOptions,
> = {
  actions: MergeRecord<ActionsOf<T>, ActionsOf<U>>;
  guards: MergeRecord<GuardsOf<T>, GuardsOf<U>>;
  delays: MergeRecord<DelaysOf<T>, DelaysOf<U>>;
  actors: {
    children: MergeRecord<ChildrenOf<T>, ChildrenOf<U>>;
    emitters: MergeRecord<EmittersOf<T>, EmittersOf<U>>;
    promises: MergeRecord<PromisesOf<T>, PromisesOf<U>>;
  };
  plugins: MergeRecord<PluginsOf<T>, PluginsOf<U>>;
};
