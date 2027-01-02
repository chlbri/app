import type {
  AlwaysConfig,
  BaseConfig,
  ChildFunction2,
  Contract,
  ContractActorsMapOf,
  DelayedTransitions,
  FnMap,
  RecordS,
  StateType,
  TargetDef,
} from '@bemedev/app-contract';
import type { Equals, Identify, Keys } from '@bemedev/app-contract/bemedev';
import type {
  Action2,
  ActivityConfig,
  CommonConfig,
  DelayFunction2,
  EmitterDef,
  EmitterFunction,
  PredicateS,
  PromiseDef,
  PromiseFunction,
  TransitionsConfig,
} from '@bemedev/app-contract/internal';
import type { ConfigFrom, KeyU } from '@bemedev/app-options/plugins/addons';
import type { Recompose } from '@bemedev/decompose';
import type { ReduceArray } from '~types';

import type { FromActionConfig, SyncAction } from '#actions';
import type { ActorConfig } from '#actor';
import type { EmitterReturn } from '#emitters';
import type { Predicate } from '#guards';
import type { PromiseReturn } from '#promises';
import type {
  ExtractActionsFromActivity,
  ExtractDelaysFromActivity,
  ExtractGuardsFromActivity,
  ExtractTagsFromFlat,
  FlatMapN,
} from '#states';
import type {
  AsyncTransition,
  ExtractActionKeysFromTransitions,
  ExtractChildKeysFromTransitions,
  ExtractDelayKeysFromTransitions,
  ExtractEmitterSrcKeyFromTransitions,
  ExtractGuardKeysFromTransitions,
  ExtractPromiseSrcKeyFromTransitions,
} from '#transitions';

import type {
  ChildEvents,
  GetEventsFromConfig,
  NoExtraKeysTargetDef,
} from './types';

/**
 * Transitions configuration container for synchronous state machines.
 *
 * @template `Paths` - State path union.
 */
export type SyncTransitionsConfig<Paths extends string = string> = {
  readonly on?: DelayedTransitions<Paths>;
  readonly always?: AlwaysConfig<Paths>;
  readonly actors?: RecordS<ActorConfig<Paths>>;
};

/**
 * Common node configuration options for synchronous state nodes.
 *
 * @template `Paths` - State path union.
 */
export type SyncCommonNodeConfig<Paths extends string = string> = BaseConfig &
  SyncTransitionsConfig<Paths>;

/**
 * State node configuration structure for synchronous state machines.
 *
 * @template `Paths` - State path union.
 */
export type SyncNodeConfig<Paths extends string = string> =
  SyncCommonNodeConfig<Paths> &
    (
      | {
          readonly type?: 'atomic';
          readonly initial?: never;
          readonly states?: never;
        }
      | {
          readonly type?: 'compound';
          readonly initial: string;
          readonly states: RecordS<SyncNodeConfig<Paths>>;
        }
      | {
          readonly type: 'parallel';
          readonly initial?: never;
          readonly states: RecordS<SyncNodeConfig<Paths>>;
        }
    );

/**
 * Type representing the main JSON node config of a sync state machine.
 *
 * @template `Paths` - Target definitions.
 */
export type SyncConfig<
  Paths extends NoExtraKeysTargetDef<TargetDef> = NoExtraKeysTargetDef<TargetDef>,
> = SyncNodeConfig<Paths['targets']> & {
  readonly strict?: boolean;
  readonly __longRuns?: boolean;
};

/**
 * Represents a transition in a state machine with full defined functions.
 *
 * @template | {@linkcode EventObject} `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template `T` - State path string type.
 *
 * @see -- type {@linkcode SyncAction}, -- type {@linkcode Predicate}
 */
export type SyncTransition<Ct extends Contract = Contract> = {
  readonly target?: string;
  readonly actions: SyncAction<Ct>[];
  readonly guards: Predicate<Ct>[];
};

/**
 * Synchronous emitter configuration container.
 *
 * @template | {@linkcode EventObject} `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template `T` - State path string type.
 * @template `R` - Return value type.
 */
export type SyncEmitter<Ct extends Contract = Contract, R = any> = {
  src: EmitterFunction<Ct, R>;
  next: SyncTransition<Ct>[];
  error: SyncTransition<Ct>[];
  complete: SyncTransition<Ct>[];
};

/**
 * Synchronous child actor configuration.
 *
 * @template | {@linkcode EventObject} `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template `T` - State path type.
 * @template `R` - Return type.
 */
export type SyncChild<
  Ct extends Contract = Contract,
  R extends { eventsMap: any } = { eventsMap: any },
> = {
  src: ChildFunction2<Ct, R>;
  id: string;
  on: Identify<RecordS<SyncTransition<Ct>>>[];
  contexts: string[];
};

/**
 * Synchronous child function map.
 *
 * @template | {@linkcode EventObject} `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template `T` - State path type.
 * @template `R` - Return type.
 */
export type SyncChildFunction<
  Ct extends Contract = Contract,
  R extends { eventsMap: any } = { eventsMap: any },
> = FnMap<Ct, R, `${string}::on::${string}`>;

/**
 * Represents all transitions inside a state config with full defined functions.
 *
 * @template | {@linkcode EventObject} `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template `T` - State path string type.
 *
 * @see -- type {@linkcode SyncTransition}, -- type {@linkcode Identify}
 */
export type SyncTransitions<Ct extends Contract = Contract> = {
  on: Identify<SyncTransition<Ct>>[];
  always: SyncTransition<Ct>[];
  after: Identify<SyncTransition<Ct>>[];
  emitters: SyncEmitter<Ct>[];
  children: SyncChild<Ct>[];
};

/**
 * Synchronous executable state node structure.
 *
 * @template | {@linkcode EventObject} `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template `T` - State path string type.
 */
export type SyncNode<Ct extends Contract = Contract> = {
  id?: string;
  type: StateType;
  entry: SyncAction<Ct>[];
  exit: SyncAction<Ct>[];
  tags: string[];
  states: Identify<SyncNode<Ct>>[];
  initial?: string;
} & SyncTransitions<Ct>;

/**
 * Type representing the main JSON node config of a state machine.
 *
 * @see -- type {@linkcode CommonConfig}
 */
export type AsyncConfig<
  Paths extends NoExtraKeysTargetDef<TargetDef> = NoExtraKeysTargetDef<TargetDef>,
> = CommonConfig<Paths>;

/**
 * Extracts state tags union from an async machine configuration `T`.
 *
 * @template `T` - Async configuration type {@linkcode AsyncConfig}.
 */
export type ExtractTagsFromConfig<T extends AsyncConfig> = ExtractTagsFromFlat<
  FlatMapN<T>
>;

/**
 * Type representing all action keys from a flat map of nodes.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 *
 * @see -- type {@linkcode TransitionsConfig}, -- type {@linkcode ActivityConfig}, -- type {@linkcode FromActionConfig}, -- type {@linkcode ExtractActionKeysFromTransitions}, -- type {@linkcode ExtractActionsFromActivity}, -- type {@linkcode ReduceArray}
 */
export type _GetKeyActionsFromFlat<Flat extends FlatMapN> = {
  [key in keyof Flat]:
    | ExtractActionKeysFromTransitions<Extract<Flat[key], TransitionsConfig>>
    | ExtractActionsFromActivity<Extract<Flat[key], { activities: ActivityConfig }>>
    | FromActionConfig<ReduceArray<Extract<Flat[key], { entry: any }>['entry']>>
    | FromActionConfig<
        ReduceArray<Extract<Flat[key], { exit: any }>['exit']>
      > extends infer V
    ? unknown extends V
      ? never
      : V
    : never;
}[keyof Flat];

/**
 * Type representing all guard keys from a flat map of nodes.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 *
 * @see -- type {@linkcode TransitionsConfig}, -- type {@linkcode ActivityConfig}, -- type {@linkcode ExtractGuardKeysFromTransitions}, -- type {@linkcode ExtractGuardsFromActivity}
 */
type _GetKeyGuardsFromFlat<Flat extends FlatMapN> = {
  [key in keyof Flat]:
    | ExtractGuardKeysFromTransitions<Extract<Flat[key], TransitionsConfig>>
    | ExtractGuardsFromActivity<
        Extract<Flat[key], { activities: ActivityConfig }>
      > extends infer V
    ? unknown extends V
      ? never
      : V
    : never;
}[keyof Flat];

/**
 * Internal helper type to extract emitter source keys from a flat map of nodes.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 */
type _GetEmitterSrcKeyFromFlat<Flat extends FlatMapN> = {
  [key in keyof Flat]: ExtractEmitterSrcKeyFromTransitions<
    Extract<Flat[key], TransitionsConfig>
  > extends infer V
    ? unknown extends V
      ? never
      : V
    : never;
}[keyof Flat];

/**
 * Internal helper type to extract promise source keys from a flat map of nodes.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 */
type _GetPromiseSrcKeyFromFlat<Flat extends FlatMapN> = {
  [key in keyof Flat]: ExtractPromiseSrcKeyFromTransitions<
    Extract<Flat[key], TransitionsConfig>
  > extends infer V
    ? unknown extends V
      ? never
      : V
    : never;
}[keyof Flat];

/**
 * Internal helper type to extract child keys from a flat map of nodes.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 */
type _GetChildKeysFromFlat<Flat extends FlatMapN> = {
  [key in keyof Flat]: ExtractChildKeysFromTransitions<
    Extract<Flat[key], TransitionsConfig>
  >;
}[keyof Flat];

/**
 * Type representing all delay keys from a flat map of nodes.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 *
 * @see -- type {@linkcode TransitionsConfig}, -- type {@linkcode ActivityConfig}, -- type {@linkcode ExtractDelayKeysFromTransitions}, -- type {@linkcode ExtractDelaysFromActivity}
 */
type _GetDelayKeysFromFlat<Flat extends FlatMapN> = {
  [key in keyof Flat]:
    | ExtractDelayKeysFromTransitions<Extract<Flat[key], TransitionsConfig>>
    | ExtractDelaysFromActivity<Flat[key]> extends infer V
    ? unknown extends V
      ? never
      : V
    : never;
}[keyof Flat];

/**
 * Provide a record of all actions by key and {@linkcode Action2} function.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 * @template | {@linkcode EventsMap} `E` - Events map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 *
 * @see -- type {@linkcode _GetKeyActionsFromFlat}
 */
export type GetActionsFromFlat<
  Flat extends FlatMapN,
  Ct extends Contract = Contract,
> = Record<_GetKeyActionsFromFlat<Flat>, Action2<Ct>>;

/**
 * Provide a record of all guards by key and {@linkcode PredicateS} function.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 * @template | {@linkcode EventsMap} `E` - Events map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 *
 * @see -- type {@linkcode _GetKeyGuardsFromFlat}
 */
export type GetGuardsFromFlat<
  Flat extends FlatMapN,
  Ct extends Contract = Contract,
> = Record<_GetKeyGuardsFromFlat<Flat>, PredicateS<Ct>>;

/**
 * Provide a record of all delays by key and {@linkcode DelayFunction2} function.
 *
 * @template | {@linkcode FlatMapN} `Flat` - Flat map of nodes.
 * @template | {@linkcode EventsMap} `E` - Events map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 *
 * @see -- type {@linkcode _GetDelayKeysFromFlat}
 */
export type GetDelaysFromFlat<
  Flat extends FlatMapN,
  Ct extends Contract = Contract,
> = Record<_GetDelayKeysFromFlat<Flat>, DelayFunction2<Ct>>;

/**
 * Get all events from a machine.
 *
 * @template `T` - Machine type exposing a `config` member.
 *
 * @see -- type {@linkcode ConfigFrom}, -- type {@linkcode GetEventsFromConfig}
 */
export type GetEventsFromMachine<T extends KeyU<'config'>> = GetEventsFromConfig<
  Extract<ConfigFrom<T>, AsyncConfig>
>;

/**
 * Record type mapping emitter source keys to emitter definition.
 *
 * @template `Flat` - Flat map of nodes.
 */
export type GetEmittersSrcKeyFromFlat<Flat extends FlatMapN> = Record<
  _GetEmitterSrcKeyFromFlat<Flat>,
  EmitterDef
>;

/**
 * Record type mapping emitter source keys to async emitter function signatures.
 *
 * @template `Flat` - Flat map of nodes.
 * @template `E` - Event object type.
 * @template `A` - Actors config map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 */
export type GetEmittersSrcFromFlat<
  Flat extends FlatMapN,
  Ct extends Contract = Contract,
> = {
  [key in _GetEmitterSrcKeyFromFlat<Flat>]: EmitterFunction<
    Ct,
    EmitterReturn<key, ContractActorsMapOf<Ct>>
  >;
};

/**
 * Get all emitters from a machine config.
 *
 * @template | {@linkcode AsyncConfig} `C` - Machine configuration type.
 *
 * @see -- type {@linkcode FlatMapN}, -- type {@linkcode GetEmittersSrcKeyFromFlat}
 */
export type GetEmittersSrcFromConfig<C extends AsyncConfig> =
  GetEmittersSrcKeyFromFlat<FlatMapN<C>>;

/**
 * Get all emitters from a machine.
 *
 * @template `T` - Machine type exposing a `config` member.
 *
 * @see -- type {@linkcode ConfigFrom}, -- type {@linkcode GetEmittersSrcFromConfig}
 */
export type GetEmittersSrcFromMachine<T extends KeyU<'config'>> =
  GetEmittersSrcFromConfig<Extract<ConfigFrom<T>, AsyncConfig>>;

/**
 * Record type mapping promise source keys to promise definitions.
 *
 * @template `Flat` - Flat map of nodes.
 */
export type GetPromisesSrcKeyFromFlat<Flat extends FlatMapN> = Record<
  _GetPromiseSrcKeyFromFlat<Flat>,
  PromiseDef
>;

/**
 * Record type mapping promise source keys to promise functions.
 *
 * @template `Flat` - Flat map of nodes.
 * @template | {@linkcode Contract} `Ct` - Contract of the machine.
 */
export type GetPromisesSrcFromFlat<
  Flat extends FlatMapN,
  Ct extends Contract = Contract,
> = {
  [key in _GetPromiseSrcKeyFromFlat<Flat>]: PromiseFunction<
    Ct,
    PromiseReturn<key, ContractActorsMapOf<Ct>>
  >;
};

/**
 * Get all promises from a machine config.
 *
 * @template | {@linkcode AsyncConfig} `C` - Machine configuration type.
 */
export type GetPromisesSrcFromConfig<C extends AsyncConfig> =
  GetPromisesSrcKeyFromFlat<FlatMapN<C>>;

/**
 * Get all promises from a machine.
 *
 * @template `T` - Machine type exposing a `config` member.
 */
export type GetPromisesSrcFromMachine<T extends KeyU<'config'>> =
  GetPromisesSrcFromConfig<Extract<ConfigFrom<T>, AsyncConfig>>;

/**
 * Extracts child machine source keys mapping to their events record.
 *
 * @template `Flat` - Flat map of nodes.
 *
 * @template | {@linkcode _GetChildKeysFromFlat} `G` - Child actor keys extracted from `Flat`.
 */
export type GetChildrenSrcKeysFromFlat<
  Flat extends FlatMapN,
  G extends _GetChildKeysFromFlat<Flat> = _GetChildKeysFromFlat<Flat>,
> = {
  [key in G['src']]: Record<Extract<G, { src: key }>['on'], any>;
};

/**
 * Detailed child machine source keys extraction mapping contexts and events.
 *
 * @template `Flat` - Flat map of nodes.
 *
 * @template | {@linkcode _GetChildKeysFromFlat} `G` - Child actor keys extracted from `Flat`.
 */
export type GetChildrenSrcKeysFromFlat2<
  Flat extends FlatMapN,
  G extends _GetChildKeysFromFlat<Flat> = _GetChildKeysFromFlat<Flat>,
> = {
  [key in G['src']]: Extract<G, { src: key }> extends infer E extends G
    ? {
        on: Record<E['on'], any>;
        context: keyof E['contexts'];
        parentPcontext: E['contexts'][keyof E['contexts']];
      }
    : never;
};

/**
 * Record type mapping child keys to async child machine functions.
 *
 * @template `Flat` - Flat map of nodes.
 * @template `E` - Event object type.
 * @template `A` - Actors config map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 *
 * @template | {@linkcode _GetChildKeysFromFlat} `G` - Child actor keys extracted from `Flat`.
 */
export type GetChildrenSrcFromFlat<
  Flat extends FlatMapN,
  Ct extends Contract = Contract,
  G extends _GetChildKeysFromFlat<Flat> = _GetChildKeysFromFlat<Flat>,
> = {
  [key in G['src']]: ChildFunction2<
    Ct,
    {
      eventsMap: ChildEvents<key & string, ContractActorsMapOf<Ct>>;
      context: Recomposer<keyof Extract<G, { src: key }>['contexts']>;
    }
  >;
};

/**
 * Get all child machines from a machine config.
 *
 * @template | {@linkcode AsyncConfig} `C` - Machine configuration type.
 *
 * @see -- type {@linkcode FlatMapN}, -- type {@linkcode GetChildrenSrcKeysFromFlat}
 */
export type GetChildrenSrcFromConfig<C extends AsyncConfig> =
  GetChildrenSrcKeysFromFlat<FlatMapN<C>>;

/**
 * Get all child machines from a machine.
 *
 * @template `T` - Machine type exposing a `config` member.
 *
 * @see -- type {@linkcode ConfigFrom}, -- type {@linkcode GetChildrenSrcFromConfig}
 */
export type GetChildrenSrcFromMachine<T extends KeyU<'config'>> =
  GetChildrenSrcFromConfig<Extract<ConfigFrom<T>, AsyncConfig>>;

/**
 * Structure containing all children and emitters from a flat map.
 *
 * @template `Flat` - Flat map of nodes.
 * @template `E` - Event object type.
 * @template `A` - Actors config map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 */
export type GetActorsFromFlat<
  Flat extends FlatMapN,
  Ct extends Contract = Contract,
> = {
  children: Partial<GetChildrenSrcFromFlat<Flat, Ct>>;
  emitters: Partial<GetEmittersSrcFromFlat<Flat, Ct>>;
  promises: Partial<GetPromisesSrcFromFlat<Flat, Ct>>;
};

/**
 * Structure containing all actors from a machine configuration `C`.
 *
 * @template `C` - Machine configuration type {@linkcode AsyncConfig}.
 * @template `E` - Event object type.
 * @template `A` - Actors config map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 */
export type GetActorsFromConfig<
  C extends AsyncConfig,
  Ct extends Contract = Contract,
> = GetActorsFromFlat<FlatMapN<C>, Ct>;

/**
 * Structure containing all actors from a machine type `M`.
 *
 * @template `M` - Machine object type.
 * @template `E` - Event object type.
 * @template `A` - Actors config map type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 */
export type GetActorsFromMachine<
  M extends KeyU<'config'>,
  Ct extends Contract = Contract,
> = GetActorsFromConfig<Extract<ConfigFrom<M>, AsyncConfig>, Ct>;

/**
 * Actor source keys structure extracted from a flat map.
 *
 * @template `Flat` - Flat map of nodes.
 */
export type GetActorsSrcKeysFromFlat<Flat extends FlatMapN> = {
  children: GetChildrenSrcKeysFromFlat<Flat>;
  emitters: GetEmittersSrcKeyFromFlat<Flat>;
  promises: GetPromisesSrcKeyFromFlat<Flat>;
};

/**
 * Recomposes property key path `P` into an object type.
 *
 * @template `P` - Property path string keys.
 */
export type Recomposer<P extends Keys> =
  Equals<P, '.'> extends true
    ? any
    : Equals<P, ''> extends true
      ? any
      : Recompose<Record<Exclude<P, '' | '.'>, unknown>>;

/**
 * Detailed actor source keys structure extracted from a flat map.
 *
 * @template `Flat` - Flat map of nodes.
 *
 * @template | {@linkcode _GetChildKeysFromFlat} `G` - Child actor keys extracted from `Flat`.
 */
export type GetActorsSrcKeysFromFlat2<
  Flat extends FlatMapN,
  G extends _GetChildKeysFromFlat<Flat> = _GetChildKeysFromFlat<Flat>,
> = {
  children: {
    [key in G['src']]: Record<Extract<G, { src: key }>['on'], any>;
  };
  emitters: GetEmittersSrcKeyFromFlat<Flat>;
  promises: GetPromisesSrcKeyFromFlat<Flat>;
  pContext: Recomposer<G['contexts'][keyof G['contexts']]>;
};

/**
 * Actor keys extracted from machine configuration `C`.
 *
 * @template `C` - Machine configuration type {@linkcode AsyncConfig}.
 */
export type GetActorKeysFromConfig<C extends AsyncConfig> = GetActorsSrcKeysFromFlat<
  FlatMapN<C>
>;

/**
 * Detailed actor keys extracted from machine configuration `C`.
 *
 * @template `C` - Machine configuration type {@linkcode AsyncConfig}.
 */
export type GetActorKeysFromConfig2<C extends AsyncConfig> =
  GetActorsSrcKeysFromFlat2<FlatMapN<C>>;

/**
 * Actor keys extracted from machine type `T`.
 *
 * @template `T` - Machine type.
 */
export type GetActorKeysFromMachine<T extends KeyU<'config'>> =
  GetActorKeysFromConfig<Extract<ConfigFrom<T>, AsyncConfig>>;

/**
 * Structure representing an async child machine definition.
 *
 * @template `E` - Event object type.
 * @template `Pc` - Private context type.
 * @template `Tc` - Context type.
 * @template `T` - State tag string type.
 * @template `R` - Result type.
 */
export type AsyncChild<
  Ct extends Contract = Contract,
  R extends { eventsMap: any } = { eventsMap: any },
> = {
  src: ChildFunction2<Ct, R>;
  id: string;
  on: Identify<RecordS<AsyncTransition<Ct>>>[];
  contexts: string[];
};

/**
 * Extracts context keys from child machine object `T`.
 *
 * @template `T` - Child object shape with `contexts`.
 */
export type ExtractContextsKeyFromChild<
  T extends { contexts: Record<string, string> },
> = keyof T['contexts'];

/**
 * Extracts event keys from child machine object `T`.
 *
 * @template `T` - Child object shape with `on`.
 */
export type ExtractEventsKeyFromChild<T extends { on: Record<string, any> }> =
  keyof T['on'];
