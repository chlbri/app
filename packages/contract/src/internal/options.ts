/**
 * Vendored machine options types.
 *
 * Every machine-dependent type is contract-first: events, contexts, tags and
 * the sync flag are read from the contract carried as the first type parameter.
 */

import type { StateValue } from '@bemedev/app-utils-bemedev';

import type { RegisterOptions } from '../registry.types';
import type {
  ContractContextOf,
  ContractEventsOf,
  ContractLike,
  ContractPContextOf,
  ContractSyncOf,
  ContractTagsOf,
} from './contractLike';
import type { EventArgObject, EventStrings } from './events';
import type { AnyRecord, RecordS } from './primitives';

/**
 * Merger descriptor accepted by an action result.
 *
 * @template `T` - Source object type.
 * @template `K` - Key union of the merge target.
 */
export type Merger<T = any, K extends string = string> = {
  /** Optional source object containing values to merge. */
  source?: T;
  /** Dot-separated key path indicating which property to merge. */
  key?: K;
};

/**
 * Event forwarded to another interpreter.
 *
 * @template `T` - Forwarded event type.
 */
export type SendToEvent<T = any> = { to: string; event: T };

/**
 * Extra parameters accepted by extended actions.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type ExtendedActionsParams<Ct extends ContractLike = ContractLike> = Partial<{
  resend: EventArgObject<ContractEventsOf<Ct>>;
  forceSend: EventArgObject<ContractEventsOf<Ct>>;
  pauseActivity: string;
  resumeActivity: string;
  stopActivity: string;
  sentEvent: SendToEvent<EventArgObject<ContractEventsOf<Ct>>>;
}>;

export type _ActionResult<Ct extends ContractLike = ContractLike> = {
  mergers?: Merger<ContractContextOf<Ct>, string>[];
} & ExtendedActionsParams<Ct>;

/**
 * Value or promise of that value.
 *
 * @template `T` - Resolved value type.
 */
export type MaybePromise<T> = T | Promise<T>;

export type IsSync<
  Ct extends ContractLike,
  S extends ContractSyncOf<Ct> = ContractSyncOf<Ct>,
> = undefined extends S ? false : true extends S ? true : false;

export type MaybePromise2<Ct extends ContractLike, T> =
  IsSync<Ct> extends true ? T : MaybePromise<T>;

/**
 * Result of executing an action.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type ActionResult<Ct extends ContractLike = ContractLike> = MaybePromise2<
  Ct,
  _ActionResult<Ct>
>;

/** Machine lifecycle status strings. */
export type WorkingStatus =
  | 'idle'
  | 'starting'
  | 'started'
  | 'paused'
  | 'working'
  | 'sending'
  | 'stopped'
  | 'busy';

/**
 * Contract-agnostic counterpart of {@linkcode CommonState}.
 *
 * Every field is loosely typed so a subscriber can consume a state without
 * carrying a {@linkcode ContractLike}.
 */
export type SimpleCommonState = {
  /** Current public context. */
  context: any;
  /** Machine lifecycle status of type {@linkcode WorkingStatus}. */
  status: WorkingStatus;
  /** Current state value. */
  value: StateValue;
  /** Active tags. */
  tags: string[];
};

/**
 * Fields shared by every active state object.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type CommonState<Ct extends ContractLike = ContractLike> = {
  context: ContractContextOf<Ct>;
  status: WorkingStatus;
  value: StateValue;
  tags: ContractTagsOf<Ct>[];
};

/**
 * Contract-agnostic active state object.
 *
 * @see -- type {@linkcode SimpleCommonState}
 */
export type SimpleState = { event: any } & SimpleCommonState;

/**
 * Active state object.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type State<Ct extends ContractLike = ContractLike> = {
  event: ContractEventsOf<Ct>;
} & CommonState<Ct>;

/**
 * Internal payload state object with a specialized payload type.
 *
 * It lets a function map narrow the payload of each event without exposing a
 * separate event parameter on the public `StateP` type.
 */
type _StateP<Ct extends ContractLike, P> = { payload: P } & CommonState<Ct>;

/**
 * Active state object with a raw payload.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type StateP<Ct extends ContractLike = ContractLike> = _StateP<
  Ct,
  ContractEventsOf<Ct>['payload']
>;

/**
 * Payload state object narrowed to a specific event.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `Ev` - Event object type.
 */
export type StatePOf<Ct extends ContractLike, Ev> = _StateP<
  Ct,
  Ev extends { payload: infer P } ? P : any
>;

/**
 * Active state object including the private context.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type StateExtended<Ct extends ContractLike = ContractLike> = {
  pContext: ContractPContextOf<Ct>;
} & State<Ct>;

/** Internal payload state object including the private context. */
type _StatePextended<Ct extends ContractLike, P> = {
  pContext: ContractPContextOf<Ct>;
} & _StateP<Ct, P>;

/**
 * Payload state object including the private context.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type StatePextended<Ct extends ContractLike = ContractLike> = _StatePextended<
  Ct,
  ContractEventsOf<Ct>['payload']
>;

/**
 * Payload state object including the private context, narrowed to a specific
 * event.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `Ev` - Event object type.
 */
export type StatePextendedOf<Ct extends ContractLike, Ev> = _StatePextended<
  Ct,
  Ev extends { payload: infer P } ? P : any
>;

/** Extracts the string event type from an event object or string. */
export type EventToType<T extends string | { type: string }> = T extends {
  type: infer U extends string;
}
  ? U
  : T extends string
    ? T
    : never;

/**
 * Common function signature receiving an extended state.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `R` - Returned value type.
 */
export type FnR<Ct extends ContractLike = ContractLike, R = any> = (
  state: StateExtended<Ct>,
) => R;

/** Event map of a contract, used to build per-event handlers cheaply. */
type ContractEventsMapOf<Ct extends ContractLike> = Ct['types']['eventMap'];

/**
 * Internal function map keyed by event types.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `R` - Returned value type.
 * @template `Ex` - Event types to exclude.
 */
type _FnMap<Ct extends ContractLike, R, Ex extends string> = {
  [K in Exclude<keyof ContractEventsMapOf<Ct> & string, EventStrings | Ex>]?: (
    state: _StatePextended<Ct, ContractEventsMapOf<Ct>[K]>,
  ) => R;
} & {
  [K in `${string}::on::${string}` | `${string}::next` | `${string}::error`]?: (
    state: _StatePextended<Ct, any>,
  ) => R;
} & Partial<Record<EventStrings | 'else', FnR<Ct, R>>>;

/**
 * Maps event types to handler functions, with a fallback handler.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `R` - Returned value type.
 * @template `Ex` - Event types to exclude.
 */
export type FnMap<
  Ct extends ContractLike = ContractLike,
  R = any,
  Ex extends string = never,
> = FnR<Ct, R> | _FnMap<Ct, R, Ex>;

/**
 * Action function.
 *
 * The synchronous or asynchronous shape is resolved from the contract `sync`
 * flag through {@linkcode ActionResult}.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type Action2<Ct extends ContractLike = ContractLike> = FnR<
  Ct,
  ActionResult<Ct>
>;

/**
 * @deprecated Use {@linkcode Action2}: the sync/async distinction is resolved
 * from the contract.
 */
export type SyncAction2<Ct extends ContractLike = ContractLike> = Action2<Ct>;

/**
 * @deprecated Use {@linkcode Action2}: the sync/async distinction is resolved
 * from the contract.
 */
export type AsyncAction2<Ct extends ContractLike = ContractLike> = Action2<Ct>;

/**
 * Predicate value or function.
 *
 * The synchronous or asynchronous shape is resolved from the contract `sync`
 * flag through {@linkcode MaybePromise2}.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type PredicateS<Ct extends ContractLike = ContractLike> =
  | boolean
  | FnMap<Ct, MaybePromise2<Ct, boolean>>;

/**
 * Predicate runner.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type PredicateS3<Ct extends ContractLike = ContractLike> = FnR<
  Ct,
  MaybePromise2<Ct, boolean>
>;

/**
 * Predicate value or runner.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type PredicateS2<Ct extends ContractLike = ContractLike> =
  | boolean
  | PredicateS3<Ct>;

/** @deprecated Use {@linkcode PredicateS}. */
export type SyncPredicateS<Ct extends ContractLike = ContractLike> = PredicateS<Ct>;

/** @deprecated Use {@linkcode PredicateS}. */
export type AsyncPredicateS<Ct extends ContractLike = ContractLike> = PredicateS<Ct>;

/** @deprecated Use {@linkcode PredicateS3}. */
export type SyncPredicateS3<Ct extends ContractLike = ContractLike> =
  PredicateS3<Ct>;

/** @deprecated Use {@linkcode PredicateS3}. */
export type AsyncPredicateS3<Ct extends ContractLike = ContractLike> =
  PredicateS3<Ct>;

/** @deprecated Use {@linkcode PredicateS2}. */
export type SyncPredicateS2<Ct extends ContractLike = ContractLike> =
  PredicateS2<Ct>;

/** @deprecated Use {@linkcode PredicateS2}. */
export type AsyncPredicateS2<Ct extends ContractLike = ContractLike> =
  PredicateS2<Ct>;

/**
 * Delay runner.
 *
 * Synchronous and asynchronous machines share the same delay signature: a
 * callback receiving the extended state and returning a `number`, so a single
 * type covers both flavors.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type DelayFunction3<Ct extends ContractLike = ContractLike> = FnR<Ct, number>;

/**
 * Delay value or runner.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type DelayFunction2<Ct extends ContractLike = ContractLike> =
  | number
  | DelayFunction3<Ct>;

/**
 * Observer wired into a pausable source.
 *
 * @template `R` - Emitted value type.
 */
export type EmitterObserver<R = any> = {
  next: (value: R) => void;
  error: (err: any) => void;
  complete: () => void;
};

/**
 * Minimal pausable stream interface.
 *
 * @template `R` - Emitted value type.
 */
export type Pausable<R = any> = {
  subscribe: (observer: EmitterObserver<R>) => void;
  start: () => void;
  stop: () => void;
  pause: () => void;
  resume: () => void;
};

/**
 * Emitter factory function.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `R` - Emitted value type.
 */
export type EmitterFunction<Ct extends ContractLike = ContractLike, R = any> = (
  state: StateExtended<Ct>,
) => Pausable<R>;

/** @deprecated Use {@linkcode EmitterFunction}. */
export type SyncEmitterFunction<
  Ct extends ContractLike = ContractLike,
  R = any,
> = EmitterFunction<Ct, R>;

/** @deprecated Use {@linkcode EmitterFunction}. */
export type AsyncEmitterFunction<
  Ct extends ContractLike = ContractLike,
  R = any,
> = EmitterFunction<Ct, R>;

/**
 * Map of emitter names to emitter factories.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type EmittersMap<Ct extends ContractLike = ContractLike> = RecordS<
  EmitterFunction<Ct>
>;

/** @deprecated Use {@linkcode EmittersMap}. */
export type SyncEmittersMap<Ct extends ContractLike = ContractLike> =
  EmittersMap<Ct>;

/** @deprecated Use {@linkcode EmittersMap}. */
export type AsyncEmittersMap<Ct extends ContractLike = ContractLike> =
  EmittersMap<Ct>;

/**
 * Child machine factory.
 *
 * The synchronous or asynchronous shape is resolved from the contract `sync`
 * flag through {@linkcode MaybePromise2}.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `R` - Child machine type.
 */
export type ChildFunction2<
  Ct extends ContractLike = ContractLike,
  R extends { eventsMap: any } = { eventsMap: any },
> = FnR<Ct, MaybePromise2<Ct, R>>;

/** @deprecated Use {@linkcode ChildFunction2}. */
export type SyncChildFunction2<
  Ct extends ContractLike = ContractLike,
  R extends { eventsMap: any } = { eventsMap: any },
> = ChildFunction2<Ct, R>;

/** @deprecated Use {@linkcode ChildFunction2}. */
export type AsyncChildFunction2<
  Ct extends ContractLike = ContractLike,
  R extends { eventsMap: any } = { eventsMap: any },
> = ChildFunction2<Ct, R>;

/**
 * Record accepting both the registered keys `S` and any arbitrary string key.
 *
 * Machine options use it so registered option identifiers stay typed while
 * extra keys remain allowed.
 *
 * @template `S` - Registered key union.
 * @template `R` - Value type of each entry.
 */
export type ExtendedRecord<S extends string, R = any> = Partial<Record<string, R>> &
  Partial<Record<S, R>>;

/**
 * Machine options registered with a type {@linkcode RegisterOptions} entry.
 *
 * A single shape covers synchronous and asynchronous machines: the contract
 * `sync` flag selects action, predicate, child and emitter return types.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template | {@linkcode RegisterOptions} `O` - Registered option identifiers.
 */
export type MachineOptions2<
  Ct extends ContractLike = ContractLike,
  O extends RegisterOptions = RegisterOptions,
> = Partial<{
  actions: ExtendedRecord<O['actions'], Action2<Ct>>;
  guards: ExtendedRecord<O['guards'], PredicateS<Ct>>;
  delays: ExtendedRecord<O['delays'], DelayFunction2<Ct>>;
  actors: Partial<{
    children: ExtendedRecord<O['children'], ChildFunction2<Ct, any>>;
    emitters: ExtendedRecord<O['emitters'], EmitterFunction<Ct, any>>;
  }>;
  plugins: Record<string, any>;
}>;

/** @deprecated Use {@linkcode MachineOptions2}. */
export type SyncMachineOptions2<
  Ct extends ContractLike = ContractLike,
  O extends RegisterOptions = RegisterOptions,
> = MachineOptions2<Ct, O>;

/** @deprecated Use {@linkcode MachineOptions2}. */
export type AsyncMachineOptions2<
  Ct extends ContractLike = ContractLike,
  O extends RegisterOptions = RegisterOptions,
> = MachineOptions2<Ct, O>;

/**
 * Simple machine options.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type SimpleMachineOptions<Ct extends ContractLike = ContractLike> = Partial<{
  actions: Partial<RecordS<Action2<Ct>>>;
  guards: Partial<RecordS<PredicateS2<Ct>>>;
  delays: Partial<RecordS<DelayFunction2<Ct>>>;
  actors: Partial<{
    children: RecordS<ChildFunction2<Ct>>;
    emitters: EmittersMap<Ct>;
  }>;
  plugins: Record<string, any>;
}>;

/** @deprecated Use {@linkcode SimpleMachineOptions}. */
export type SyncSimpleMachineOptions<Ct extends ContractLike = ContractLike> =
  SimpleMachineOptions<Ct>;

/** @deprecated Use {@linkcode SimpleMachineOptions}. */
export type AsyncSimpleMachineOptions<Ct extends ContractLike = ContractLike> =
  SimpleMachineOptions<Ct>;

/**
 * Machine options surface supported by a contract.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template | {@linkcode RegisterOptions} `O` - Registered option identifiers.
 */
export type MachineOptions<
  Ct extends ContractLike = ContractLike,
  O extends RegisterOptions = RegisterOptions,
> = MachineOptions2<Ct, O>;

/** Base shape satisfied by every machine options surface. */
export type AnyMachineOptions = {
  actions?: AnyRecord;
  guards?: AnyRecord;
  delays?: AnyRecord;
  actors?: { children?: AnyRecord; emitters?: AnyRecord };
  plugins?: AnyRecord;
};

/**
 * Machine options surface matching the contract `sync` flag.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template | {@linkcode RegisterOptions} `O` - Registered option identifiers.
 */
export type ContractMachineOptions<
  Ct extends ContractLike = ContractLike,
  O extends RegisterOptions = RegisterOptions,
> = MachineOptions2<Ct, O>;

/**
 * Simple machine options surface matching the contract `sync` flag.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type ContractSimpleMachineOptions<Ct extends ContractLike = ContractLike> =
  SimpleMachineOptions<Ct>;
