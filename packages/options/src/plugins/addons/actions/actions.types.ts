import {
  type Action2,
  type Contract,
  type ContractContextOf,
  type FnMap,
} from '@bemedev/app-contract';
import { NotReadonly } from '@bemedev/app-contract/bemedev';

import type { DecomposeC, SingleOrArrayL2 } from '../types';

/**
 * Internal recursive helper for constructing a tuple type by traversing object property keys.
 *
 * @template `T` - Source object type.
 * @template `K` - Tuple array of keys.
 */
type __TraversableTuple<T, K extends ReadonlyArray<keyof T>> = K extends [
  infer Key extends keyof T,
  ...infer Rest extends ReadonlyArray<keyof T>,
]
  ? readonly [T[Key], ...__TraversableTuple<T, Rest>]
  : readonly [];

/**
 * Maps object keys `K` of type `T` into a traversable tuple or property value.
 *
 * @template `T` - Source object type.
 * @template `K` - Keys extending type {@linkcode SingleOrArrayL2} of `keyof T`.
 */
export type _TraversableTuple<T, K extends SingleOrArrayL2<keyof T>> =
  K extends ReadonlyArray<keyof T>
    ? __TraversableTuple<T, K>
    : K extends keyof T
      ? NotReadonly<T[K]>
      : never;

/**
 * Maps the selected keys `K` of type `T` into a traversable tuple.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `T` - Source object type.
 * @template `K` - Keys extending type {@linkcode SingleOrArrayL2} of `keyof T`.
 */
export type TraversableTuple<
  T,
  K extends SingleOrArrayL2<keyof T>,
> = _TraversableTuple<T, K>;

/**
 * `assign` overloads: either target context keys with a value mapper, or
 * replace the whole context from a function.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 * @template `D` - Decomposed context paths accepted as keys.
 *
 * @see -- type {@linkcode FnMap}, -- type {@linkcode SingleOrArrayL2}
 */
export type Assign<
  Ct extends Contract = Contract,
  F2 extends ContractContextOf<Ct> = ContractContextOf<Ct>,
  D = DecomposeC<ContractContextOf<Ct>>,
> = {
  <
    const K extends SingleOrArrayL2<keyof D>,
    F extends TraversableTuple<D, K> = TraversableTuple<D, K>,
  >(
    keys: K,
    fn: FnMap<Ct, F>,
  ): Action2<Ct>;

  <F extends F2>(fn: FnMap<Ct, F>): Action2<Ct>;
};

/**
 * Action helper accepting a single handler function map.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template `R` - Handler return type.
 */
export type ActionHelper<C extends Contract, R = any> = <const F extends R>(
  fn: FnMap<C, NoInfer<F>>,
) => Action2<C>;
