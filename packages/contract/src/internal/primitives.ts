/**
 * String-keyed record.
 *
 * @template `T` - Value type.
 */
export type RecordS<T = unknown> = Record<string, T>;

/**
 * Single value or a non-empty array of values.
 *
 * @template `T` - Value type.
 */
export type SingleOrArrayL<T> = T | readonly [...(readonly T[]), T];

export type AnyRecord = Record<string, any>;

/**
 * Empty event payload.
 *
 * `Record<never, never>` is required: `Record<string, never>` adds a string
 * index signature, which changes event payload equality checks.
 */
export type EmptyObject = Record<never, never>;

/**
 * Alias of {@linkcode EmptyObject}
 */
export type EmptyO = EmptyObject;
