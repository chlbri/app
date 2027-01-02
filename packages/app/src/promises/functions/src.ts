import type { Contract, PromiseFunction, PromisesMap } from '@bemedev/app-contract';

/**
 * Function signature for resolving a promise source function from a promises map.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 * @template `R` - Resolved value type.
 *
 * @param id - Promise actor identifier string.
 * @param promises - Optional map of promise factories.
 *
 * @returns Resolved promise function or `undefined`.
 */
export type ToPromiseSrc_F = <Ct extends Contract = Contract, R = any>(
  id: string,
  promises?: PromisesMap<Ct>,
) => PromiseFunction<Ct, R> | undefined;

/**
 * Resolves a promise source function from the machine promises options map.
 *
 * @param id - Promise actor identifier.
 * @param promises - Map of promise functions.
 *
 * @returns Resolved promise function or `undefined`.
 *
 * @see {@linkcode ToPromiseSrc_F}
 */
export const toPromiseSrc: ToPromiseSrc_F = (id, promises) => {
  return promises?.[id] as any;
};
