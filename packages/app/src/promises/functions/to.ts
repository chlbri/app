import type {
  Contract,
  ContractOptionsOf,
  PromiseConfig,
} from '@bemedev/app-contract';
import { toArray } from '@bemedev/app-contract/bemedev';

import { toTransition } from '#transitions';

import type { AsyncPromise } from '../types';
import { toPromiseSrc } from './src';

/**
 * Function signature for converting a promise actor config to an
 * {@linkcode AsyncPromise} object.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 * @template `R` - Resolved value type.
 *
 * @param config - Promise config object with `__id`.
 * @param options - Machine options object.
 * @param events - List of machine event strings.
 *
 * @returns Configured {@linkcode AsyncPromise} instance.
 */
export type ToPromise_F = <Ct extends Contract = Contract, R = any>(
  config: PromiseConfig & { __id: string },
  options: ContractOptionsOf<Ct> | undefined,
  ...events: string[]
) => AsyncPromise<Ct, R>;

/**
 * Converts a promise config to a promise object with a source and transitions.
 *
 * @param config - The promise configuration.
 * @param options - The machine options.
 * @param events - List of events of the machine.
 *
 * @returns A promise object with a source, `then`, `catch` and `finally`.
 *
 * @see {@linkcode toPromiseSrc}, {@linkcode toTransition}
 */
export const toPromise: ToPromise_F = (config, options, ...events) => {
  const src = toPromiseSrc(config.__id, options?.actors?.promises);
  const mapper = (value: any) => toTransition(value, options, ...events);

  const then = toArray.typed(config.then).map(mapper);
  const _catch = toArray.typed(config.catch).map(mapper);
  const _finally = toArray.typed(config.finally);

  const out = { src, then, catch: _catch, finally: _finally } as any;

  return out;
};
