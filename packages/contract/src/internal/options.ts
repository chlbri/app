/**
 * Vendored machine options types.
 *
 * Every machine-dependent type is contract-first: events, contexts, tags and
 * registered option names are read from the contract carried as the first type
 * parameter.
 */

import type { StateValue } from '@bemedev/app-utils-bemedev';

import type { RegisterOptions } from '../registry.types';
import type {
  ContractActorsMapOf,
  ContractContextOf,
  ContractEventsMapOf,
  ContractEventsOf,
  ContractLike,
  ContractPContextOf,
  ContractTagsOf,
} from './contractLike';
import type { EventArgObject, EventStrings, PromiseReturn } from './events';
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

/**
 * Payload returned by an action: optional context mergers combined with the
 * extended action parameters.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 *
 * @see -- type {@linkcode ExtendedActionsParams}, -- type {@linkcode Merger}
 */
export type _ActionResult<Ct extends ContractLike = ContractLike> = {
  mergers?: Merger<ContractContextOf<Ct>, string>[];
} & ExtendedActionsParams<Ct>;

/**
 * Value or promise of that value.
 *
 * @template `T` - Resolved value type.
 */
export type MaybePromise<T> = T | Promise<T>;

/**
 * Result of executing an action.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type ActionResult<Ct extends ContractLike = ContractLike> = _ActionResult<Ct>;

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
  [
    K in
      | `${string}::on::${string}`
      | `${string}::next`
      | `${string}::error`
      | `${string}::then`
      | `${string}::catch`
  ]?: (state: _StatePextended<Ct, any>) => R;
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
 * Actions are synchronous and return a result of type
 * {@linkcode _ActionResult}.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type Action2<Ct extends ContractLike = ContractLike> = FnMap<
  Ct,
  _ActionResult<Ct>
>;

/**
 * Predicate value or function.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type PredicateS<Ct extends ContractLike = ContractLike> =
  | boolean
  | FnMap<Ct, boolean>;

/**
 * Predicate runner.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type PredicateS3<Ct extends ContractLike = ContractLike> = FnR<Ct, boolean>;

/**
 * Predicate value or runner.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type PredicateS2<Ct extends ContractLike = ContractLike> =
  | boolean
  | PredicateS3<Ct>;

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

/**
 * Map of emitter names to emitter factories.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type EmittersMap<Ct extends ContractLike = ContractLike> = RecordS<
  EmitterFunction<Ct>
>;

/**
 * Promise factory function.
 *
 * The optional `signal` is aborted when the actor leaves its state or when a
 * sibling promise actor settles first, allowing the source to cancel its own
 * asynchronous work.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `R` - Resolved value type.
 */
export type PromiseFunction<Ct extends ContractLike = ContractLike, R = any> = (
  state: StateExtended<Ct>,
  signal?: AbortSignal,
) => Promise<R>;

/**
 * Map of promise names to promise factories.
 *
 * Each declared promise key `K` is typed with the resolved value type of the
 * matching actor definition in the contract actors map. Unregistered keys keep
 * a loose `Promise<any>` signature so untyped contracts stay usable.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `Keys` - Promise actor key union.
 */
export type PromiseSourcesMap<
  Ct extends ContractLike = ContractLike,
  Keys extends string = string,
> = Partial<{
  [K in Keys]: PromiseFunction<Ct, PromiseReturn<K, ContractActorsMapOf<Ct>>>;
}> &
  Partial<Record<string, PromiseFunction<Ct, any>>>;

/**
 * Map of promise names to promise factories.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type PromisesMap<Ct extends ContractLike = ContractLike> = PromiseSourcesMap<
  Ct,
  Extract<keyof NonNullable<ContractActorsMapOf<Ct>['promises']>, string>
>;

/**
 * Child machine factory.
 *
 * Child factories are synchronous and return the child machine instance.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template `R` - Child machine type.
 */
export type ChildFunction2<
  Ct extends ContractLike = ContractLike,
  R extends { eventsMap: any } = { eventsMap: any },
> = FnR<Ct, R>;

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
 * A single shape covers every machine. Promise sources are correlated with
 * the promise definition of the contract actors map.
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
    promises: PromiseSourcesMap<Ct, O['promises']>;
  }>;
  plugins: Record<string, any>;
}>;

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
    promises: PromisesMap<Ct>;
  }>;
  plugins: Record<string, any>;
}>;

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
  actors?: { children?: AnyRecord; emitters?: AnyRecord; promises?: AnyRecord };
  plugins?: AnyRecord;
};

/**
 * Machine options surface of a contract.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 * @template | {@linkcode RegisterOptions} `O` - Registered option identifiers.
 */
export type ContractMachineOptions<
  Ct extends ContractLike = ContractLike,
  O extends RegisterOptions = RegisterOptions,
> = MachineOptions2<Ct, O>;

/**
 * Simple machine options surface of a contract.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract of the machine.
 */
export type ContractSimpleMachineOptions<Ct extends ContractLike = ContractLike> =
  SimpleMachineOptions<Ct>;
