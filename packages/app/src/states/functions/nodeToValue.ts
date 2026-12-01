import type { NodeConfig2 } from '@bemedev/app-contract';
import type { StateValue } from '@bemedev/app-contract/bemedev';
import { tupleOf } from '@bemedev/app-contract/bemedev';

import { isAtomic, isCompound } from './checks';

/**
 * Function signature for converting state machine configuration to type {@linkcode StateValue}.
 *
 * @param body - State machine configuration.
 *
 * @returns Resolved state value of type {@linkcode StateValue}.
 */
export type NodeToValue_F = (body: NodeConfig2) => StateValue;

/**
 * Converts a state machine config into a StateValue.
 *
 * @param body - The state machine configuration to process.
 * @returns A value representation of the state machine, which can be a string,
 *         an object, or an empty object if the state is atomic.
 *
 * @see {@linkcode isAtomic}, {@linkcode isCompound}
 */
export const nodeToValue: NodeToValue_F = body => {
  if (isAtomic(body)) return {};

  if (isCompound(body)) {
    // const length = entries.length;
    const __id = body.initial;
    const initial = body.states[__id];

    const check4 = !!initial && isAtomic(initial);
    if (check4) return __id;

    const keys = Object.keys(body.states);

    /* v8 ignore else -- @preserve */
    if (keys.length === 1) {
      const key = keys[0];
      const value = body.states[key];
      if (isAtomic(value)) return key;
    }
  }

  const entries = Object.entries(body.states);

  const entries2 = entries.map(([key, body]) => {
    const __id = body.initial;
    if (__id) {
      const initial = body.states[__id];
      if (initial) {
        if (isAtomic(initial)) return tupleOf(key, __id);
        return tupleOf(key, { [__id]: nodeToValue(initial) });
      }
    }

    return tupleOf(key, nodeToValue(body as any));
  });

  const out = entries2.reduce((acc, [key, value]) => {
    acc[key] = value;
    return acc;
  }, {} as any);

  return out;
};
