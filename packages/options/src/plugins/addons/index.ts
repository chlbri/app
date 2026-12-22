/**
 * Built-in addons injected into the options callbacks.
 *
 * @module
 */

import type {
  Action2,
  Contract,
  ContractEventArgOf,
  ContractLike,
  FnMap,
  FnR,
  MaybePromise2,
} from '@bemedev/app-contract';

import type { AnyMachine } from '../anyMachine';
import type { ResolveUtilities } from '../types';
import type {
  ActionHelper,
  Assign,
  AsyncOptions,
  CommonEraseAction_F,
  CommonFilterAction_F,
  FnMapFilterArray,
  FnMapFilterObject,
} from './actions';
import type {
  DefinedValue,
  GuardUnion,
  ValueDefined,
  ValueIs,
} from './guards.types';
import type { EventArg, EventsMapFrom } from './inferers';
import type { Fn, UtilityPair } from './types';

export type * from './inferers';
export type * from './types';

export type {
  GuardUnion as AsyncGuardUnion,
  AsyncOptions,
  DefinedValue,
  Fn,
  FnMapFilterArray,
  FnMapFilterObject,
  GuardUnion as SyncGuardUnion,
  UtilityPair,
  ValueDefined,
  ValueIs,
};

/**
 * Pair holding the synchronous and asynchronous variants of a helper type.
 *
 * @template `T` - Helper type for both variants.
 */
type Same<T> = { sync: T; async: T };

/**
 * Function returning a maybe-promise result for a contract.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract type.
 * @template `R` - Result type, defaults to `any`.
 */
type FnR2<Ct extends ContractLike, R = any> = FnR<Ct, MaybePromise2<Ct, R>>;

/**
 * Map of functions returning maybe-promise results for a contract.
 *
 * @template | {@linkcode ContractLike} `Ct` - Contract type.
 * @template `R` - Result type, defaults to `any`.
 */
type FnMap2<Ct extends ContractLike, R = any> = FnMap<Ct, MaybePromise2<Ct, R>>;

// type TimeHelper<> = Same<>

/**
 * Contract followed by every addon: a synchronous and an asynchronous
 * variant of the same helper.
 *
 * It is the closed map of helpers injected into options callbacks. Plugins are
 * not declared here: they extend the surface through their own utility maps,
 * which flow through the generic parameters of `createOptions`.
 *
 * @template | {@linkcode Contract} `Ct` - Contract type.
 */
export type Addons<
  Ct extends Contract = Contract,
  EventHelper extends Same<Fn<[ContractEventArgOf<Ct>], Action2<Ct>>> = Same<
    Fn<[ContractEventArgOf<Ct>], Action2<Ct>>
  >,
  TimeHelper extends Same<Fn<[string], Action2<Ct>>> = Same<
    Fn<[string], Action2<Ct>>
  >,
> = {
  /** Guard checking that a context path is defined. */
  isDefined: ValueDefined<Ct>;

  /** Guard checking that a context path is not defined. */
  isNotDefined: ValueDefined<Ct>;

  /** Guard checking that a context path matches one of the values. */
  isValue: ValueIs<Ct>;

  /** Guard checking that a context path matches none of the values. */
  isNotValue: ValueIs<Ct>;

  /** Batches multiple guards into a single one. */
  guardBatch: Same<Fn<GuardUnion<Ct>[], FnR2<Ct, boolean>>>;

  /** Assigns context keys. */
  assign: Same<Assign<Ct>>;

  /** Batches multiple actions. */
  batch: Same<Fn<(Action2<Ct> | undefined)[], Action2<Ct>>>;

  /** Repeats an action a fixed number of times. */
  _for: Same<
    (count: number | FnMap2<Ct, number>, fn: Action2<Ct> | undefined) => Action2<Ct>
  >;

  /** Repeats an action while a predicate holds. */
  _while: Same<
    (predicate: FnMap2<Ct, boolean>, fn: Action2<Ct> | undefined) => Action2<Ct>
  >;

  /** Repeats an action at least once while a predicate holds. */
  _doWhile: Same<
    (predicate: FnMap2<Ct, boolean>, fn: Action2<Ct> | undefined) => Action2<Ct>
  >;

  /** Filters an array or object context property. */
  filter: Same<CommonFilterAction_F<Ct, Action2<Ct>>>;

  /** Erases context properties. */
  erase: Same<CommonEraseAction_F<Ct, Action2<Ct>>>;

  /** Creates an action running a side effect. */
  action: Same<ActionHelper<Ct>>;

  /** Sends an event to a child actor. */
  sendTo: Same<
    <M extends AnyMachine>(
      _?: M,
    ) => ActionHelper<
      Ct,
      MaybePromise2<Ct, { to: string; event: EventArg<EventsMapFrom<M>> }>
    >
  >;

  /** Resends an event. */
  resend: EventHelper;

  /** Forcibly sends an event. */
  forceSend: EventHelper;

  /** Pauses an activity. */
  pauseActivity: TimeHelper;

  /** Resumes an activity. */
  resumeActivity: TimeHelper;

  /** Stops an activity. */
  stopActivity: TimeHelper;

  /** Pauses a timer. */
  pauseTimer: TimeHelper;

  /** Resumes a timer. */
  resumeTimer: TimeHelper;

  /** Stops a timer. */
  stopTimer: TimeHelper;
};

/** Synchronous helper surface resolved from {@linkcode Addons}. */
export type SyncAddons<Ct extends Contract = Contract> = ResolveUtilities<
  Addons<Ct>,
  'sync'
>;

/** Asynchronous helper surface resolved from {@linkcode Addons}. */
export type AsyncAddons<Ct extends Contract = Contract> = ResolveUtilities<
  Addons<Ct>,
  'async'
>;
