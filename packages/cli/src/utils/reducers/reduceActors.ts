import type { ActorConfig, RecordS } from '@bemedev/app/types';
import { createBetterSet } from '@bemedev/better-set';

import { reduceChild } from './reduceChild';
import { reduceEmitter } from './reduceEmitter';
import { reducePromise } from './reducePromise';

/**
 * Reduces a map of actor configurations into sets of actions, guards, targets,
 * pContext keys, emitters, children and promises.
 *
 * Actors are classified by shape: emitter (`next` in), child (`on` or
 * `contexts` in), otherwise promise actor.
 *
 * @param actor - Map of actor configurations keyed by actor name, each of type
 * {@linkcode ActorConfig}.
 *
 * @returns Reduced symbol sets object.
 */
export const reduceActors = (actor: RecordS<ActorConfig>) => {
  const actions = createBetterSet<string>();
  const guards = createBetterSet<string>();
  const targets = createBetterSet<string>();
  const pContextKeys = createBetterSet<string>();
  const emitters = createBetterSet<string>();
  const children = createBetterSet<string>();
  const promises = createBetterSet<string>();
  const entries = Object.entries(actor);

  entries.forEach(([key, config]) => {
    if ('next' in config) {
      const result = reduceEmitter(config);
      actions.add(...result.actions);
      guards.add(...result.guards);
      targets.add(...result.targets);
      emitters.add(key);
    } else if ('on' in config || 'contexts' in config) {
      const result = reduceChild(config);
      actions.add(...result.actions);
      guards.add(...result.guards);
      targets.add(...result.targets);
      pContextKeys.add(...result.pContextKeys);
      children.add(key);
    } else {
      const result = reducePromise(config);
      actions.add(...result.actions);
      guards.add(...result.guards);
      targets.add(...result.targets);
      promises.add(key);
    }
  });

  return { actions, guards, targets, pContextKeys, emitters, children, promises };
};
