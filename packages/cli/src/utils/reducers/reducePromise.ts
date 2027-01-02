import { toArray } from '@bemedev/app/bemedev';
import type {
  ActivityArray,
  ActivityMap,
  PromiseConfig,
  TransitionConfig,
} from '@bemedev/app/types';
import { createBetterSet } from '@bemedev/better-set';

import { reduceTransitions } from './reduceTransitions';

/**
 * Reduces a promise actor configuration into sets of actions, guards and
 * targets.
 *
 * `then` and `catch` transitions are reduced through
 * {@linkcode reduceTransitions}; `finally` activity entries contribute their
 * actions and guards on both settlement paths.
 *
 * @param promise - Promise configuration object of type {@linkcode PromiseConfig}.
 *
 * @returns Reduced symbol sets object.
 */
export const reducePromise = (promise: PromiseConfig) => {
  const actions = createBetterSet<string>();
  const guards = createBetterSet<string>();
  const targets = createBetterSet<string>();

  const thens = toArray<TransitionConfig>(promise.then);
  const catches = toArray<TransitionConfig>(promise.catch);
  const result = reduceTransitions(...thens, ...catches);
  actions.add(...result.actions);
  guards.add(...result.guards);
  targets.add(...result.targets);

  const finallys = toArray<ActivityMap>(promise.finally as ActivityArray);
  finallys.forEach(item => {
    if (typeof item === 'string') {
      actions.add(item);
      return;
    }

    const activity = reduceTransitions(item as any);
    actions.add(...activity.actions);
    guards.add(...activity.guards);
  });

  return { actions, guards, targets };
};
