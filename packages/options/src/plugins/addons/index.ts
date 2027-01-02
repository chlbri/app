/**
 * Built-in addons injected into the options callbacks.
 *
 * @module
 */

import type {
  Action2,
  Contract,
  ContractEventArgOf,
  FnMap,
  FnR,
} from '@bemedev/app-contract';

import type { AnyMachine } from '../anyMachine';
import type {
  ActionHelper,
  Assign,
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
import type { Fn } from './types';

export type * from './inferers';
export type * from './types';

export type {
  GuardUnion as AsyncGuardUnion,
  DefinedValue,
  Fn,
  FnMapFilterArray,
  FnMapFilterObject,
  GuardUnion as SyncGuardUnion,
  ValueDefined,
  ValueIs,
};

/**
 * Contract followed by every addon helper.
 *
 * It is the closed map of helpers injected into options callbacks. Plugins are
 * not declared here: they extend the surface through their own utility maps,
 * which flow through the generic parameters of `createOptions`.
 *
 * @template | {@linkcode Contract} `Ct` - Contract type.
 */
export type Addons<
  Ct extends Contract = Contract,
  EventHelper extends Fn<[ContractEventArgOf<Ct>], Action2<Ct>> = Fn<
    [ContractEventArgOf<Ct>],
    Action2<Ct>
  >,
  TimeHelper extends Fn<[string], Action2<Ct>> = Fn<[string], Action2<Ct>>,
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
  guardBatch: Fn<GuardUnion<Ct>[], FnR<Ct, boolean>>;

  /** Assigns context keys. */
  assign: Assign<Ct>;

  /** Batches multiple actions. */
  batch: Fn<(Action2<Ct> | undefined)[], Action2<Ct>>;

  /** Repeats an action a fixed number of times. */
  _for: (
    count: number | FnMap<Ct, number>,
    fn: Action2<Ct> | undefined,
  ) => Action2<Ct>;

  /** Repeats an action while a predicate holds. */
  _while: (
    predicate: FnMap<Ct, boolean>,
    fn: Action2<Ct> | undefined,
  ) => Action2<Ct>;

  /** Repeats an action at least once while a predicate holds. */
  _doWhile: (
    predicate: FnMap<Ct, boolean>,
    fn: Action2<Ct> | undefined,
  ) => Action2<Ct>;

  /** Filters an array or object context property. */
  filter: CommonFilterAction_F<Ct, Action2<Ct>>;

  /** Erases context properties. */
  erase: CommonEraseAction_F<Ct, Action2<Ct>>;

  /** Creates an action running a side effect. */
  action: ActionHelper<Ct>;

  /** Sends an event to a child actor. */
  sendTo: <M extends AnyMachine>(
    _?: M,
  ) => ActionHelper<Ct, { to: string; event: EventArg<EventsMapFrom<M>> }>;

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

/**
 * @deprecated There is a single runtime now: alias of {@linkcode Addons}.
 */
export type SyncAddons<Ct extends Contract = Contract> = Addons<Ct>;

/**
 * @deprecated There is a single runtime now: alias of {@linkcode Addons}.
 */
export type AsyncAddons<Ct extends Contract = Contract> = Addons<Ct>;

/** Contract-agnostic helper surface used by the options builder. */
export type AddonsSurface = Addons<Contract>;
