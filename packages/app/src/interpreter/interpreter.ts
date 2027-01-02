import type {
  ActivityConfig,
  AlwaysConfig,
  AnyMachineOptions,
  ChildFunction2,
  Contract,
  ContractContextOf,
  ContractEventsOf,
  ContractPContextOf,
  ContractTagsOf,
  DelayedTransitions,
  EmitterFunction,
  EmptyO,
  EventArgObject,
  EventObject,
  FinallyConfig,
  PromiseFunction,
  State,
  StateExtended,
  TransitionConfig,
  WorkingStatus,
  _ActionResult,
} from '@bemedev/app-contract';
import type { AllowedNames, Fn, StateValue } from '@bemedev/app-contract/bemedev';
import {
  _any,
  isDefined,
  isPrimitive,
  switchV,
  toArray,
} from '@bemedev/app-contract/bemedev';
import { byKey2, merge2 } from '@bemedev/app-options/internal';
import type { AnyMachine } from '@bemedev/app-options/plugins';
import {
  AFTER_EVENT,
  ALWAYS_EVENT,
  INIT_EVENT,
  IS_TEST,
  transformEventArg,
} from '@bemedev/app-options/plugins/internal';
import { asyncfy, withTimeout } from '@bemedev/better-promise';
import { recompose } from '@bemedev/decompose';
import {
  createInterval,
  createTimeout,
  type Interval3,
  type Timeout3,
} from '@bemedev/interval3';
import type { TimerFn } from '@bemedev/interval3/types';
import { createScheduler } from '@bemedev/scheduler/sync';
import equal from 'fast-deep-equal';

import { toAction } from '#actions';
import type { ChildConfig, EmitterConfig, PromiseConfig } from '#actor';
import {
  DEFAULT_DELIMITER,
  DEFAULT_MAX_SELF_TRANSITIONS,
  DEFAULT_MAX_TIME_PROMISE,
  DEFAULT_MIN_ACTIVITY_TIME,
} from '#constants';
import { toDelay } from '#delays';
import { toEmitterSrc } from '#emitters';
import {
  eventToType,
  possibleEvents,
  type EventStrings,
  type ExtractSender,
} from '#events';
import { toPredicate, type GuardConfig } from '#guards';
import { getTags, toChildSrc } from '#machine/functions';
import { toPromiseSrc } from '#promises';
import { flatMap, initialConfig, nextSV, nodeToValue, resolveNode } from '#states';
import { decomposeSV, deepEqual, isStringEmpty, replaceAll } from '#utils';

import { getEntries, getExits, type Machine } from '../machine';
import type {
  InterpreterProvideMachineOptions_F,
  PerformAction_F,
  PerformPredicate_F,
  PerformTransition_F,
  PerformTransitions_F,
  _Send_F,
} from './options.types';
import { createSubscriber, type Subscriber } from './subscriber';
import type {
  AddSubscriber_F,
  AnyInterpreter,
  CollectedPausable,
  CommonCollectedService,
  Contexts,
  DiffNext,
  DirectMerge_F,
  ExecuteActivities_F,
  ExecuteActivity_F,
  ExtendedActionsParams,
  InterpretArgs,
  Mode,
  PerformDelay_F,
  Selector_F,
  SimpleScheduler,
} from './types';

/**
 * Interpreter of a state machine.
 *
 * Implements state management, event dispatching, subscriber notifications,
 * child actor spawning, activity scheduling, and lifecycle management.
 *
 * The class is parameterized by a single contract: configuration, contexts,
 * events, actors, tags, paths and options are all derived from it.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 */
export class Interpreter<
  const Ct extends Contract = Contract,
  const L extends AnyMachineOptions = EmptyO,
>
  implements AnyInterpreter, Disposable, AsyncDisposable
{
  /**
   * The current working status of this interpreter service of type {@linkcode WorkingStatus}.
   */
  private __status: WorkingStatus = 'idle';

  /**
   * Whether the interpreter has already performed its first start.
   */
  private __hasStarted = false;

  /**
   * Public accessor for the current working status of type {@linkcode WorkingStatus}.
   *
   * @returns The current status of type {@linkcode WorkingStatus}.
   */
  get status() {
    return this.__status;
  }

  /**
   * The active node configuration state of this interpreter service.
   */
  protected __config: any;

  /**
   * Public accessor for the active node configuration state.
   *
   * @returns The current node configuration object.
   */
  get config() {
    return this.__config;
  }

  /**
   * Flattened map representation of the state machine nodes.
   */
  private __flat!: Record<string, any>;

  /**
   * The current state value of this interpreter service of type {@linkcode StateValue}.
   */
  __value!: StateValue;

  /**
   * Public accessor for the current state value of type {@linkcode StateValue}.
   *
   * @returns The current state value of type {@linkcode StateValue}.
   */
  get value() {
    return this.__value;
  }

  /**
   * The execution mode of this interpreter service of type {@linkcode Mode}.
   */
  protected __mode!: Mode;

  /**
   * The initial node resolved from the machine configuration.
   */
  private readonly __initialNode: any;

  /**
   * Public accessor for the initial resolved node.
   *
   * @returns The initial node instance.
   */
  get initialNode() {
    return this.__initialNode;
  }

  /**
   * The current resolved state node instance.
   */
  private __node!: any;

  /**
   * Public accessor for the current resolved state node instance.
   *
   * @returns The current state node instance.
   */
  get node() {
    return this.__node;
  }

  /**
   * Internal step iterator count tracking transition operations performed by this interpreter.
   */
  private __iterator = 0;

  /**
   * The active event object currently processed by this interpreter service.
   */
  private __event: ContractEventsOf<Ct> = transformEventArg(INIT_EVENT);

  /**
   * The initial node configuration of the state machine.
   */
  protected readonly __initialConfig: any;

  /**
   * Public accessor for the initial node configuration of the state machine.
   *
   * @returns The initial node configuration object.
   */
  get initialConfig() {
    return this.__initialConfig;
  }

  /**
   * Public accessor for the initial state value of the inner class {@linkcode CommonMachine}.
   *
   * @returns The initial state value of type {@linkcode StateValue}.
   */
  get initialValue() {
    return this.__machine.initialValue;
  }

  /**
   * Current private and public context values of this interpreter.
   */
  protected __contexts: Required<Contexts<Ct>> = {} as any;

  /**
   * Context values captured at initialization, used to restore state on reset.
   */
  protected __initialContexts: Required<Contexts<Ct>> = {} as any;

  /**
   * Public accessor for the current public context of type `ContractContextOf<Ct>`.
   *
   * @returns The active context object of type `ContractContextOf<Ct>`.
   */
  get context() {
    return this.__contexts.context;
  }

  /**
   * The active public state object of type {@linkcode State}.
   */
  protected __state!: State<Ct>;

  /**
   * Flag indicating whether an event has been dispatched during execution.
   */
  protected __sent = false;

  /**
   * Public accessor for all collected child interpreter services.
   *
   * @returns An array of collected child services of type {@linkcode CommonCollectedService}.
   */
  get children() {
    return this.__collectedChildren;
  }

  /**
   * Retrieves a spawned child interpreter service by its identifier.
   *
   * @param id - The unique identifier of the target child service.
   *
   * @returns The child service object of type {@linkcode CommonCollectedService}, or `undefined` if not found.
   *
   * @see {@linkcode children}
   */
  getChildAt = (id: string) => this.children.find(f => f.id === id);

  /**
   * Alias for method {@linkcode Interpreter.getChildAt}.
   */
  at = this.getChildAt;

  /**
   * Checks whether a state path string is active within the current state value.
   *
   * @param value - The state path string to test.
   *
   * @returns `true` if the state path is active; otherwise, `false`.
   */
  protected __isInsideValue = (value: string) => {
    const out = this.__isInsideValue2(this.__value, value);
    return out;
  };

  /**
   * Evaluates if a given state path is active within a specific state value of type {@linkcode StateValue}.
   *
   * @param sv - The state value structure of type {@linkcode StateValue}.
   * @param value - The state path string to evaluate.
   *
   * @returns `true` if the value is active within the state value; otherwise, `false`.
   */
  protected __isInsideValue2 = (sv: StateValue, value: string) => {
    if (value === '' || value === DEFAULT_DELIMITER) {
      return true;
    }

    const values = decomposeSV(sv);
    const entry = value.substring(1);
    const state = replaceAll({ entry, match: DEFAULT_DELIMITER, replacement: '.' });

    return values.includes(state);
  };

  /**
   * Scheduler instance of type {@linkcode SimpleScheduler} managing state value update timing.
   */
  protected __schedulerValue!: SimpleScheduler;

  /**
   * Scheduler instance of type {@linkcode SimpleScheduler} managing context mutation batching.
   */
  protected __schedulerContexts!: SimpleScheduler;

  /**
   * Scheduler instance of type {@linkcode SimpleScheduler} managing event handling queues.
   */
  protected __schedulerEvent!: SimpleScheduler;

  /**
   * Scheduler instance of type {@linkcode SimpleScheduler} managing working status transitions.
   */
  protected __schedulerStatus!: SimpleScheduler;

  /**
   * Optional unique identifier for this interpreter instance.
   */
  id?: string;

  /**
   * Optional parent state node path that spawned this interpreter.
   */
  from?: string;

  /**
   * Accessor for the execution mode of this interpreter of type {@linkcode Mode}.
   *
   * @returns The current mode of type {@linkcode Mode}.
   */
  get mode() {
    return this.__mode;
  }

  /**
   * Accessor for private context, intended solely for test inspection.
   *
   * @deprecated Use for testing only. Returns `undefined` in production.
   *
   * @returns The active private context object of type `ContractPContextOf<Ct>`, or `undefined` in production.
   *
   * @see {@linkcode context}
   */
  get _pContext() {
    /* v8 ignore else -- @preserve */
    if (IS_TEST()) {
      return this.__contexts.pContext;
    }

    /* v8 ignore start -- @preserve */
    console.error('pContext is not available in production');
    return;
    /* v8 ignore stop -- @preserve */
  }

  /**
   * Indicates whether the interpreter has started and is currently operational.
   *
   * @returns `true` if the working status is neither `'idle'` nor `'stopped'` nor `'starting'`; otherwise, `false`.
   */
  get isReady() {
    return (
      this.__status !== 'idle' &&
      this.__status !== 'stopped' &&
      this.__status !== 'starting'
    );
  }

  /**
   * Selects a value from the public context using a key path string.
   *
   * When the context is a primitive value, the selector is `undefined`.
   *
   * @returns A selector function reading the public context by key path.
   *
   * @see -- type {@linkcode Selector_F} · {@linkcode byKey2}
   */
  get select(): Selector_F<ContractContextOf<Ct>> {
    const check = isPrimitive(this.__contexts.context);
    if (check) return undefined as any;
    const out = (path: string) => byKey2.low(this.__state.context, path);
    return out as any;
  }

  /**
   * Selects a value from the private context using a key path string.
   *
   * @deprecated Use for testing only. Returns `undefined` in production.
   *
   * @returns A selector function reading the private context by key path.
   *
   * @see -- type {@linkcode Selector_F} · {@linkcode byKey2}
   */
  get _pSelect(): Selector_F<ContractPContextOf<Ct>> {
    /* v8 ignore else -- @preserve */
    if (IS_TEST()) {
      const pContext = this.__contexts.pContext;
      const check = this.isReady && isPrimitive(pContext);
      if (check) return undefined as any;

      /* v8 ignore else -- @preserve */
      if (pContext) {
        const out: any = (path: string) => byKey2.low(pContext, path);
        return out as any;
      }
    }

    /* v8 ignore start -- @preserve */
    console.error('pContext is not available in production');
    return undefined as any;
    /* v8 ignore stop -- @preserve */
  }

  /**
   * Accessor for the current event object of type `ContractEventsOf<Ct>`.
   *
   * @deprecated Intended primarily for type inference and debugging.
   *
   * @returns The active event object.
   */
  get event() {
    return this.__event;
  }

  /**
   * Accessor for the events map of type {@linkcode EventsMap} from the inner class {@linkcode CommonMachine}.
   *
   * @returns The events map object of type {@linkcode EventsMap}.
   */
  get eventsMap() {
    return this.__machine.eventsMap;
  }

  /**
   * Accessor for the array of event names supported by the inner class {@linkcode CommonMachine}.
   *
   * @returns An array of event type strings.
   */
  get eventsList() {
    return this.__machine.eventsList;
  }

  /**
   * Accessor for the active state tags of type `ContractTagsOf<Ct>[]`.
   *
   * @returns An array of active state tag strings.
   */
  get tags() {
    return getTags<ContractTagsOf<Ct>>(this.__config);
  }

  /**
   * Registers a subscription that stops cached timeouts and intervals once the
   * state that created them stops being active.
   *
   * @param args - Cached entries pairing an identifier with a stop callback.
   *
   * @returns The same cached entries, after the invalidation subscription is
   * registered.
   */
  private __uncache = (args: { id: string; stop: () => any }[]) => {
    const subscriber = this.__subscribe(
      () => {
        args.forEach(({ id, stop }) => {
          const from = this.__getFrom(id);
          const check = this.__cannotPerform(from);
          if (check) stop();
        });
      },
      { equals: (prev, next) => deepEqual(prev.value, next.value) },
    );
    this.__uncacheSubscriptions.push(subscriber);
    return args;
  };

  /**
   * Internal subscriptions registered by {@linkcode __uncache}.
   */
  private __uncacheSubscriptions: Subscriber<Ct>[] = [];

  /**
   * Internal initialization helper configuring state machine reference and structures.
   *
   * @param machine - The state machine instance of interface {@linkcode AnyMachine}.
   * @param mode - The execution mode of type {@linkcode Mode}.
   */
  /**
   * Aborts every running promise actor without awaiting its settlement.
   */
  private __abortPromises = () => {
    this.__collectedPromises.forEach(entry => entry.abort?.());
  };

  /**
   * Clears every collected actor, timer and subscription, then recreates the
   * internal schedulers.
   */
  private __resetCollections = () => {
    this.__abortPromises();
    this.__collectedPromises = [];
    this.__stopPausables();
    this.__stopChildren();
    this.__cachedIntervals.forEach(this.__dispose);
    this.__cachedIntervals = [];
    this.__disposeAllTimeouts();
    this.__uncacheSubscriptions.forEach(subscriber => {
      (subscriber as any).unsubscribe?.();
      this.__innerSubscribers.delete(subscriber as any);
    });
    this.__uncacheSubscriptions = [];
    this.__collectedEmitterConfigs = [];
    this.__collectedChildrenConfig = [];
    this.__collectedPromiseConfigs = [];
    this.__selfTransitionsCounter = 0;
    this.__iterator = 0;
    this.__initSchedulers();
  };

  private __init = (machine: AnyMachine<Ct>, mode: Mode = 'strict') => {
    this.__machine = machine.renew;
    this.__config = this.__machine.initialConfig;
    this.__mode = mode;

    this.__resetCollections();

    this.__value = nodeToValue(this.__config);
    this.__node = this.__resolveNode(this.__config);
    this.__flat = flatMap.low(_any(this.__config), true);

    this.__state = {
      status: this.__status,
      context: this.__contexts.context,
      event: { type: INIT_EVENT, payload: {} } as any,
      value: this.__value,
      tags: toArray.typed(this.tags),
    };

    this.__collectEmitterConfigs();
    this.__collectChildrenConfig();
    this.__collectPromiseConfigs();
    this.__throwing();
    this.__uncache(this.__cachedTimeouts);
    this.__uncache(this.__cachedIntervals);
  };

  /**
   * Resets the interpreter to its initial state, restoring the initial
   * contexts by value and restarting the actors of the initial state.
   */
  softReset = () => {
    this.__contexts = structuredClone(this.__initialContexts);
    this.__init(this.__machine, this.__mode);
    this._next();
  };

  /**
   * Resets the interpreter to its initial state and pauses all running activities and timers.
   */
  reset = () => {
    this.softReset();
    this.pause();
  };

  /**
   * Schedules a change to the current active event.
   *
   * @param event - The new event object of type `ContractEventsOf<Ct>`.
   *
   * @returns The scheduled task result.
   */
  protected __changeEvent = (event: ContractEventsOf<Ct>) => {
    const cb = () => {
      this.__performStates({ event });
      this.__event = event;
    };

    return this.__schedulerEvent.schedule(cb, this.__sent);
  };

  /**
   * Schedules a change to the current active internal event.
   *
   * @param __internal - The internal event string identifier of type {@linkcode EventStrings}.
   *
   * @returns The scheduled task result.
   */
  protected __changeEventInternal = (__internal: EventStrings) => {
    const __event = this.__event;
    const event: ContractEventsOf<Ct> = { ...__event, __internal };

    return this.__changeEvent(event);
  };

  /**
   * Accessor collecting activity configurations across active state nodes.
   *
   * @returns An array of tuples containing state paths and activity configurations of type {@linkcode ActivityConfig}.
   */
  private get __collectedActivities() {
    const entriesFlat = Object.entries(this.__flat);

    const entries: [from: string, activities: ActivityConfig][] = [];

    entriesFlat.forEach(([from, { activities }]) => {
      if (activities) {
        entries.push([from, activities]);
      }
    });

    return entries;
  }

  /**
   * Accessor filtering and gathering active intervals matching current state activities.
   *
   * @returns An array of active interval instances of type {@linkcode Interval2}, or `undefined`.
   */
  private get __currentActivities() {
    const collected = this.__collectedActivities.filter(([from]) =>
      this.__isInsideValue(from),
    );
    const check = collected.length < 1;
    if (check) return;

    const ids: string[] = [];
    for (const args of collected) {
      ids.push(...this.__executeActivities(...args));
    }

    return this.__cachedIntervals.filter(({ id }) => ids.includes(id));
  }

  /**
   * Triggers the start of all active state activities.
   */
  private __performActivities = () => {
    return this.__currentActivities?.forEach(this.__start);
  };

  /**
   * Pauses all currently active interval activities.
   */
  private __pauseAllActivities = () => {
    this.__cachedIntervals.forEach(this.__pause);
  };

  /**
   * Extracts the origin state path from a cached timeout identifier.
   *
   * Timeout identifiers are formatted as `state::delay`.
   *
   * @param id - The timeout identifier string.
   *
   * @returns The origin state path string.
   */
  private __getFrom = (id: string) => {
    const index = id.lastIndexOf('::');
    return id.substring(0, index);
  };

  /**
   * Pauses all cached `after` timeouts.
   */
  private __pauseAllTimeouts = () => {
    this.__cachedTimeouts.forEach(this.__pause);
  };

  /**
   * Resumes the cached `after` timeouts whose origin state is still active.
   */
  private __resumeAllTimeouts = () => {
    this.__pauseInvalidTimeouts();
    this.__cachedTimeouts
      .filter(({ state }) => state === 'paused')
      .forEach(this.__start);
  };

  /**
   * Pauses the cached `after` timeouts whose origin state is no longer active
   * and drops them from the cache.
   */
  private __pauseInvalidTimeouts = () => {
    this.__cachedTimeouts = this.__cachedTimeouts.filter(timeout => {
      const from = this.__getFrom(timeout.id);
      const check = this.__isInsideValue(from);
      if (!check) timeout.pause();
      return check;
    });
  };

  /**
   * Disposes all cached `after` timeouts.
   */
  private __disposeAllTimeouts = () => {
    this.__cachedTimeouts.forEach(timeout => {
      timeout.pause();
      timeout.dispose();
    });

    this.__cachedTimeouts = [];
  };

  /**
   * Counter tracking consecutive self-transitions to prevent infinite loop recursion.
   */
  protected __selfTransitionsCounter = 0;

  /**
   * Collection of pausable actor metadata objects of type {@linkcode CollectedPausable}.
   */
  protected __collectedPausables: CollectedPausable[] = [];

  /**
   * Starts execution for all collected pausable emitters.
   */
  private __startPausables = () => {
    this.__collectedPausables.forEach(({ pausable }) => pausable.start());
  };

  /**
   * Resumes execution for collected pausable emitters matching the filter predicate.
   *
   * @param filter - Predicate function filtering pausable items.
   */
  private __resumePausables = (
    filter: (value: CollectedPausable) => boolean = () => true,
  ) => {
    this.__collectedPausables
      .filter(filter)
      .forEach(({ pausable }) => pausable.resume());
  };

  /**
   * Stops execution and removes collected pausable emitters matching the filter predicate.
   *
   * @param filter - Predicate function filtering pausable items.
   */
  private __stopPausables = (
    filter: Parameters<Array<CollectedPausable>['filter']>[0] = () => true,
  ) => {
    const toStop = this.__collectedPausables.filter(filter);
    const stoppedIds = new Set(toStop.map(({ id }) => id));

    toStop.forEach(({ pausable }) => pausable.stop());

    this.__collectedPausables = this.__collectedPausables.filter(
      f => !stoppedIds.has(f.id),
    );
  };

  /**
   * Pauses execution for collected pausable emitters matching the filter predicate.
   *
   * @param filter - Predicate function filtering pausable items.
   */
  private __pausePausables = (
    filter: (value: CollectedPausable) => boolean = () => true,
  ) => {
    this.__collectedPausables
      .filter(filter)
      .forEach(({ pausable }) => pausable.pause());
  };

  /**
   * Collected emitter configurations grouped by state node origin path.
   */
  protected __collectedEmitterConfigs: [
    from: string,
    ...emitters: (EmitterConfig & { id: string })[],
  ][] = [];

  /**
   * Collects emitter configurations defined across machine state nodes.
   *
   * @returns The array of collected emitter configuration entries.
   */
  private __collectEmitterConfigs = () => {
    const entriesFlat = Object.entries<any>(this.__machine.flat);
    const entries: [
      from: string,
      ...emitters: (EmitterConfig & { id: string })[],
    ][] = [];

    entriesFlat.forEach(([from, node]) => {
      const actors = Object.entries(node.actors ?? {});
      const emitters = toArray<any>(actors)
        .map(([id, actor]) => ({ ...actor, id }))
        .filter(actor => 'next' in actor);
      if (node.actors) {
        entries.push([from, ...emitters]);
      }
    });

    this.__collectedEmitterConfigs.push(...entries);
    return entries;
  };

  /**
   * Collected child machine configurations grouped by state node origin path.
   */
  protected __collectedChildrenConfig: [
    from: string,
    ...children: (ChildConfig & { id: string })[],
  ][] = [];

  /**
   * Collects child machine configurations defined across state nodes.
   *
   * @returns The array of collected child configuration entries.
   */
  private __collectChildrenConfig = () => {
    const entriesFlat = Object.entries<any>(this.__machine.flat);
    const entries: [from: string, ...children: (ChildConfig & { id: string })[]][] =
      [];

    entriesFlat.forEach(([from, node]) => {
      const actors = Object.entries(node.actors ?? {});
      const chidlren = toArray<any>(actors)
        .map(([id, actor]) => ({ ...actor, id }))
        .filter(actor => 'on' in actor || 'contexts' in actor);
      if (node.actors) {
        entries.push([from, ...chidlren]);
      }
    });

    this.__collectedChildrenConfig.push(...entries);
    return entries;
  };

  /**
   * Collected promise actor configurations grouped by state node origin path.
   */
  protected __collectedPromiseConfigs: [
    from: string,
    ...promises: (PromiseConfig & { id: string })[],
  ][] = [];

  /**
   * Collects promise actor configurations defined across state nodes.
   *
   * Promise actors are classified by complement: actors that are neither
   * emitters (`next` in) nor children (`on`/`contexts` in).
   *
   * @returns The array of collected promise configuration entries.
   */
  private __collectPromiseConfigs = () => {
    const entriesFlat = Object.entries<any>(this.__machine.flat);
    const entries: [
      from: string,
      ...promises: (PromiseConfig & { id: string })[],
    ][] = [];

    entriesFlat.forEach(([from, node]) => {
      const actors = Object.entries(node.actors ?? {});
      const promises = toArray<any>(actors)
        .map(([id, actor]) => ({ ...actor, id }))
        .filter(
          actor => !('next' in actor) && !('on' in actor) && !('contexts' in actor),
        );
      if (node.actors) {
        entries.push([from, ...promises]);
      }
    });

    this.__collectedPromiseConfigs.push(...entries);
    return entries;
  };

  /**
   * Array of active child service instances of type {@linkcode CommonCollectedService}.
   */
  protected __collectedChildren: CommonCollectedService[] = [];

  /**
   * Triggers entry actions defined on the initial state configuration.
   *
   * @returns The result of performing initial entry actions.
   */
  protected __startInitialEntries = () => {
    const actions = getEntries(this.__initialConfig);
    if (actions.length < 1) return;
    return this.__performActions(...actions);
  };

  /**
   * Creates a method invoking mapper function for objects of type `T`.
   *
   * @template `T` - Target object type.
   *
   * @param key - The method name key of type {@linkcode AllowedNames}.
   *
   * @returns A function invoking the named method on the target object.
   *
   * @deprecated Internal helper function.
   */
  private __mapperFn = <T>(key: AllowedNames<T, Fn>) => {
    return (value: T) => (value as any)[key]();
  };

  /** Helper invoking method `pause` on a target object. */
  private __pause = this.__mapperFn('pause');

  /** Helper invoking method `open` on a target object. */
  private __open = this.__mapperFn('open');

  /** Helper invoking method `start` on a target object. */
  private __start = this.__mapperFn('start');

  /** Helper invoking method `close` on a target object. */
  private __close = this.__mapperFn('close');

  /** Helper invoking method `resume` on a target object. */
  private __resume = this.__mapperFn('resume');

  /** Helper invoking method `unsubscribe` on a target object. */
  private __unsubscribe = this.__mapperFn('unsubscribe');

  /** Helper invoking method `stop` on a target object. */
  private __stop = this.__mapperFn('stop');

  /** Helper invoking method `dispose` on a target object. */
  private __dispose = this.__mapperFn('dispose');

  /**
   * Set of public subscribers attached to this interpreter of type {@linkcode Subscriber}.
   */
  protected __subscribers = new Set<Subscriber<Ct>>();

  /**
   * Set of internal subscribers attached to this interpreter of type {@linkcode Subscriber}.
   */
  private __innerSubscribers = new Set<Subscriber<Ct>>();

  /**
   * Flushes and notifies all registered subscribers with the current state.
   */
  protected __flush = () => {
    const all = [...this.__innerSubscribers, ...this.__subscribers];
    all.forEach(({ fn }) => fn(Object.freeze(this.__cloneState)));
  };

  /**
   * Starts execution of all spawned child services.
   */
  private __startChildren = () => {
    this.__collectedChildren.forEach(({ service }) => {
      const restart = (service as any).__startService;
      if (restart) restart.call(service, true);
      else service.start();
    });
  };

  /**
   * Pauses execution of spawned child services matching the filter predicate.
   *
   * @param filter - Predicate filtering child service entries.
   */
  private __pauseChildren = (
    filter: Parameters<Array<CommonCollectedService>['filter']>[0] = () => true,
  ) => {
    this.__collectedChildren
      .filter(filter)
      .forEach(({ service }) => service.pause());
  };

  /**
   * Stops and disposes spawned child services matching the filter predicate.
   *
   * @param filter - Predicate filtering child service entries.
   */
  private __stopChildren = (
    filter: Parameters<Array<CommonCollectedService>['filter']>[0] = () => true,
  ) => {
    const toStop = this.__collectedChildren.filter(filter);
    const stoppedIds = new Set<string>();

    toStop.forEach(({ service, id }) => {
      service.stop();

      if (stoppedIds.has(id)) return;
      stoppedIds.add(id);

      this.__collectedChildren
        .filter(f => f.id === id)
        .forEach(({ service }) => service.dispose());
    });

    this.__collectedChildren = this.__collectedChildren.filter(
      f => !stoppedIds.has(f.id),
    );
  };

  /**
   * Resumes execution of spawned child services matching the filter predicate.
   *
   * @param filter - Predicate filtering child service entries.
   */
  private __resumeChildren = (
    filter: Parameters<Array<CommonCollectedService>['filter']>[0] = () => true,
  ) => {
    this.__collectedChildren
      .filter(filter)
      .forEach(({ service }) => service.resume());
  };

  /**
   * Formats an iterable of log messages into a single newline-separated string.
   *
   * @param messages - An iterable of log message strings.
   *
   * @returns Formatted newline-delimited message string.
   */
  private __displayConsole = (messages: Iterable<string>) => {
    return Array.from(messages).join('\n');
  };

  /**
   * Handles collected warnings and errors according to the current execution mode of type {@linkcode Mode}.
   *
   * @throws type {@linkcode Error} Throws an error in `'strict'` mode if errors are present.
   */
  protected __throwing = () => {
    if (this.__mode === 'strict') {
      const check1 = this.__warningsCollector.size > 0;
      if (check1) {
        const warnings = this.__displayConsole(this.__warningsCollector);
        console.warn(warnings);
      }

      const check2 = this.__errorsCollector.size > 0;
      if (check2) {
        const errors = this.__displayConsole(this.__errorsCollector);
        throw new Error(errors);
      }
    } else {
      const check3 = this.__errorsCollector.size > 0;
      if (check3) {
        const errors = this.__displayConsole(this.__errorsCollector);
        console.error(errors);
      }

      const check4 = this.__warningsCollector.size > 0;
      if (check4) {
        const warnings = this.__displayConsole(this.__warningsCollector);
        console.warn(warnings);
      }
    }
  };

  /**
   * Internal start routine shared by {@linkcode start} and the parent-driven
   * child restart.
   *
   * @param force - Whether to restart an already active service.
   */
  private __startService = (force = false) => {
    const active =
      this.__status === 'starting' ||
      this.__status === 'started' ||
      this.__status === 'working' ||
      this.__status === 'sending' ||
      this.__status === 'busy' ||
      this.__status === 'stopped';
    if (active && !force) return;

    if (!this.__hasStarted) {
      this.__hasStarted = true;
      this.__subscribers.forEach(({ emitInitial }) =>
        emitInitial(Object.freeze(this.__cloneState)),
      );
    }

    this.__setStatus('starting');
    this.__collectChildren();
    this.__collectPausables();
    this.__throwing();
    this.__setStatus('started');
    this.__startPausables();
    this.__flush();
    this.__startInitialEntries();
    this._next();
    this.__startChildren();
  };

  /**
   * Starts the interpreter service, initializing children, pausable services,
   * and entry actions.
   *
   * Calling `start` while the service is already running is ignored, and
   * `stop` is terminal: a stopped interpreter cannot be started again.
   */
  start = () => {
    this.__startService();
  };

  /**
   * Merges partial state updates into the current state and triggers subscriber notifications.
   *
   * @param parts - Partial state fields to merge into the current state.
   */
  protected __performStates = (parts?: Partial<State<Ct>>) => {
    this.__state = { ...this.__state, ...parts };
    this.__flush();
  };

  /**
   * Schedules an update to the interpreter working status of type {@linkcode WorkingStatus}.
   *
   * @param status - Target working status of type {@linkcode WorkingStatus}.
   *
   * @returns Scheduled status update result.
   */
  protected __setStatus = (status: WorkingStatus) => {
    const cb = () => {
      this.__performStates({ status });
      return (this.__status = status);
    };

    return this.__schedulerStatus.schedule(cb, this.__sent);
  };

  /**
   * Accessor collecting all scheduler instances of type {@linkcode SimpleScheduler}.
   *
   * @returns Array of scheduler instances.
   */
  private get __schedulers() {
    return [
      this.__schedulerValue,
      this.__schedulerContexts,
      this.__schedulerEvent,
      this.__schedulerStatus,
    ];
  }

  /**
   * Stops all internal scheduler instances.
   */
  private __stopSchedulers = () => {
    this.__schedulers.forEach(this.__stop);
  };

  /**
   * Pauses the interpreter, activities, timers, child services, and subscribers.
   */
  pause = () => {
    this.__setStatus('busy');
    this.__pauseAllActivities();
    this.__pauseAllTimeouts();
    this.__pauseChildren();
    this.__pausePausables();
    this.__setStatus('paused');
    this.__subscribers.forEach(this.__close);
  };

  /**
   * Resumes the interpreter from a paused state, restarting activities and subscribers.
   */
  resume = () => {
    if (this.__status === 'paused') {
      this.__performActivities();
      this.__resumeAllTimeouts();
      this.__setStatus('busy');
      this.__subscribers.forEach(this.__open);
      this.__resumeChildren();
      this.__resumePausables();
      this.__setStatus('working');
    }
  };

  /**
   * Stops the interpreter service and cleans up all active timers, child services, and subscribers.
   */
  stop = () => {
    this.__setStatus('busy');
    this.__pauseAllActivities();
    this.__pauseAllTimeouts();
    this.__cachedIntervals.forEach(this.__dispose);
    this.__cachedIntervals = [];
    this.__disposeAllTimeouts();
    this.__abortPromises();
    this.__collectedPromises = [];
    this.__stopPausables();
    this.__stopChildren();
    this.__setStatus('stopped');
    this.__subscribers.forEach(this.__close);
    this.__subscribers.forEach(this.__unsubscribe);
    this.__stopSchedulers();
  };

  /**
   * Provides custom initial context to the inner machine.
   *
   * @deprecated Internal method.
   *
   * @param context - The context object of type `ContractContextOf<Ct>`.
   *
   * @returns The updated inner machine instance.
   */
  _provideContext = (context: ContractContextOf<Ct>) => {
    this.__initialContexts.context = this.__contexts.context = context;
    this.__performStates({ context });
    this.__machine.addContext(context);
    return this.__machine;
  };

  /**
   * Configures additional machine options on the current interpreter instance.
   *
   * @param helper - Option provider callback function of type {@linkcode Fn}.
   *
   * @returns Updated machine options structure.
   */
  protected _addOptions(helper: Fn) {
    this.__machine = this.__machine.provideOptions(helper as any) as any;
    return this.__machine.options;
  }

  /**
   * Subscribes a listener to state changes of this interpreter.
   *
   * The subscription is seeded with the current state, so it observes changes
   * that happen after registration. Existing subscribers receive the initial
   * state once when the interpreter starts for the first time.
   *
   * @param _subscriber - Subscriber callback function.
   * @param options - Subscription configuration options.
   *
   * @returns A subscriber object tracking every state change.
   *
   * @see -- type {@linkcode AddSubscriber_F}
   */
  subscribe: AddSubscriber_F<Ct> = (_subscriber, options) => {
    const events = this.__machine.eventsList;
    const id = options?.id;
    const find = id
      ? Array.from(this.__subscribers).find(f => f.id === id)
      : undefined;
    if (find) return find;

    const subscriber = createSubscriber<Ct>(_subscriber, options, ...events);
    subscriber.seed(this.__state);
    this.__subscribers.add(subscriber as any);
    return subscriber as any;
  };

  /**
   * Subscribes an internal listener to state changes.
   *
   * @param _subscriber - Subscriber callback function.
   * @param options - Subscription configuration options.
   *
   * @returns A subscriber object of type {@linkcode Subscriber}.
   */
  protected __subscribe: AddSubscriber_F<Ct> = (_subscriber, options) => {
    const events = this.__machine.eventsList;

    const subscriber = createSubscriber<Ct>(_subscriber, options, ...events);
    subscriber.seed(this.__state);
    this.__innerSubscribers.add(subscriber as any);
    return subscriber as any;
  };

  /**
   * Public accessor for a deep-cloned immutable snapshot of the current state.
   *
   * @returns Immutable snapshot object of type {@linkcode State}.
   */
  get state() {
    return Object.freeze(structuredClone(this.__state));
  }

  /** Collector set containing internal error strings. */
  private __errorsCollector = new Set<string>();

  /** Collector set containing internal warning strings. */
  private __warningsCollector = new Set<string>();

  /**
   * Accessor for collected error strings, intended for testing.
   *
   * @deprecated Use for testing only. Returns `undefined` in production.
   *
   * @returns Collector set of error strings, or `undefined` in production.
   */
  get _errorsCollector() {
    /* v8 ignore else -- @preserve */
    if (IS_TEST()) {
      return this.__errorsCollector;
    }

    /* v8 ignore start -- @preserve */
    console.error('errorsCollector is not available in production');
    return;
    /* v8 ignore stop -- @preserve */
  }

  /**
   * Accessor for collected warning strings, intended for testing.
   *
   * @deprecated Use for testing only. Returns `undefined` in production.
   *
   * @returns Collector set of warning strings, or `undefined` in production.
   */
  get _warningsCollector() {
    /* v8 ignore else -- @preserve */
    if (IS_TEST()) {
      return this.__warningsCollector;
    }
    /* v8 ignore start -- @preserve */
    console.error('warningsCollector is not available in production');
    return;
    /* v8 ignore stop -- @preserve */
  }

  /**
   * Records internal error messages into the error collector.
   *
   * @param errors - Error message strings to record.
   */
  protected _addError = (...errors: string[]) => {
    errors.forEach(error => this.__errorsCollector.add(error));
  };

  /**
   * Records internal warning messages into the warning collector.
   *
   * @param warnings - Warning message strings to record.
   */
  protected _addWarning = (...warnings: string[]) => {
    warnings.forEach(warning => this.__warningsCollector.add(warning));
  };

  /**
   * Reports a message either as an error in `'strict'` mode or as a warning in
   * `'normal'` mode.
   *
   * @param messages - Message strings to record.
   */
  protected _reportErrorOrWarning = (...messages: string[]) => {
    const check = this.__mode === 'strict';
    if (check) this._addError(...messages);
    else this._addWarning(...messages);
  };

  /**
   * Applies the transitions of an actor event: schedules the event, runs the
   * transitions and applies a returned target string by updating the
   * configuration and continuing the step loop.
   *
   * @param _from - Origin state path of the actor.
   * @param event - Actor event object of type {@linkcode EventObject}.
   * @param transitions - Transition configuration or list of configurations.
   *
   * @returns The transition target, `undefined` when matched without target,
   * or `false` when no transition matched.
   */
  protected __performActorTransitions = (
    _from: string,
    event: EventObject,
    transitions?: TransitionConfig | readonly TransitionConfig[],
  ) => {
    const list = toArray<TransitionConfig>(transitions as any);
    this.__changeEvent(_any(event) as ContractEventsOf<Ct>);
    const target = this.__performTransitions(...(list as any));

    if (typeof target === 'string') {
      this.__performConfig(target);
      this._next();
    }

    this.__flush();
    return target;
  };

  /**
   * Extracts valid transition definitions matching a given event.
   *
   * @param event - Event object of type `ContractEventsOf<Ct>`.
   *
   * @returns Sorted array of state path and transition tuples.
   */
  protected __extractTransitions = (event: ContractEventsOf<Ct>) => {
    type FlatArray = [from: string, transitions: TransitionConfig[]][];
    const entriesFlat = Object.entries(this.__flat);
    const flat: FlatArray = [];
    const flat2: FlatArray = [];

    const type = event.type;
    entriesFlat.forEach(([from, node]) => {
      const on = node.on;
      const trs = on?.[type];
      if (trs) {
        const transitions = toArray.typed(trs);
        flat.push([from, transitions as any]);
      }
    });

    const ancestorFroms = new Set<string>();
    flat.forEach(([from]) => {
      for (
        let index = from.indexOf(DEFAULT_DELIMITER);
        index !== -1;
        index = from.indexOf(DEFAULT_DELIMITER, index + 1)
      ) {
        ancestorFroms.add(from.substring(0, index));
      }
    });

    flat.forEach(([from, transitions]) => {
      const canTake = !ancestorFroms.has(from);
      if (canTake) flat2.push([from, transitions]);
    });

    flat2.sort((a, b) => {
      const from1 = a[0];
      const from2 = b[0];

      const split1 = from1
        .split(DEFAULT_DELIMITER)
        .filter(val => !isStringEmpty(val)).length;

      const split2 = from2
        .split(DEFAULT_DELIMITER)
        .filter(val => !isStringEmpty(val)).length;

      const splitsAreDifferents = split1 !== split2;
      if (splitsAreDifferents) return split2 - split1;
      return from2.localeCompare(from1);
    });

    return flat2;
  };

  /**
   * Accessor for all event types that can currently trigger state transitions.
   *
   * @returns Array of possible event type strings.
   */
  get possibleEvents() {
    return possibleEvents(this.__flat);
  }

  /**
   * Evaluates whether all specified event types are currently accepted.
   *
   * @param events - Array of event type strings.
   *
   * @returns `true` if all events can be performed; otherwise, `false`.
   */
  canEvents = (...events: ContractEventsOf<Ct>['type'][]) => {
    return events.every(event => this.possibleEvents.includes(event));
  };

  /**
   * Evaluates whether an event argument cannot be processed by the current state.
   *
   * @param _event - Event argument object of type {@linkcode EventArgObject}.
   *
   * @returns `true` if the event cannot be processed; otherwise, `false`.
   */
  private __cannotPerformEvents = (_event: EventArgObject<ContractEventsOf<Ct>>) => {
    const type = eventToType(_event);
    const check = !this.possibleEvents.includes(type);
    return check;
  };

  /**
   * Creates a curried event sender function for a specific event type.
   *
   * @template `T` - Event type string extending `ContractEventsOf<Ct>['type']`.
   *
   * @param type - Target event type string.
   *
   * @returns Function accepting payload data and sending the event.
   */
  sender = <const T extends ContractEventsOf<Ct>['type']>(type: T) => {
    return (...data: ExtractSender<ContractEventsOf<Ct>, T>) => {
      const payload = data.length === 1 ? data[0] : {};
      const event = { type, payload } as unknown as EventArgObject<
        ContractEventsOf<Ct>
      >;
      return this.send(event);
    };
  };

  /**
   * Resolves a state node instance from a node configuration object.
   *
   * @param config - Node configuration object.
   *
   * @returns Resolved state node instance.
   */
  private __resolveNode = (config: any) => {
    const options = this.__machine.options;
    const events = this.__machine.eventsList;

    return resolveNode<Ct>(config, options as any, ...events);
  };

  /**
   * Sets the execution mode of type {@linkcode Mode} to `'strict'`.
   */
  makeStrict = () => (this.__mode = 'strict' as Mode);

  /**
   * Sets the execution mode of type {@linkcode Mode} to `'normal'`.
   */
  makeNormal = () => (this.__mode = 'normal' as Mode);

  /**
   * Updates state value and node configuration after a state transition.
   */
  protected _performConfig = () => {
    const value = nodeToValue(this.__config as any);
    const cb = () => {
      this.__value = value;
      // this.__performStates({ value });
    };
    this.__schedulerValue.schedule(cb, this.__sent);
    this.__node = this.__resolveNode(this.__config);
    const configForFlat = _any(this.__config);
    this.__flat = flatMap.low(configForFlat, true);
  };

  /**
   * Calculates the proposed next state value for a target path without applying mutations.
   *
   * @param target - Target state path string.
   *
   * @returns Proposed state value of type {@linkcode StateValue}.
   */
  private __proposedNextSV = (target: string) => nextSV(this.__value, target);

  /**
   * Calculates the proposed next node configuration for a target path without applying mutations.
   *
   * @param target - Target state path string.
   *
   * @returns Proposed node configuration object.
   */
  protected proposedNextConfig = (target: string) => {
    const nextValue = this.__proposedNextSV(target);
    const out = this.__machine.valueToConfig(nextValue);
    return out;
  };

  /**
   * Pauses an activity by its identifier.
   *
   * @param id - Optional activity identifier.
   */
  protected __performPauseActivityAction = (id?: string) => {
    if (!id) return;
    this.__currentActivities?.filter(f => f.id === id).forEach(this.__pause);
  };

  /**
   * Resumes an activity by its identifier.
   *
   * @param id - Optional activity identifier.
   */
  protected __performResumeActivityAction = (id?: string) => {
    if (!id) return;
    this.__currentActivities?.filter(f => f.id === id).forEach(this.__resume);
  };

  /**
   * Stops an activity by its identifier.
   *
   * @param id - Optional activity identifier.
   */
  protected __performStopActivityAction = (id?: string) => {
    if (!id) return;
    this.__currentActivities?.filter(f => f.id === id).forEach(this.__dispose);
  };

  /**
   * Computes entry and exit action diffs for transitioning to a target state path.
   *
   * @param target - Optional target state path string.
   *
   * @returns Diff result object of type {@linkcode DiffNext}.
   */
  protected __diffNext = (target?: string): DiffNext => {
    if (!target) {
      return { sv: this.__value, diffEntries: [], diffExits: [] };
    }

    const next = initialConfig(this.proposedNextConfig(target));
    const flatNext = flatMap.low(next);

    const entriesCurrent = Object.entries(this.__flat);
    const keysNext = Object.keys(flatNext);

    const keys = entriesCurrent.map(([key]) => key);
    const diffEntries: string[] = [];
    const diffExits: string[] = [];

    // #region Entry actions

    // These actions are from next config states that are not inside the previous
    keysNext.forEach(key => {
      const check2 = !keys.includes(key);

      if (check2) {
        const out2 = (flatNext as any)[key];
        const _entries = getEntries(out2);
        diffEntries.push(..._entries);
      }
    });
    // #endregion

    // #region Exit actions

    // These actions are from previous config states that are not inside the next
    entriesCurrent.forEach(([key, node]) => {
      const check2 = !keysNext.includes(key);

      if (check2) {
        const _exits = getExits(node);
        diffExits.push(..._exits);
      }
    });
    // #endregion
    const sv = this.__proposedNextSV(target);
    return { sv, diffEntries, diffExits };
  };

  /**
   * Prepares interpreter state prior to executing a transition, running self-transitions and managing activity states.
   *
   * @returns Self-transition execution result.
   */
  protected __preNext = () => {
    const fromsByIdCache = new WeakMap<
      readonly { from: string; id: string }[],
      Map<string, Set<string>>
    >();

    const filter: Parameters<Array<{ from: string; id: string }>['filter']>[0] = (
      { from, id },
      _,
      all,
    ) => {
      const isOutside = !this.__isInsideValue(from);

      let fromsById = fromsByIdCache.get(all);
      if (!fromsById) {
        fromsById = new Map<string, Set<string>>();
        all.forEach(val => {
          const froms = fromsById!.get(val.id) ?? new Set<string>();
          froms.add(val.from);
          fromsById!.set(val.id, froms);
        });
        fromsByIdCache.set(all, fromsById);
      }

      const froms = fromsById.get(id);
      const hasSiblingsWithSameId =
        !!froms && !(froms.size === 1 && froms.has(from));

      const check1 = isOutside && hasSiblingsWithSameId;
      if (check1) return false;
      return isOutside;
    };

    this.__collectChildren();
    this.__collectPausables();
    this.__selfTransitionsCounter++;
    this.__pauseInvalidTimeouts();
    this.__pauseAllActivities();
    this.__performActivities();
    this.__stopPausables(filter);
    this.__pausePausables(({ from }) => !this.__isInsideValue(from));
    this.__pauseChildren(({ from }) => !this.__isInsideValue(from));
    this.__stopChildren(filter);
    this.__startChildren();
    this.__resumeChildren(({ from }) => this.__isInsideValue(from));
    this.__startPausables();
    this.__resumePausables(({ from }) => this.__isInsideValue(from));

    return this.__performSelfTransitions();
  };

  /**
   * Handles maximum self-transition overflow limit.
   *
   * @throws type {@linkcode Error} Throws when exceeding maximum self-transitions limit.
   */
  protected __throwMaxCounter() {
    const error = `Too much self transitions, exceeded ${DEFAULT_MAX_SELF_TRANSITIONS} transitions`;

    /* v8 ignore else -- @preserve */
    if (IS_TEST()) {
      this._addError(error);
      this.__throwing();
      this.stop();
    } else throw error;
  }

  /**
   * Applies target configuration updates to the interpreter state.
   *
   * @param target - Optional target state path string or `true`.
   *
   * @returns State update result.
   */
  protected __performConfig = (target?: string | true) => {
    if (target === true) {
      this._performConfig();
      const value = this.__value;
      const tags = this.tags;
      return this.__performStates({ value, tags });
    }

    /* v8 ignore else -- @preserve */
    if (target) {
      this.__config = initialConfig(this.proposedNextConfig(target));
      const tags = this.tags;
      this._performConfig();
      const value = this.__value;
      return this.__performStates({ tags, value });
    }
  };

  /**
   * Increments internal step counter iterator.
   *
   * @returns Updated iterator count.
   */
  protected _iterate = () => this.__iterator++;

  /**
   * Dispatches an event to the interpreter if permitted by active state rules.
   *
   * @param _event - Event argument object of type {@linkcode EventArgObject}.
   *
   * @returns Dispatch operation result.
   */
  send = (_event: EventArgObject<ContractEventsOf<Ct>>) => {
    const check = !this.isReady || this.__cannotPerformEvents(_event);
    if (check) return;
    return this.__send(_event);
  };

  /**
   * Forwards an event to a target child service.
   *
   * @param sentEvent - Optional target routing object.
   *
   * @returns Send to operation result.
   */
  protected __performSendToAction = (sentEvent?: { to: string; event: any }) => {
    if (!sentEvent) return;
    return this.__sendTo(sentEvent.to, sentEvent.event);
  };

  /**
   * Re-dispatches an event back to this interpreter instance.
   *
   * @param resend - Optional event argument object of type {@linkcode EventArgObject}.
   *
   * @returns Event dispatch result.
   */
  protected __performResendAction = (
    resend?: EventArgObject<ContractEventsOf<Ct>>,
  ) => {
    if (!resend) return;
    const cannot = this.__cannotPerformEvents(resend);
    if (cannot) return;

    return this.send(resend);
  };

  /**
   * Accessor generating a deep-cloned state snapshot of type {@linkcode StateExtended}.
   *
   * @returns Cloned extended state snapshot of type {@linkcode StateExtended}.
   */
  protected get __cloneState(): StateExtended<Ct> {
    const contexts = this.__contexts;

    return {
      get pContext(): ContractPContextOf<Ct> {
        return contexts.pContext;
      },

      set pContext(val: ContractPContextOf<Ct>) {
        contexts.pContext = val;
      },

      ...structuredClone(this.__state),
    };
  }

  /**
   * Merges partial context results into private and public contexts.
   *
   * @param result - Partial action result object.
   *
   * @returns Scheduled context merge result.
   */
  protected __mergeContexts: DirectMerge_F<Ct> = result => {
    const cb = () => {
      const mergers = result?.mergers;
      /* v8 ignore else -- @preserve */
      if (mergers && mergers.length > 0) {
        const updated = merge2.multiple(
          structuredClone(this.__contexts.context),
          ...(mergers as any),
        );
        this.__contexts.context = updated as any;
      }

      return this.__performStates({ context: this.__contexts.context });
    };

    return this.__schedulerContexts.schedule(cb, this.__sent);
  };

  /**
   * Evaluates a delay function against the current state.
   *
   * @param delay - The delay function to evaluate.
   *
   * @returns The evaluated delay time in milliseconds.
   *
   * @see -- type {@linkcode PerformDelay_F}
   */
  protected __performDelay: PerformDelay_F<Ct> = delay => {
    this._iterate();
    return delay(this.__cloneState);
  };

  /**
   * Evaluates a delay function while updating internal working status.
   *
   * @param delay - The delay function to evaluate.
   *
   * @returns The evaluated delay time in milliseconds.
   *
   * @see -- type {@linkcode PerformDelay_F}
   */
  protected __executeDelay: PerformDelay_F<Ct> = delay => {
    this.__setStatus('busy');
    const out = this.__performDelay(delay);
    this.__setStatus('started');
    return out;
  };

  /**
   * Registers and executes the periodic activities of a state node.
   *
   * Every activity is identified by `${from}::${delay}`. An interval that is
   * still active is reused, while an idle or paused one is rebuilt, so context
   * changes affecting the delay are taken into account.
   *
   * @param from - The origin state path string.
   * @param _activities - The activities map, keyed by delay name, to execute.
   *
   * @returns The list of started activity identifiers, or an empty array when one
   * of them cannot be started.
   *
   * @see -- type {@linkcode ExecuteActivities_F}
   */
  protected __executeActivities: ExecuteActivities_F = (from, _activities) => {
    const entries = Object.entries(_activities);
    const outs: string[] = [];

    for (const [_delay, _activity] of entries) {
      const id = `${from}::${_delay}`;
      let index = -1;
      const _interval = this.__cachedIntervals.find((f, i) => {
        const check = f.id === id;
        if (check) index = i;
        return check;
      });

      const buildCallback = () => {
        const delayF = this.toDelayFn(_delay);
        const check0 = !isDefined(delayF);
        if (check0) return;

        const interval = () => this.__executeDelay(delayF);
        if (this._pauser(_delay, interval())) return;

        const actions = toArray.typed(_activity);
        const callback = this.__executeActivity(from, actions);

        const promise = this.createInterval({
          callback,
          interval,
          id,
          pauser: ({ interval }) => this._pauser(_delay, interval),
        });

        this.__cachedIntervals.push(promise);
        return id;
      };

      if (_interval) {
        const check = _interval.state === 'idle' || _interval.state === 'paused';

        if (check) {
          this.__cachedIntervals.splice(index, 1);
          const result = buildCallback();
          if (!result) return [];
          outs.push(result);
        } else {
          outs.push(id);
        }

        continue;
      }

      const result = buildCallback();
      if (!result) return [];
      outs.push(result);
    }

    return outs;
  };

  /**
   * Creates an interval instance of type {@linkcode Interval3}.
   *
   * The `interval` member is a function evaluated on every pass, so an activity
   * can adapt its cadence to the current context.
   *
   * @param config - Interval parameters object of type {@linkcode IntervalParams}.
   *
   * @returns New interval instance of type {@linkcode Interval3}.
   */
  protected createInterval = createInterval;

  /**
   * Registers and caches the one-shot timeout of an `after` transition.
   *
   * Every timeout is identified by `${from}::${delay}`. A still armed timeout
   * is reused, while an idle, paused or disposed one is rebuilt and disposed,
   * so context changes affecting the delay are taken into account.
   *
   * @param from - The origin state path string.
   * @param delay - The delay name of the `after` transition.
   * @param timeout - The duration computer of type {@linkcode TimerFn}, in
   * milliseconds.
   * @param callback - The callback executed when the timeout fires.
   *
   * @returns The cached or newly created timeout instance of type
   * {@linkcode Timeout3}.
   */
  protected __executeTimeout = (
    from: string,
    delay: string,
    timeout: TimerFn,
    callback: Fn,
  ) => {
    const id = `${from}::${delay}`;
    const cached = this.__cachedTimeouts.find(v => v.id === id);
    if (cached?.state === 'active') return cached;

    if (cached) {
      cached.dispose();
      this.__cachedTimeouts = this.__cachedTimeouts.filter(v => v !== cached);
    }

    const out = this.createTimeout({
      callback,
      id,
      timeout,
      pauser: ({ timeout }) => {
        const check1 = timeout > DEFAULT_MAX_TIME_PROMISE;
        if (check1) this._addWarning(`Delay ${delay} is too long`);
        return check1;
      },
    });

    this.__cachedTimeouts.push(out);
    return out;
  };

  /**
   * Creates a timeout instance of type {@linkcode Timeout3}.
   *
   * @param config - Timeout parameters object of type {@linkcode TimeoutParams}.
   *
   * @returns New timeout instance of type {@linkcode Timeout3}.
   */
  protected createTimeout = createTimeout;

  /**
   * Cached array of active interval instances of type {@linkcode Interval3}.
   */
  protected __cachedIntervals: Interval3[] = [];

  /**
   * Cached array of active timeout instances of type {@linkcode Timeout3}.
   */
  protected __cachedTimeouts: Timeout3[] = [];

  /**
   * Pauses an activity whose computed delay is out of the allowed range.
   *
   * A delay below type {@linkcode DEFAULT_MIN_ACTIVITY_TIME} or above
   * {@linkcode DEFAULT_MAX_TIME_PROMISE} is rejected, a warning is recorded, and
   * the activity is paused instead of being armed.
   *
   * @param id - The activity identifier, formatted as `state::delay`.
   * @param interval - The computed delay in milliseconds.
   *
   * @returns `true` when the activity must be paused, `false` otherwise.
   *
   * @see {@linkcode _addWarning}
   */
  protected _pauser = (id: string, interval: number) => {
    const check11 = interval < DEFAULT_MIN_ACTIVITY_TIME;
    if (check11) {
      this._addWarning(`Delay (${id}) is too short`);
      return true;
    }

    const check12 = interval > DEFAULT_MAX_TIME_PROMISE;
    if (check12) {
      this._addWarning(`Delay (${id}) is too long`);
      return true;
    }

    return false;
  };

  /**
   * Evaluates whether operations originating from a state path are prohibited.
   *
   * @param from - State path string.
   *
   * @returns `true` if prohibited; otherwise, `false`.
   */
  protected __cannotPerform = (from: string) => {
    const first = this.isReady && this.__status !== 'sending';
    const check = !this.__isInsideValue(from);
    return first && check;
  };

  /**
   * Helper returning a value or recording warnings if undefined.
   *
   * @template `T` - Value type.
   *
   * @param out - Optional value of type `T`.
   * @param messages - Warning messages to record.
   *
   * @returns Provided value of type `T`, or `undefined`.
   */
  private __returnWithWarning = <T = any>(
    out: T | undefined,
    ...messages: string[]
  ) => {
    const check = isDefined(out);
    if (check) return out;

    this._addWarning(...messages);
    return;
  };

  /**
   * Provides initial private context object.
   *
   * @deprecated Internal method.
   *
   * @param pContext - Private context object of type `ContractPContextOf<Ct>`.
   *
   * @returns Updated machine instance.
   */
  _providePrivateContext = (pContext: ContractPContextOf<Ct>) => {
    // this.__initialPpc = this.__pContext = pContext;
    this.__initialContexts.pContext = this.__contexts.pContext = pContext;
    this.__machine.addPrivateContext(pContext);
    return this.__machine;
  };

  /**
   * Alias for method {@linkcode Interpreter._providePrivateContext}.
   *
   * @deprecated Internal method.
   */
  _ppC = this._providePrivateContext;

  /**
   * Resolves an action function from an action describer object.
   *
   * @param action - Action name.
   *
   * @returns Resolved action function, or `undefined`.
   */
  toActionFn = (action: string) => {
    const events = this.__machine.eventsList;
    const actions = this.__machine.actions;

    const out = this.__returnWithWarning(
      toAction<Ct>(action, actions, ...events),
      `Action (${action}) is not defined`,
    );

    return out;
  };

  /**
   * Resolves a predicate guard function from a guard configuration object.
   *
   * @param guard - Guard configuration of type {@linkcode GuardConfig}.
   *
   * @returns Resolved predicate function, or `undefined`.
   */
  toPredicateFn = (guard: GuardConfig): any => {
    const events = this.__machine.eventsList;
    const guards = this.__machine.guards;

    const { predicate, errors } = toPredicate<Ct>(guard, guards, ...events);

    const check = isDefined(predicate);
    if (check) return predicate;

    this._reportErrorOrWarning(...errors);
    return;
  };

  /**
   * Resolves a delay duration provider function from a delay key string.
   *
   * @param delay - Delay identifier string.
   *
   * @returns Resolved delay function, or `undefined`.
   */
  toDelayFn = (delay: string) => {
    const events = this.__machine.eventsList;
    const delays = this.__machine.delays;

    return this.__returnWithWarning(
      toDelay<Ct>(delay, delays, ...events),
      `Delay (${delay}) is not defined`,
    );
  };

  /**
   * Resolves a child machine factory function from a child key string.
   *
   * @param machine - Child machine identifier string.
   *
   * @returns Resolved child factory function, or `undefined`.
   */
  toChildFn = (machine: string) => {
    const events = this.__machine.eventsList;
    const machines = this.__machine.children;

    return this.__returnWithWarning(
      toChildSrc<Ct>(machine, machines as any, ...events),
      `Machine (${machine}) is not defined`,
    );
  };

  /**
   * Resolves an emitter factory function from an emitter key string.
   *
   * @param emitter - Emitter identifier string.
   *
   * @returns Resolved emitter source function, or `undefined`.
   */
  toEmitterSrc = (emitter: string) => {
    const emitters = this.__machine.emitters;

    return this.__returnWithWarning(
      toEmitterSrc<Ct>(emitter, emitters as any),
      `Emitter (${emitter}) is not defined`,
    );
  };

  /**
   * Resolves a promise factory function from a promise key string.
   *
   * @param id - Promise actor identifier string.
   *
   * @returns Resolved promise function, or `undefined`.
   */
  toPromiseSrc = (id: string) => {
    const promises = this.__machine.promises;

    return this.__returnWithWarning(
      toPromiseSrc<Ct>(id, promises as any),
      `Promise (${id}) is not defined`,
    );
  };

  // #region Disposable
  /**
   * Synchronously disposes resources, stopping timers, aborting running
   * promise actors without awaiting their settlement and disposing subscribers.
   */
  dispose = () => {
    this.stop();
    this.__subscribers.forEach(this.__dispose);
    this.__innerSubscribers.forEach(this.__dispose);
  };

  /**
   * Implementation of `Disposable` symbol contract.
   */
  [Symbol.dispose] = this.dispose;

  /**
   * Implementation of `AsyncDisposable` symbol contract.
   *
   * Aborts running promise actors and cancels timers synchronously without
   * awaiting settlement of the underlying sources.
   *
   * @returns A promise resolving upon disposal completion.
   */
  [Symbol.asyncDispose] = () => {
    const out = asyncfy(this[Symbol.dispose]);
    return out();
  };
  // #endregion

  /**
   * The inner class {@linkcode Machine} instance associated with this interpreter.
   */
  protected __machine!: Machine<Ct, L>;

  /**
   * Creates an instance of class {@linkcode Interpreter}.
   *
   * @param machine - The machine instance of interface {@linkcode AnyMachine} to be interpreted.
   * @param mode - The execution mode of the interpreter, defaults to `'strict'`.
   */
  constructor(machine: AnyMachine<Ct>, mode: Mode = 'strict') {
    this.__init(machine, mode);
    this.__initialConfig = this.__machine.initialConfig;
    this.__initialNode = this.__resolveNode(this.__initialConfig);
  }

  /**
   * Provides options for the interpreter in place and returns this instance.
   *
   * @param option - A function that provides options for the machine.
   *
   * @returns This interpreter instance with the provided options applied.
   */
  provideOptions: InterpreterProvideMachineOptions_F<Ct, L> = option => {
    this._addOptions(option as any);
    return this as any;
  };

  /**
   * Alias of {@linkcode provideOptions}.
   */
  provide = this.provideOptions;

  /**
   * The type identifier for the interpreter.
   *
   * Kept as `'async'` for compatibility with existing consumers.
   */
  readonly TYPE = 'async' as const;

  /**
   * Flag indicating whether promise actor sources run without the default
   * timeout limit (`__longRuns: true`).
   */
  get longRuns() {
    return (this.machine as any).longRuns as boolean;
  }

  /**
   * Creates a new class {@linkcode Interpreter} instance with the same initial configuration as this instance.
   *
   * @returns A new instance of class {@linkcode Interpreter}.
   */
  get renew() {
    const out = new Interpreter<Ct, L>(this.machine, this.__mode);
    out._ppC(this.__initialContexts.pContext);
    out._provideContext(this.__initialContexts.context);

    return out;
  }

  /**
   * Initializes internal schedulers for context, value, event, and status.
   */
  private __initSchedulers = () => {
    this.__schedulerContexts = createScheduler();
    this.__schedulerValue = createScheduler();
    this.__schedulerEvent = createScheduler();
    this.__schedulerStatus = createScheduler();
  };

  /**
   * Forces transition to perform inner actions despite the current state.
   * This is useful for sending events that are not part of the current state transitions.
   *
   * @param forceSend - The optional event payload of type {@linkcode EventArgObject} to force send.
   */
  protected __performForceSendAction = (
    forceSend?: EventArgObject<ContractEventsOf<Ct>>,
  ) => {
    if (!forceSend) return;
    const values = Object.values(this.machine.flat);

    for (const { on } of values) {
      const type = eventToType(forceSend);
      const transitions = toArray.typed(on?.[type]);
      this.__performTransitions(...(transitions as any));
    }
  };

  /**
   * Executes extended actions such as sending events, activity management, and handling forced or resent events.
   *
   * @param params - The parameters of type {@linkcode ExtendedActionsParams}.
   *
   * @returns The result of performing forced send or resend actions.
   */
  protected __performsExtendedActions = ({
    forceSend,
    resend,
    pauseActivity,
    resumeActivity,
    stopActivity,
    sentEvent,
  }: ExtendedActionsParams<Ct>) => {
    this.__performSendToAction(sentEvent);
    this.__performPauseActivityAction(pauseActivity);
    this.__performResumeActivityAction(resumeActivity);
    this.__performStopActivityAction(stopActivity);

    // ForceSendAction returns the result to make further actions
    const result =
      this.__performForceSendAction(forceSend) ?? this.__performResendAction(resend);

    return result;
  };

  /**
   * Executes a single synchronous action, updating context and running extended actions.
   *
   * @param action - The action function to execute.
   *
   * @see -- type {@linkcode PerformAction_F}
   */
  protected __executeAction: PerformAction_F<Ct> = action => {
    this.__setStatus('busy');
    this._iterate();
    const raw = (action as any)(this.__cloneState) as any;

    if (raw && typeof raw.then === 'function') {
      this._reportErrorOrWarning(
        'Async actions are not supported; use a promise actor',
      );
      raw.catch(() => {});
      return;
    }

    const { mergers, ...extendeds } = (raw ?? {}) as _ActionResult<Ct>;

    if (mergers && mergers.length > 0) {
      this.__mergeContexts({ mergers });
    }
    this.__performsExtendedActions(extendeds as any);
  };

  /**
   * Performs multiple actions in sequence.
   *
   * @param actions - The list of action names.
   */
  protected __performActions = (...actions: string[]) => {
    const fns = actions.map(this.toActionFn).filter(f => f !== undefined);

    for (const fn of fns) {
      this.__executeAction(fn as any);
    }
  };

  /**
   * Evaluates a single predicate function against the current cloned state.
   *
   * @param predicate - The predicate function to evaluate.
   *
   * @returns `true` if the predicate condition is met, `false` otherwise.
   *
   * @see -- type {@linkcode PerformPredicate_F}
   */
  private __performPredicate: PerformPredicate_F<Ct> = predicate => {
    this._iterate();
    const out = predicate(this.__cloneState) as any;

    if (out && typeof out.then === 'function') {
      this._reportErrorOrWarning(
        'Async guards are not supported; use a promise actor',
      );
      out.catch(() => {});
      return false;
    }

    return out as boolean;
  };

  /**
   * Executes a predicate function while managing the status of the interpreter.
   *
   * @param predicate - The predicate function to execute.
   *
   * @returns `true` if the predicate condition is met, `false` otherwise.
   *
   * @see -- type {@linkcode PerformPredicate_F}
   */
  private __executePredicate: PerformPredicate_F<Ct> = predicate => {
    this.__setStatus('busy');
    const out = this.__performPredicate(predicate);
    this.__setStatus('working');
    return out;
  };

  /**
   * Evaluates an array of guard configurations against the state.
   *
   * @param guards - The array of guard configurations of type {@linkcode GuardConfig}.
   *
   * @returns `true` if all guards evaluate to `true`, `false` otherwise.
   */
  private __performPredicates = (...guards: GuardConfig[]) => {
    if (guards.length < 1) return true;

    for (const guard of guards) {
      const predicate = this.toPredicateFn(guard);
      if (!isDefined(predicate)) return false;
      const result = this.__executePredicate(predicate);
      if (!result) return false;
    }

    return true;
  };

  /**
   * Performs a single state transition, executing exit, action, and entry callbacks.
   *
   * @param transition - The transition target string or configuration to perform.
   *
   * @returns The target state path string if the transition succeeded, or `false` if it failed.
   *
   * @see -- type {@linkcode PerformTransition_F}
   */
  protected __performTransition: PerformTransition_F = transition => {
    const check = typeof transition == 'string';
    if (check) {
      const { diffEntries, diffExits } = this.__diffNext(transition);
      this.__performActions(...toArray.typed(diffExits));
      this.__performActions(...toArray.typed(diffEntries));
      return transition;
    }

    const { guards, actions, target } = transition;
    const { diffEntries, diffExits } = this.__diffNext(target);

    const response = this.__performPredicates(...toArray<GuardConfig>(guards));

    if (response) {
      this.__performActions(...toArray.typed(diffExits));
      this.__performActions(...toArray<string>(actions));
      this.__performActions(...toArray.typed(diffEntries));
      return target;
    }
    return false;
  };

  /**
   * Performs the first valid transition from a list of transition configurations.
   *
   * @param transitions - The transition configurations to try in order.
   *
   * @returns The target state path string if a transition succeeded, or `false` otherwise.
   *
   * @see -- type {@linkcode PerformTransitions_F}
   */
  protected __performTransitions: PerformTransitions_F = (...transitions) => {
    for (const _transition of transitions) {
      const transition = this.__performTransition(_transition);
      const check1 = transition !== false;
      if (check1) return transition;
    }

    return false;
  };

  /**
   * Performs finalization configurations when completing a state node or activity.
   *
   * @param _finally - The optional finalization configuration of type {@linkcode FinallyConfig}.
   */
  protected __performFinally = (_finally?: FinallyConfig) => {
    const check1 = _finally === undefined;
    if (check1) return;

    const finals = toArray.typed(_finally);

    for (const final of finals) {
      if (typeof final === 'string') {
        this.__performActions(final);
        continue;
      }

      const response = this.__performPredicates(...toArray.typed(final.guards));

      /* v8 ignore else -- @preserve */
      if (response) {
        this.__performActions(...toArray.typed(final.actions));
      }
    }
    return;
  };

  /**
   * Accesses the flattened state node map from the underlying machine.
   *
   * @returns The flat state nodes object.
   */
  private get _flat() {
    return this.machine.flat;
  }

  /**
   * Collects all `always` transition configurations from flat state nodes.
   *
   * @returns An array of tuples containing state node paths and their `always` configurations of type {@linkcode AlwaysConfig}.
   */
  protected get __collectedAlways() {
    const entriesFlat = Object.entries(this._flat);
    const entries: [from: string, always: AlwaysConfig][] = [];

    entriesFlat.forEach(([from, node]) => {
      const always = node.always;
      if (always) {
        entries.push([from, always]);
      }
    });

    return entries;
  }

  /**
   * Creates a delayed transition handler for a specific state path.
   *
   * @param from - The state path string.
   * @param afterTransitions - The delayed transitions configuration of type {@linkcode DelayedTransitions}.
   *
   * @returns A parameterless function that schedules delayed transitions.
   */
  private __performAfter = (from: string, afterTransitions: DelayedTransitions) => {
    const entries = Object.entries(afterTransitions);

    return () => {
      entries.forEach(([_delay, transition]) => {
        const delayF = this.toDelayFn(_delay);
        const check0 = !isDefined(delayF);
        if (check0) return;

        const transitions = toArray.typed(transition);

        const callback = () => {
          this.__changeEventInternal(`${from}/${AFTER_EVENT}`);
          const target = this.__performTransitions(...(transitions as any));

          if (target === false) {
            this._addWarning(
              `No transitions reached from "${from}" by delay "${_delay}" !`,
            );
            return;
          }

          if (typeof target !== 'string') {
            this.__flush();
            return;
          }

          this.__performConfig(target);
          this._next();
        };

        const timeout = this.__executeTimeout(
          from,
          _delay,
          () => this.__executeDelay(delayF),
          callback,
        );

        timeout.start();
      });
    };
  };

  /**
   * Collects all delayed transition (`after`) configurations across flat state nodes.
   *
   * @returns An array of tuples containing state node paths and their `after` configurations of type {@linkcode DelayedTransitions}.
   */
  private get __collectedAfters() {
    const entriesFlat = Object.entries(this._flat);
    const entries: [from: string, after: DelayedTransitions][] = [];

    entriesFlat.forEach(([from, node]) => {
      const after = node.after;
      if (after) {
        entries.push([from, after]);
      }
    });

    return entries;
  }

  /**
   * Builds the callback executed on every pass of an activity interval.
   *
   * Each activity is either an action name, a describer, or a definition whose
   * guards are checked before its actions run.
   *
   * @param _ - The origin state path string, unused by the synchronous
   * interpreter.
   * @param activities - The activity definitions to run on each pass.
   *
   * @returns The callback performing the actions on each pass.
   *
   * @see -- type {@linkcode ExecuteActivity_F}
   */
  __executeActivity: ExecuteActivity_F = (_, activities) => {
    const callback = () => {
      for (const activity of activities) {
        if (typeof activity === 'string') {
          this.__performActions(activity);
          continue;
        }

        const check5 = this.__performPredicates(...toArray.typed(activity.guards));

        if (check5) {
          const actions = toArray.typed(activity.actions);
          this.__performActions(...actions);
        }
      }

      this.__flush();
    };

    return callback;
  };

  /**
   * Performs `always` (transitional) logic for a state node configuration.
   *
   * @param from - The state path originating the `always` transition.
   * @param alway - The `always` transition configuration of type {@linkcode AlwaysConfig}.
   *
   * @returns The target state path string if successful, or `false` otherwise.
   */
  private __performAlways = (from: string, alway: AlwaysConfig) => {
    this.__changeEventInternal(`${from}/${ALWAYS_EVENT}`);
    const always = toArray<TransitionConfig>(alway);
    return this.__performTransitions(...always);
  };

  /**
   * Collects initial self-transitions (`always` and `after`) across all flat state nodes.
   *
   * @returns A map of state paths to self-transition execution functions.
   */
  protected get __collectedSelfTransitions0() {
    const entries = new Map<
      string,
      { always?: () => string | false | undefined; after?: () => void }
    >();

    this.__collectedAlways.forEach(([from, always]) => {
      entries.set(from, { always: () => this.__performAlways(from, always) });
    });

    this.__collectedAfters.forEach(([from, after]) => {
      const inner = entries.get(from);
      if (inner) inner.after = this.__performAfter(from, after);
      else {
        entries.set(from, { after: this.__performAfter(from, after) });
      }
    });

    return entries;
  }

  /**
   * Collects self-transitions that are currently active based on state value.
   *
   * @returns A parameterless function that executes all active self-transitions, or `undefined` if none active.
   */
  protected get __collectedSelfTransitions() {
    const entries = Array.from(this.__collectedSelfTransitions0).filter(([from]) =>
      this.__isInsideValue(from),
    );

    const out = entries.map(([, { always, after }]) => {
      return () => {
        /* v8 ignore else -- @preserve */
        if (always) {
          const target = always();
          /* v8 ignore else -- @preserve */
          if (target) return this.__performConfig(target);
        }

        after?.();
      };
    });

    if (out.length < 1) return;
    return () => out.forEach(f => f());
  }

  /**
   * Collects and activates pausable emitters active in the current state.
   *
   * @returns An array of activated pausable emitter objects.
   */
  protected __collectPausables = () => {
    type _Emitter = EmitterConfig & { emitterFn: EmitterFunction<Ct>; id: string };
    const existingFroms = new Set(this.__collectedPausables.map(({ from }) => from));

    return this.__collectedEmitterConfigs
      .filter(([from]) => this.__isInsideValue(from) && !existingFroms.has(from))
      .map(([from, ..._emitters]) => {
        const emitters = _emitters
          .map(({ id, ...rest }) => {
            return { emitterFn: this.toEmitterSrc(id), ...rest, id };
          })
          .filter(({ emitterFn }) => !!emitterFn) as _Emitter[];

        return [from, ...emitters] as const;
      })
      .map(([from, ...emitters]) => {
        const pausables = emitters.map(
          ({ emitterFn, error, next, complete, id }) => {
            const pausable = emitterFn(this.__cloneState);

            // Wire the interpreter's transition callbacks into the pausable.
            pausable.subscribe({
              next: payload => {
                const event = { type: `${id}::next`, payload } satisfies EventObject;

                this.__performActorTransitions(from, event, next as any);
              },
              error: payload => {
                const event = {
                  type: `${id}::error`,
                  payload,
                } satisfies EventObject;

                this.__performActorTransitions(from, event, error as any);
              },
              complete: () => this.__performFinally(complete),
            });

            return { pausable, id, from };
          },
        );

        this.__collectedPausables.push(...pausables);
        return pausables;
      })
      .flat();
  };

  /**
   * Performs all active self-transitions and flushes state changes if state changed.
   */
  protected __performSelfTransitions = () => {
    this.__setStatus('busy');
    const previousState = structuredClone(this.__state);
    this.__collectedSelfTransitions?.();
    const check = !equal(previousState, this.__state);
    if (check) this.__flush();
    this.__setStatus('working');
  };

  /**
   * Pre-processes an event send operation to compute state transition results.
   *
   * @param event - The event argument of type {@linkcode EventArgObject}.
   *
   * @returns The computed next state configuration, or `undefined` if unchanged.
   */
  protected __presend: _Send_F<Ct> = event => {
    this.__sent = true;
    this.__changeEvent(event);
    this.__setStatus('sending');
    let sv = this.__value;

    const flat2 = this.__extractTransitions(event);
    // #endregion

    for (const [, transitions] of flat2) {
      const target = this.__performTransitions(...toArray.typed(transitions));

      const diffTarget = target === false ? undefined : target;
      sv = nextSV(sv, diffTarget);
    }

    const next = switchV({
      condition: equal(this.__value, sv),
      truthy: undefined,
      falsy: initialConfig(this.machine.valueToConfig(sv)),
    });

    this.__sent = false;
    return next;
  };

  /**
   * Performs all self transitions and activities of this class {@linkcode Interpreter} service.
   *
   * @throws type {@linkcode Error} Throw if the number of self transitions exceeds {@linkcode DEFAULT_MAX_SELF_TRANSITIONS}.
   */
  protected _next = () => {
    this.__flush();
    let check = false;
    do {
      const previousValue = this.__value;

      const checkCounter =
        this.__selfTransitionsCounter >= DEFAULT_MAX_SELF_TRANSITIONS;

      if (checkCounter) return this.__throwMaxCounter();
      this.__throwing();
      this.__preNext();
      const currentValue = this.__value;
      check = !equal(previousValue, currentValue);
      if (check) this.__flush();
    } while (check);

    this.__collectPromises();
    this.__flush();
    this.__selfTransitionsCounter = 0;
  };

  /**
   * Sends an event without precondition checking to the current class {@linkcode Interpreter} service.
   *
   * @param _event - The event argument object of type {@linkcode EventArgObject}.
   */
  protected __send = (_event: EventArgObject<ContractEventsOf<Ct>>) => {
    const event = transformEventArg(_event);
    const next = this.__presend(event as any);

    if (isDefined(next)) {
      this.__config = next;
      this.__performConfig(true);
      this.__setStatus('working');
      return this._next();
    } else {
      this.__flush();
      return this.__setStatus('working');
    }
  };

  /**
   * Spawns and manages child actor services for active state nodes.
   *
   * @returns An array of spawned child service objects.
   */
  protected __collectChildren = () => {
    type _Child = ChildConfig & { childFn: ChildFunction2<Ct>; id: string };

    return this.__collectedChildrenConfig
      .filter(([from]) => this.__isInsideValue(from))
      .filter(([from]) => {
        const froms = this.__collectedChildren.map(({ from }) => from);
        return !froms.includes(from);
      })
      .map(([from, ..._children]) => {
        const children = _children
          .map(({ id, ...rest }) => {
            return { childFn: this.toChildFn(id), ...rest, id };
          })
          .filter(({ childFn }) => !!childFn) as _Child[];

        return [from, ...children] as const;
      })
      .map(([from, ..._children]) => {
        const services = _children
          .map(({ childFn, ...rest }) => {
            const service = this.__executeChild(childFn);
            return { service, ...rest };
          })
          .filter(({ service }) => !!service);

        return [from, ...services] as const;
      })
      .map(([from, ..._services]) => {
        const services = _services.map(({ service, on, contexts, id }) => {
          const si = service as AnyInterpreter & { __subscribe: AddSubscriber_F };

          const checkOn = on !== undefined && Object.keys(on).length > 0;
          if (checkOn) {
            si.__subscribe(
              payload => {
                const type = eventToType(payload.event);

                const event = {
                  type: `${id}::on::${type}`,
                  payload,
                } satisfies EventObject;

                return this.__performActorTransitions(
                  from,
                  event,
                  on?.[type] as any,
                );
              },
              { equals: (a, b) => a.event.type === b.event.type, id: `${id}::on` },
            );
          }

          const checkContexts =
            contexts !== undefined && Object.keys(contexts).length > 0;

          if (checkContexts) {
            si.__subscribe(
              ({ context }) => {
                const entries = Object.entries(contexts);
                entries.forEach(([key, path]) => {
                  const pContext =
                    key === '.'
                      ? structuredClone(context)
                      : byKey2.low(context, key);

                  if (path === '.') {
                    this.__contexts.pContext = pContext as any;
                  } else {
                    merge2({
                      target: this.__contexts.pContext,
                      source: recompose({ [path]: pContext }),
                      key: path,
                    } as any);
                  }
                });
              },

              {
                equals: (a, b) => {
                  const ac = a.context;
                  const bc = b.context;
                  if (equal(ac, bc)) return true;
                  const keys = Object.keys(contexts);

                  for (const key of keys) {
                    if (key === '.') return equal(ac, bc);
                    const _a = byKey2.low(ac, key);
                    const _b = byKey2.low(bc, key);
                    if (!equal(_a, _b)) return false;
                  }

                  return true;
                },
                id: `${id}::contexts`,
              },
            );
          }

          return { service: si, id, from };
        });

        this.__collectedChildren.push(...services);
        return services;
      });
  };

  /**
   * Executes a child machine factory function with the current cloned state.
   *
   * @param child - The child factory function of type {@linkcode ChildFunction2}.
   *
   * @returns The spawned child machine interpreter instance.
   */
  private __executeChild = (child: ChildFunction2<Ct>) => {
    const instance = child(this.__cloneState) as any;

    if (instance && typeof instance.then === 'function') {
      this._reportErrorOrWarning(
        'Async child factories are not supported; use a promise actor',
      );
      instance.catch(() => {});
      return undefined as any;
    }

    return instance;
  };

  /**
   * Collected running promise actors: one entry per active state/promise source.
   */
  protected __collectedPromises: {
    from: string;
    id: string;
    generation: number;
    aborted?: boolean;
    abort?: () => void;
  }[] = [];

  /**
   * Monotonic counter used to give each started promise actor a unique
   * generation, so settlements of a previous entry are ignored after re-entry.
   */
  private __promiseGeneration = 0;

  /**
   * Wraps a promise actor source with the default timeout limit.
   *
   * Sources run without the {@linkcode DEFAULT_MAX_TIME_PROMISE} limit when the
   * machine declares `__longRuns: true`; otherwise a source exceeding the limit
   * rejects into the `catch` path.
   *
   * @param source - Promise source function of the actor.
   * @param id - Identifier of the running promise actor (`state::promise`).
   *
   * @returns The bounded promise factory and its abort callback.
   */
  private __promiseSource = (source: PromiseFunction<Ct, any>, id: string) => {
    const timeouts = this.longRuns ? [] : [DEFAULT_MAX_TIME_PROMISE];
    const controller = new AbortController();
    const guarded = asyncfy(() => source(this.__cloneState, controller.signal));
    const out = withTimeout(guarded, id, ...timeouts);

    return {
      run: out,
      abort: () => {
        controller.abort();
        out.abort();
      },
    };
  };

  /**
   * Starts promise actors of settled active states, prunes exited ones and binds
   * settlement handlers.
   */
  protected __collectPromises() {
    this.__collectedPromises = this.__collectedPromises.filter(entry => {
      if (this.__isInsideValue(entry.from)) return true;
      entry.abort?.();
      return false;
    });

    const active = new Set(
      this.__collectedPromises.map(({ from, id }) => `${from}::${id}`),
    );

    for (const [from, ...promises] of this.__collectedPromiseConfigs) {
      if (!this.__isInsideValue(from)) continue;

      for (const promise of promises) {
        const key = `${from}::${promise.id}`;
        if (active.has(key)) continue;
        active.add(key);

        const src = this.toPromiseSrc(promise.id);
        if (!src) continue;

        const generation = ++this.__promiseGeneration;
        const { run, abort } = this.__promiseSource(src, key);
        this.__collectedPromises.push({ from, id: promise.id, generation, abort });

        run().then(
          payload =>
            this.__settlePromise(from, promise, generation, 'then', payload),
          error => this.__settlePromise(from, promise, generation, 'catch', error),
        );
      }
    }
  }

  /**
   * Handles the settlement of a promise actor.
   *
   * @param from - Origin state path string.
   * @param promise - Promise configuration.
   * @param generation - Generation of the started promise actor.
   * @param kind - Settlement kind (`then` or `catch`).
   * @param payload - Resolved value or rejection reason.
   */
  private __settlePromise = (
    from: string,
    promise: PromiseConfig & { id: string },
    generation: number,
    kind: 'then' | 'catch',
    payload: any,
  ) => {
    const unavailable =
      this.__status === 'stopped' ||
      this.__status === 'idle' ||
      this.__status === 'paused';
    if (unavailable) return;

    const current = this.__collectedPromises.find(
      entry =>
        entry.from === from &&
        entry.id === promise.id &&
        entry.generation === generation,
    );
    if (!current || current.aborted) return;
    if (!this.__isInsideValue(from)) return;

    this.__collectedPromises.forEach(entry => {
      if (entry === current || entry.from !== from || entry.aborted) return;
      entry.aborted = true;
      entry.abort?.();
    });

    try {
      const event = _any({ type: `${promise.id}::${kind}`, payload }) as EventObject;
      this.__performActorTransitions(from, event, (promise as any)[kind]);
    } catch (error) {
      this._reportErrorOrWarning(
        `Promise (${promise.id}) settlement failed: ${error}`,
      );
    }

    try {
      const finallyActivities = toArray.typed(promise.finally as any);
      this.__executeActivity(from, finallyActivities as any)();
    } catch (error) {
      this._reportErrorOrWarning(`Promise (${promise.id}) finally failed: ${error}`);
    }
  };

  // #endregion

  /**
   * Sends an event to a specific child service by its ID.
   *
   * @template `T` - The event object type extending interface {@linkcode EventObject}.
   *
   * @param to - The ID of the child service to which the event will be sent.
   * @param event - The event object of type {@linkcode EventObject} to send to the child service.
   */
  protected __sendTo = <T extends EventObject>(to: string, event: T) => {
    const collector = this.__collectedChildren.filter(
      ({ from, id }) => this.__isInsideValue(from) && id === to,
    );

    for (const { service } of collector) {
      service.send(event);
    }
  };

  /**
   * Accessor for the inner class {@linkcode Machine} instance.
   *
   * @returns The class {@linkcode Machine} instance.
   */
  get machine() {
    return this.__machine;
  }
}

/**
 * Extracts the legacy options carried by a machine.
 *
 * @template | {@linkcode AnyMachine} `M` - Machine type carrying `__legacy`.
 */
type MachineLegacyOf<M> = M extends { __legacy: infer L extends AnyMachineOptions }
  ? L
  : AnyMachineOptions;

/**
 * Infers the interface {@linkcode Interpreter} type corresponding to a
 * given interface {@linkcode AnyMachine}.
 *
 * @template | {@linkcode AnyMachine} `M` - The machine type from which to infer
 * the interpreter type.
 */
export type InterpreterFrom<M extends AnyMachine> = Interpreter<
  M['__contract'],
  MachineLegacyOf<M>
>;

/**
 * Function type signature for creating a type {@linkcode InterpreterFrom} service from an interface {@linkcode AnyMachine}.
 *
 * @template `M` - The machine type extending interface {@linkcode AnyMachine}.
 *
 * @param args - The interpretation arguments of type {@linkcode InterpretArgs}.
 *
 * @returns A type {@linkcode InterpreterFrom} instance.
 */
export type Interpreter_F = <M extends AnyMachine>(
  ...args: InterpretArgs<M>
) => InterpreterFrom<M>;

/**
 * Creates and initializes a class {@linkcode Interpreter} service from the given interface {@linkcode AnyMachine}.
 *
 * @param _args - The interpretation arguments including the machine, mode, context, and private context.
 *
 * @returns A new class {@linkcode Interpreter} service instance.
 */
export const interpret: Interpreter_F = (..._args) => {
  const [machine, args] = _args;
  const { mode, pContext, context } = _any(args);
  const out: any = new Interpreter(machine, mode);
  out._providePrivateContext(pContext);
  out._provideContext(context);
  return out;
};
