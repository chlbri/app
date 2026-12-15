import {
  Action2,
  Contract,
  ContractContextOf,
  ContractLike,
  FnMap,
  IsSync,
  MaybePromise2,
} from '@bemedev/app-contract';
import { NotReadonly } from '@bemedev/app-contract/bemedev';

import type { DecomposeC, SingleOrArrayL2 } from '../types';

/**
 * Error handler called when an asynchronous action rejects.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 * @template `Err` - Type of the thrown error.
 *
 * @returns Action receiving the error and building the next result.
 *
 * @see -- type {@linkcode Action2}
 */
export type ErrorFn<Ct extends Contract = Contract> = <Err>(err: Err) => Action2<Ct>;

/**
 * Extra options accepted by async action helpers.
 *
 * @template | {@linkcode EventObject} `Eo` - Event object type.
 * @template `Pc` - Private context type.
 * @template | {@linkcode PrimitiveObject} `Tc` - Public context type.
 * @template `T` - State tag string type.
 */
export type AsyncOptions<C extends Contract = Contract> = {
  /**
   * Called with the thrown error and current context snapshot when
   * the async function rejects. Return value is merged as ActionResult.
   * When omitted, rejection propagates to interpreter's `_addError` channel.
   *
   * @see -- type {@linkcode ErrorFn}
   */
  catch: ErrorFn<C>;

  /** Optional action executed upon success. */
  then?: Action2<C>;

  /** Maximum duration in milliseconds before the action is aborted. */
  max?: number;
};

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
 * Maps the selected keys `K` of type `T` into a traversable tuple, resolved
 * according to the contract syncness.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `T` - Source object type.
 * @template `K` - Keys extending type {@linkcode SingleOrArrayL2} of `keyof T`.
 * @template `R` - Traversable tuple of `T` for the selected keys.
 *
 * @see -- type {@linkcode MaybePromise2}
 */
export type TraversableTuple<
  Ct extends ContractLike,
  T,
  K extends SingleOrArrayL2<keyof T>,
  R extends _TraversableTuple<T, K> = _TraversableTuple<T, K>,
> = MaybePromise2<Ct, R>;

/**
 * Synchronous `assign` overloads: either target context keys with a value
 * mapper, or replace the whole context from a function.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 * @template `D` - Decomposed context paths accepted as keys.
 *
 * @see -- type {@linkcode FnMap}, -- type {@linkcode SingleOrArrayL2}
 */
export type Assign<
  Ct extends Contract = Contract,
  F2 extends MaybePromise2<Ct, ContractContextOf<Ct>> = MaybePromise2<
    Ct,
    ContractContextOf<Ct>
  >,
  D = DecomposeC<ContractContextOf<Ct>>,
> = {
  <
    const K extends SingleOrArrayL2<keyof D>,
    const F extends TraversableTuple<Ct, D, K> = TraversableTuple<Ct, D, K>,
  >(
    keys: K,
    fn: FnMap<Ct, NoInfer<F>>,
    ...args: AsyncArgs<F, Ct>
  ): Action2<Ct>;

  <const F extends F2>(
    fn: FnMap<Ct, NoInfer<F>>,
    ...args: AsyncArgs<F, Ct>
  ): Action2<Ct>;
};

/**
 * Conditional rest arguments for async action helpers.
 *
 * Options are required when the handler returns a `Promise` and rejected for
 * synchronous handlers. When the return type cannot be resolved (for example
 * with an unannotated handler parameter), options stay optional instead of
 * being rejected.
 *
 * @template `F` - Handler return type.
 * @template | {@linkcode EventObject} `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template | {@linkcode PrimitiveObject} `Tc` - Public context type.
 * @template `T` - State tag string type.
 */
export type AsyncArgs<F, Ct extends Contract = Contract> =
  IsSync<Ct> extends true
    ? []
    : unknown extends F
      ? [AsyncOptions<Ct>?]
      : F extends Promise<any>
        ? [AsyncOptions<Ct>]
        : [];

/**
 * Async action helper accepting optional {@linkcode AsyncOptions}.
 *
 * @template | {@linkcode Contract} `C` - Contract type.
 * @template `F` - Handler return type.
 */
export type ActionHelper<C extends Contract, R = any> = <const F extends R>(
  fn: FnMap<C, NoInfer<F>>,
  ...args: AsyncArgs<F, C>
) => Action2<C>;
