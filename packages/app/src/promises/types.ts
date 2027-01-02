import type { ActivityMap, Contract, PromiseFunction } from '@bemedev/app-contract';

import type { Transition } from '#transitions';

export type {
  PromiseConfig,
  PromiseConfigMap,
  PromiseDef,
  PromiseError,
  PromiseFunction,
  PromiseReturn,
} from '@bemedev/app-contract';

/**
 * Resolved promise actor: a source function and its transitions.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 * @template `R` - Resolved value type.
 */
export type PromiseActor<Ct extends Contract = Contract, R = any> = {
  /** Source function returning the promise, when defined. */
  src?: PromiseFunction<Ct, R>;
  /** Transitions triggered when the promise resolves. */
  then: Transition<Ct>[];
  /** Transitions triggered when the promise rejects. */
  catch: Transition<Ct>[];
  /** Activities executed on both settlement paths. */
  finally: ActivityMap[];
};
