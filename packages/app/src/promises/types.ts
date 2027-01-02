import type {
  ActivityMap,
  ActorsConfigMap,
  Contract,
  PromiseFunction,
} from '@bemedev/app-contract';
import type { NotUndefined } from '@bemedev/app-contract/bemedev';

import type { AsyncTransition } from '#transitions';

export type {
  PromiseConfig,
  PromiseConfigMap,
  PromiseDef,
  PromiseFunction,
} from '@bemedev/app-contract';

/**
 * Resolved promise actor: a source function and its transitions.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 * @template `R` - Resolved value type.
 */
export type AsyncPromise<Ct extends Contract = Contract, R = any> = {
  /** Source function returning the promise. */
  src: PromiseFunction<Ct, R>;
  /** Transitions triggered when the promise resolves. */
  then: AsyncTransition<Ct>[];
  /** Transitions triggered when the promise rejects. */
  catch: AsyncTransition<Ct>[];
  /** Activities executed on both settlement paths. */
  finally: ActivityMap[];
};

/**
 * Resolved value type of the promise actor `K` of actors map `A`.
 *
 * @template `K` - Promise actor key.
 * @template | {@linkcode ActorsConfigMap} `A` - Actors configuration map.
 */
export type PromiseReturn<
  K extends string,
  A extends ActorsConfigMap = ActorsConfigMap,
> = NotUndefined<A['promises']>[K] extends { then: infer T } ? T : never;

/**
 * Rejected value type of the promise actor `K` of actors map `A`.
 *
 * @template `K` - Promise actor key.
 * @template | {@linkcode ActorsConfigMap} `A` - Actors configuration map.
 */
export type PromiseError<
  K extends string,
  A extends ActorsConfigMap = ActorsConfigMap,
> = NotUndefined<A['promises']>[K] extends { catch: infer E } ? E : never;
