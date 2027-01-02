import type { PrimitiveObject } from '@bemedev/typings';

import { SimpleDescriptionProps } from '../descriptions';
import type { RegisterOptions } from '../registry.types';
import type { ActorsConfigMap, EventArgAll, EventObject, EventsMap } from './events';
import { CommonConfig3 } from './machine.types';
import { AnyMachineOptions } from './options';

/**
 * Inferred typing surface of a contract.
 *
 * It is the resolved counterpart of type {@linkcode ContractSchemas}: raw
 * schemas become events, contexts and state paths. These fields are type-only;
 * they are never present at runtime and are read through the helper types
 * exported by this package.
 */
export type ContractTypes = {
  /** Union of every typed event object accepted by the machine. */
  events: EventObject;
  /** Inferred events map declared by the contract. */
  eventMap: EventsMap;
  /** Inferred actors map declared by the contract. */
  actorsMap: ActorsConfigMap;
  /** Public machine context. */
  context: PrimitiveObject;
  /** Private machine context. */
  pContext: any;
  /** Union of every state path declared by the config. */
  paths: string;
  /** Union of tags declared by the contract states. */
  tags: string;
  /** Registered option identifiers, set only by named contracts. */
  optionNames?: RegisterOptions;
};

/**
 * Minimal contract surface used by the vendored option types.
 *
 * It is the part of a contract that every state, function and option type
 * needs. `Contract` is structurally assignable to it, which avoids a circular
 * type reference between the contract definition and its option surface.
 */
export type ContractLike = {
  types: ContractTypes;

  config: CommonConfig3;
  descriptions?: SimpleDescriptionProps;
  options?: AnyMachineOptions;
};

/**
 * Extracts the machine configuration of a contract.
 *
 * @template `C` - Contract type.
 */
export type ContractConfigOf<C extends ContractLike> = C['config'];

/**
 * Extracts the description hierarchy attached to a contract.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract type.
 */
export type ContractDescriptionsOf<Ct extends ContractLike> = Ct['descriptions'];

/**
 * Extracts the inferred typing surface of a contract.
 *
 * @template `C` - Contract type.
 */
export type ContractTypesOf<C extends ContractLike> = C['types'];

/** Events union of a contract. */
export type ContractEventsOf<Ct extends ContractLike> =
  ContractTypesOf<Ct>['events'];

/** Public context of a contract. */
export type ContractContextOf<Ct extends ContractLike> =
  ContractTypesOf<Ct>['context'];

/** Private context of a contract. */
export type ContractPContextOf<Ct extends ContractLike> =
  ContractTypesOf<Ct>['pContext'];

/** Tag union of a contract. */
export type ContractTagsOf<Ct extends ContractLike> = ContractTypesOf<Ct>['tags'];

/**
 * @deprecated There is a single runtime now: contracts have no sync flag.
 * Kept as a deprecated alias resolving to `undefined`.
 */
export type ContractSyncOf<_Ct extends ContractLike = ContractLike> = undefined;

/**
 * Extracts the machine options surface of a contract.
 *
 * @template `C` - Contract type.
 */
export type ContractOptionsOf<C extends ContractLike> = NonNullable<C['options']>;

/**
 * Extracts the registered option identifiers of a named contract.
 *
 * Falls back to {@linkcode RegisterOptions} (every category typed as plain
 * `string`) for contracts that are not backed by a `Register` entry.
 *
 * @template | {@linkcode ContractLike} `C` - Contract type.
 */
export type ContractOptionNamesOf<C extends ContractLike> =
  ContractTypesOf<C> extends { optionNames: infer N extends RegisterOptions }
    ? N
    : RegisterOptions;

/**
 * Extracts the union of event names declared by a contract.
 *
 * @template `C` - {@linkcode ContractLike} type.
 */
export type ContractEventTypeOf<C extends ContractLike> =
  ContractEventsOf<C>['type'];

/**
 * Extracts every argument accepted when sending an event of the contract.
 *
 * @template `C` - {@linkcode ContractLike} type.
 */
export type ContractEventArgOf<C extends ContractLike> = EventArgAll<
  ContractEventsOf<C>
>;

/**
 * Extracts the raw events map of a contract.
 *
 * @template `C` - {@linkcode ContractLike} type.
 */
export type ContractEventsMapOf<C extends ContractLike> =
  ContractTypesOf<C>['eventMap'];

/**
 * Extracts the union of event names declared by a contract.
 *
 * @template `C` - {@linkcode ContractLike} type.
 *
 * @see -- type {@linkcode ContractEventsMapOf}
 */
export type ContractEventKeysOf<C extends ContractLike> =
  keyof ContractEventsMapOf<C>;

/**
 * Extracts the raw actors map of a contract.
 *
 * @template `C` - {@linkcode ContractLike} type.
 */
export type ContractActorsMapOf<C extends ContractLike> =
  ContractTypesOf<C>['actorsMap'];

/**
 * Extracts the union of state paths declared by a contract.
 *
 * @template `C` - {@linkcode ContractLike} type.
 */
export type ContractPathsOf<C extends ContractLike> = ContractTypesOf<C>['paths'];
