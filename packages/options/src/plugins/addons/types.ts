import type { Fn } from '@bemedev/app-contract/bemedev';
import type { Decompose } from '@bemedev/decompose';
import type { PrimitiveObject } from '@bemedev/typings';

/**
 * Generic function type signature.
 *
 * Re-exported from `@bemedev/app-contract/bemedev`, the lowest layer of the
 * dependency graph, so the plugin and machine runtimes share one definition.
 */
export type { Fn };

/**
 * A type that represents a record with string keys and values of type {@linkcode R}.
 *
 * @template `S` - The string keys of the record.
 * @template `R` - The type of the values in the record, optional
 *
 * @remarks Simplified version of {@linkcode Record}
 */
export type KeyU<S extends string, R = unknown> = Record<S, R>;

/**
 * Synchronous and asynchronous variants of a single utility.
 *
 * When only one type argument is provided both variants share it.
 *
 * @template `S` - Synchronous implementation type.
 * @template `A` - Asynchronous implementation type.
 */
export type UtilityPair<S = Fn, A = S> = { sync: S; async: A };

/**
 * Decomposed context paths of type `Tc`, excluding array index segments.
 *
 * @template | {@linkcode PrimitiveObject} `Tc` - Context type to decompose.
 * @template `_Pc` - Unused private context placeholder, kept for signature parity.
 */
export type DecomposeC<
  Tc extends PrimitiveObject = PrimitiveObject,
  _Pc = any,
> = Omit<
  Decompose<NonNullable<Tc>, { object: 'both'; start: false; sep: '.' }>,
  `${string}.[${number}]${string}`
>;

/**
 * Single element or readonly array type of `T`.
 *
 * @template `T` - The element type.
 */
export type SingleOrArrayR<T> = T | readonly T[];

/**
 * Single element or array type with at least two elements of type `T`.
 *
 * @template `T` - The element type.
 */
export type SingleOrArrayL2<T> = T | [T, T, ...T[]];
