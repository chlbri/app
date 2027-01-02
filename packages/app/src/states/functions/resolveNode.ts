import type {
  Contract,
  ContractOptionsOf,
  NodeConfig2,
} from '@bemedev/app-contract';
import { _any, identify, toArray } from '@bemedev/app-contract/bemedev';

import { toAction } from '#actions';
import { toEmitter } from '#emitters';
import { toChild } from '#machine/functions';
import { toPromise } from '#promises';
import { toTransition } from '#transitions';

import type { Node } from '../types';
import { stateType } from './stateType';

/**
 * Function signature for resolving state node configuration into an executable type {@linkcode Node}.
 *
 * @template `Pc` - Private context type.
 * @template | {@linkcode PrimitiveObject} `Tc` - Internal context type.
 * @template `T` - Tags type.
 * @template | {@linkcode EventObject} `Eo` - Event object type.
 *
 * @param config - Node configuration object.
 * @param options - Machine options object.
 * @param events - List of machine event strings.
 *
 * @returns Resolved type {@linkcode Node} object.
 */
export type ResolveNode_F = <Ct extends Contract = Contract>(
  config: NodeConfig2,
  options?: ContractOptionsOf<Ct>,
  ...events: string[]
) => Node<Ct>;

/**
 * Resolves a node configuration into a full node with all functions.
 *
 * @param config - The node configuration to resolve.
 * @param options - Optional machine options that may include actions and actors configurations.
 * @param events - The list of events of the machine.
 * @returns A structured representation of the node with its properties and transitions.
 *
 * @see {@linkcode toAction}, {@linkcode toTransition}, {@linkcode stateType}
 */
export const resolveNode: ResolveNode_F = (config, options, ...events) => {
  // #region functions for mapping
  const aMapper = (action: any) => {
    return toAction(action, options?.actions, ...events);
  };

  const tMapper = (config: any) => {
    return toTransition(config, options, ...events);
  };

  const identifyTransitions = (value: any) => {
    return Object.entries<any>(value ?? {}).map(([__id, config]) => ({
      __id,
      ...tMapper(config),
    }));
  };
  // #endregion

  const { initial, tags: _tags } = config;
  const __id = (config as any).__id;
  const type = stateType(config);
  const tags = toArray.typed(_tags);
  const entry = toArray.typed(config.entry).map(aMapper);
  const exit = toArray.typed(config.exit).map(aMapper);

  const states = identify(config.states).map(config =>
    resolveNode(config, options, ...events),
  );

  const on = identifyTransitions(config.on);
  const always = toArray.typed(config.always).map(tMapper);
  const after = identifyTransitions(config.after);
  const actors = identify(config.actors);

  const isEmitter = (actor: any) => 'next' in actor;
  const isChild = (actor: any) => 'on' in actor || 'contexts' in actor;

  const emitters = actors
    .filter(isEmitter)
    .map(emitter => toEmitter(emitter as any, options, ...events));

  const children = actors
    .filter(isChild)
    .map(child => toChild(child as any, options, ...events));

  const promises = actors
    .filter(actor => !isEmitter(actor) && !isChild(actor))
    .map(promise => toPromise(promise as any, options, ...events));

  const out = _any({
    type,
    entry,
    exit,
    tags,
    states,
    on,
    always,
    after,
    emitters,
    children,
    promises,
  });

  if (__id) out.__id = __id;
  if (initial) out.initial = initial;

  return out;
};
