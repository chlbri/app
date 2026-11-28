import { CommonChildFunction2, getEntries } from '#common/machine';
import { eventToType } from '#events';
import { type GuardConfig } from '#guards';
import { initialConfig, nextSV } from '#states';
import type { DelayedTransitions, TransitionConfig } from '#transitions';
import { _any, isDefined, switchV, toArray } from '@bemedev/app-contract/bemedev';
import type { ContractEvents } from '@bemedev/app-contract/types';
import type { Contract, OptionsPlugin } from '@bemedev/app-options';
import { byKey2, merge2 } from '@bemedev/app-options/internal';
import type { AnyMachine, SimpleMachineOptions2 } from '@bemedev/app-plugins';
import {
  AFTER_EVENT,
  ALWAYS_EVENT,
  transformEventArg,
} from '@bemedev/app-plugins/internal';
import { recompose } from '@bemedev/decompose';
import type { Timeout3 } from '@bemedev/interval3';
import { createScheduler } from '@bemedev/scheduler';
import equal from 'fast-deep-equal';
import { type EmptyObject } from '~types';
import type { AsyncAddOptions_F } from '../asyncMachine';
import type { AsyncMachine } from '../asyncMachine/machine';
import { toPredicate } from '../guards/functions/toPredicate';

import {
  DEFAULT_MAX_SELF_TRANSITIONS,
  DEFAULT_MAX_TIME_PROMISE,
  TIME_TO_RINIT_SELF_COUNTER,
} from '#constants';

import {
  anyPromises,
  withTimeout,
  type TimeoutPromise,
} from '@bemedev/better-promise';

import type {
  _AsyncSend_F,
  AsyncCollected0,
  AsyncInterpreter_F,
  AsyncPerformAction_F,
  AsyncPerformActionLater_F,
  AsyncPerformAfter_F,
  AsyncPerformAlway_F,
  AsyncPerformPredicate_F,
  AsyncPerformTransition_F,
  AsyncPerformTransitions_F,
  AsyncProvideMachineOptions_F,
} from './interpreter.types';

import {
  AddSubscriber_F,
  AnyInterpreter,
  CommonInterpreter,
  type ExecuteActivity_F,
  type Mode,
} from '#common/interpreter';

import type {
  AsyncEmitterFunction,
  ChildConfig,
  EmitterConfig,
  EventArgObject,
  EventObject,
  ExtendedActionsParams,
  FinallyConfig,
} from '@bemedev/app-contract/internal';

/**
 * The class {@linkcode AsyncInterpreter} is responsible for interpreting and managing the state of an asynchronous machine.
 * It provides methods to start, stop, pause, and resume the machine, as well as to send events
 * and subscribe to state changes.
 *
 * The class is parameterized by a contract: every member type is read from it
 * instead of being declared independently. The second parameter `L` is not part
 * of the contract: it accumulates the options of chained `provideOptions`
 * calls.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template | {@linkcode SimpleMachineOptions2} `L` - Accumulated options.
 */
export class AsyncInterpreter<
  const Ct extends Contract = Contract,
  const L extends SimpleMachineOptions2 = EmptyObject,
  const Ps extends readonly OptionsPlugin<any, any>[] = [],
> extends CommonInterpreter<Ct> {
  /**
   * The interpreter type identifier, set to `'async'`.
   */
  readonly TYPE = 'async';

  /**
   * Gets the inner class {@linkcode AsyncMachine} being interpreted.
   *
   * @returns The inner class {@linkcode AsyncMachine} instance.
   */
  get machine() {
    return super.machine as AsyncMachine<Ct, L, Ps>;
  }

  /**
   * Creates a new class {@linkcode AsyncInterpreter} instance with the same initial configuration as this instance.
   *
   * @returns A fresh class {@linkcode AsyncInterpreter} instance.
   */
  get renew() {
    const out = new AsyncInterpreter<Ct, L, Ps>(this.machine, this.__mode);

    out._ppC(this.__initialContexts.pContext);
    out._provideContext(this.__initialContexts.context);

    return out;
  }

  /**
   * Initializes internal scheduler instances for context, state value, events, and status notifications.
   */
  #initSchedulers = () => {
    this.__schedulerContexts = createScheduler();
    this.__schedulerValue = createScheduler();
    this.__schedulerEvent = createScheduler();
    this.__schedulerStatus = createScheduler();
  };

  /**
   * Initializes a new instance of the class {@linkcode AsyncInterpreter}.
   *
   * @param machine - The class {@linkcode AsyncMachine} or interface {@linkcode AnyMachine} to interpret.
   * @param mode - The type {@linkcode Mode} of the interpreter, defaults to `'strict'`.
   */
  constructor(machine: AnyMachine<Ct>, mode: Mode = 'strict') {
    super(machine, mode);
    this.#initSchedulers();
    this.__performConfig(true);
  }

  /**
   * Performs all self transitions and activities of this class {@linkcode AsyncInterpreter} service.
   *
   * @throws Throws an error if the number of self transitions exceeds the constant {@linkcode DEFAULT_MAX_SELF_TRANSITIONS}.
   */
  protected _next = async () => {
    this.__flush();
    // eslint-disable-next-line no-useless-assignment
    let check = false;
    do {
      const startTime = Date.now();
      const previousValue = this.__value;

      const checkCounter =
        this.__selfTransitionsCounter >= DEFAULT_MAX_SELF_TRANSITIONS;

      if (checkCounter) return this.__throwMaxCounter();
      this.__throwing();
      await this.__preNext();
      const currentValue = this.__value;
      check = !equal(previousValue, currentValue);
      if (check) this.__flush();
      const duration = Date.now() - startTime;
      const check2 = duration > TIME_TO_RINIT_SELF_COUNTER;
      if (check2) this.__selfTransitionsCounter = 0;
    } while (check);

    this.__flush();
    this.__selfTransitionsCounter = 0;
  };

  /**
   * Internal function to execute an action asynchronously with optional timeout tracking.
   *
   * @param action - The action function to execute.
   *
   * @returns A promise resolving to the result of the action execution.
   */
  protected __performAction: AsyncPerformActionLater_F<Ct> = action => {
    this._iterate();
    const out = withTimeout(
      async () => action(this.__cloneState),
      'Action timed out',
      ...(this.longRuns ? [] : [DEFAULT_MAX_TIME_PROMISE]),
    );

    return out();
  };

  /**
   * Forces state transitions to perform inner actions regardless of current state transitions.
   * Useful for sending events that are not explicitly part of the current state transitions.
   *
   * @param from - The origin state path or `false` if not specified.
   * @param forceSend - The type {@linkcode EventArgObject} event to send forcibly.
   *
   * @returns A promise resolving when the forced send action finishes.
   *
   * @see -- type {@linkcode TransitionConfig}
   */
  protected __performForceSendAction = async (
    from: string | false,
    forceSend?: EventArgObject<ContractEvents<Ct>>,
  ) => {
    if (!forceSend) return;
    const values = Object.values(this.machine.flat);

    for (const { on } of values) {
      const type = eventToType(forceSend);
      const transitions = toArray.typed(on?.[type]);
      await this.__performTransitions(from, ...(transitions as any));
    }
  };

  /**
   * Executes extended actions such as sending events, pausing/resuming activities, and handling forced or resent events.
   *
   * @param from - The origin state path or `false`.
   * @param params - The type {@linkcode ExtendedActionsParams} containing extended action definitions.
   *
   * @returns A promise resolving to the result of forced or resent actions.
   */
  protected __performsExtendedActions = async (
    from: string | false,
    {
      forceSend,
      resend,
      pauseActivity,
      resumeActivity,
      stopActivity,

      sentEvent,
    }: ExtendedActionsParams<Ct>,
  ) => {
    this.__performSendToAction(sentEvent);
    this.__performPauseActivityAction(pauseActivity);
    this.__performResumeActivityAction(resumeActivity);
    this.__performStopActivityAction(stopActivity);

    // ForceSendAction returns the result to make further actions
    const result =
      (await this.__performForceSendAction(from, forceSend)) ??
      (await this.__performResendAction(resend));

    return result;
  };

  /**
   * Executes a single action, updates working status, merges context changes, and performs extended actions.
   *
   * @param from - The origin state path or `false`.
   * @param action - The action function to perform.
   *
   * @returns A promise resolving when the action execution completes.
   */
  protected __executeAction: AsyncPerformAction_F<Ct> = async (from, action) => {
    this.__setStatus('busy');

    const { mergers, ...extendeds } = await this.__performAction(action);

    if (from !== false && this.__cannotPerform(from)) return;
    if (mergers && mergers.length > 0) {
      this.__mergeContexts({ mergers });
    }
    await this.__performsExtendedActions(from, extendeds as any);
  };

  /**
   * Sequentially converts and executes multiple action describers or functions.
   *
   * @param from - The origin state path or `false`.
   * @param actions - Array of action names to execute.
   *
   * @returns A promise resolving when all actions have finished.
   */
  protected __performActions = async (
    from: string | false,
    ...actions: string[]
  ) => {
    const fns = actions.map(this.toActionFn).filter(f => f !== undefined);

    for (const fn of fns) {
      await this.__executeAction(from, fn);
      if (from !== false && this.__cannotPerform(from)) break;
    }
  };

  /**
   * Executes a predicate guard evaluation function asynchronously.
   *
   * @param predicate - The predicate guard function to evaluate.
   *
   * @returns The boolean result or a promise resolving to a boolean.
   */
  #performPredicate: AsyncPerformPredicate_F<Ct> = predicate => {
    this._iterate();
    return predicate(this.__cloneState);
  };

  /**
   * Evaluates a predicate guard while updating internal working status.
   *
   * @param predicate - The predicate guard function to execute.
   *
   * @returns The boolean result or a promise resolving to a boolean.
   */
  #executePredicate: AsyncPerformPredicate_F<Ct> = async predicate => {
    this.__setStatus('busy');
    const out = await this.#performPredicate(predicate);
    this.__setStatus('working');
    return out;
  };

  /**
   * Converts a type {@linkcode GuardConfig} into an executable predicate guard function.
   *
   * @param guard - The guard configuration to convert.
   *
   * @returns An executable predicate function or `undefined` if conversion failed.
   */
  override toPredicateFn = (guard: GuardConfig) => {
    const events = this.__machine.eventsList;
    const guards = this.__machine.guards;

    const { predicate, errors } = toPredicate.async<Ct>(guard, guards, ...events);

    if (isDefined(predicate)) return predicate;
    this._addWarning(...errors);
    return;
  };

  /**
   * Evaluates a series of type {@linkcode GuardConfig} guards in order.
   *
   * @param guards - List of guard configurations to evaluate.
   *
   * @returns A promise resolving to `true` if all guards pass, `false` otherwise.
   */
  #performPredicates = async (...guards: GuardConfig[]) => {
    if (guards.length < 1) return true;

    const predicates = guards.map(this.toPredicateFn).filter(isDefined);
    for (const predicate of predicates) {
      const out = await this.#executePredicate(predicate);
      if (!out) return false;
    }

    return true;
  };

  /**
   * Builds the asynchronous callback executed on every pass of an activity
   * interval.
   *
   * Each activity is either an action name, a describer, or a definition whose
   * guards are awaited before its actions run.
   *
   * @param from - The origin state path string.
   * @param activities - The activity definitions to run on each pass.
   *
   * @returns The asynchronous callback performing the actions on each pass.
   *
   * @see -- type {@linkcode ExecuteActivity_F}
   */
  __executeActivity: ExecuteActivity_F = (from, activities) => {
    const callback = async () => {
      for (const activity of activities) {
        if (this.__cannotPerform(from)) return;
        if (typeof activity === 'string') {
          await this.__performActions(from, activity);
          continue;
        }

        const check5 = await this.#performPredicates(
          ...toArray.typed(activity.guards),
        );

        if (this.__cannotPerform(from)) return;

        if (check5) {
          const actions = toArray.typed(activity.actions);
          await this.__performActions(from, ...actions);
        }
      }

      this.__flush();
    };

    return callback;
  };

  /**
   * Triggers and executes initial entry actions defined on the machine's initial state node.
   *
   * @returns A promise resolving when initial entry actions finish, or `undefined`.
   */
  protected __startInitialEntries = () => {
    const actions = getEntries(this.__initialConfig);
    if (actions.length < 1) return;
    return this.__performActions(false, ...actions);
  };

  /**
   * Performs a single state transition, checking guards and invoking exit/entry actions.
   *
   * @param from - The current state path string or `false`.
   * @param transition - The target state path string or transition configuration.
   *
   * @returns A promise resolving to the target state path string if successful, or `false` otherwise.
   */
  protected __performTransition: AsyncPerformTransition_F = async (
    from,
    transition,
  ) => {
    const check = typeof transition == 'string';
    if (check) {
      const { diffEntries, diffExits } = this.__diffNext(transition);
      await this.__performActions(from, ...toArray.typed(diffExits));
      await this.__performActions(from, ...toArray.typed(diffEntries));
      return transition;
    }

    const { guards, actions, target } = transition;
    const { diffEntries, diffExits } = this.__diffNext(target);

    const response = await this.#performPredicates(...toArray<GuardConfig>(guards));

    if (response) {
      await this.__performActions(from, ...toArray.typed(diffExits));
      await this.__performActions(from, ...toArray<string>(actions));
      await this.__performActions(from, ...toArray.typed(diffEntries));
      return target ?? false;
    }
    return false;
  };

  /**
   * Evaluates a sequence of transitions until one succeeds.
   *
   * @param from - The current state path string or `false`.
   * @param transitions - The list of transition configurations to evaluate.
   *
   * @returns A promise resolving to the matched target state path string, or `false` if none matched.
   */
  protected __performTransitions: AsyncPerformTransitions_F = async (
    from,
    ...transitions
  ) => {
    for (const _transition of transitions) {
      const transition = await this.__performTransition(from, _transition);
      const check1 = typeof transition === 'string';
      if (check1) return transition;
    }

    return false;
  };

  /**
   * Executes finalizer actions and guards associated with an actor or activity completion.
   *
   * @param from - The state path string.
   * @param _finally - The type {@linkcode FinallyConfig} configuration or list of configurations.
   *
   * @returns A promise resolving when finalizers are executed.
   */
  protected __performFinally = async (from: string, _finally?: FinallyConfig) => {
    const check1 = _finally === undefined;
    if (check1) return;

    const finals = toArray.typed(_finally);

    for (const final of finals) {
      if (typeof final === 'string') {
        await this.__performActions(from, final);
        continue;
      }

      const response = await this.#performPredicates(...toArray.typed(final.guards));

      /* v8 ignore else -- @preserve */
      if (response) {
        return this.__performActions(from, ...toArray.typed(final.actions));
      }
    }
    return;
  };

  /**
   * Gets the internal class {@linkcode AsyncMachine} typed instance.
   *
   * @returns The internal class {@linkcode AsyncMachine}.
   */
  get #machine() {
    return this.__machine as unknown as AsyncMachine<Ct, L, Ps>;
  }

  /**
   * Indicates whether long-running promises without default timeout limits are enabled.
   *
   * @returns `true` if long runs are enabled, `false` otherwise.
   */
  get longRuns() {
    return this.#machine.longRuns;
  }

  /**
   * Pending waiters of the cached `after` timeouts.
   */
  #timeoutWaiters = new Map<
    Timeout3,
    { resolve: (value: string | false) => void; reject: (reason?: any) => void }[]
  >();

  /**
   * Attaches a waiter to a cached timeout instance.
   *
   * @param timeout - The timeout instance of type {@linkcode Timeout3}.
   * @param resolve - Callback invoked with the target state path or `false`.
   * @param reject - Callback invoked when the timeout cannot reach a
   * transition.
   */
  #addTimeoutWaiter = (
    timeout: Timeout3,
    resolve: (value: string | false) => void,
    reject: (reason?: any) => void,
  ) => {
    const waiters = this.#timeoutWaiters.get(timeout) ?? [];
    waiters.push({ resolve, reject });
    this.#timeoutWaiters.set(timeout, waiters);
  };

  /**
   * Resolves every waiter attached to a cached timeout instance.
   *
   * @param timeout - The timeout instance of type {@linkcode Timeout3}.
   * @param value - The resolved target state path string, or `false`.
   */
  #settleTimeout = (timeout: Timeout3, value: string | false) => {
    const waiters = this.#timeoutWaiters.get(timeout);
    if (!waiters) return;

    this.#timeoutWaiters.delete(timeout);
    waiters.forEach(({ resolve }) => resolve(value));
  };

  /**
   * Rejects every waiter attached to a cached timeout instance.
   *
   * @param timeout - The timeout instance of type {@linkcode Timeout3}.
   * @param reason - The rejection reason.
   */
  #rejectTimeout = (timeout: Timeout3, reason: any) => {
    const waiters = this.#timeoutWaiters.get(timeout);
    if (!waiters) return;

    this.#timeoutWaiters.delete(timeout);
    waiters.forEach(({ reject }) => reject(reason));
  };

  /**
   * Schedules delayed (`after`) transitions for a given state path.
   *
   * @param from - The state path originating the delayed transition.
   * @param after - The type {@linkcode DelayedTransitions} configuration map.
   *
   * @returns A promise resolving to the target state path string or `false`.
   */
  #performAfter: AsyncPerformAfter_F = (from, after) => {
    const entries = Object.entries(after);
    const promises: TimeoutPromise<string | false>[] = [];

    entries.forEach(([_delay, transition]) => {
      const delayF = this.toDelayFn(_delay);
      const check0 = !isDefined(delayF);
      if (check0) return;
      const delay = this.__executeDelay(delayF);

      const check1 = delay > DEFAULT_MAX_TIME_PROMISE;
      if (check1) {
        this._addWarning(`Delay ${_delay} is too long`);
        return;
      }

      const id = `${from}::${_delay}`;
      const transitions = toArray.typed(transition);

      const _promise = () =>
        new Promise<string | false>((resolve, reject) => {
          const cached = this.__cachedTimeouts.find(f => f.id === id);
          const check2 = cached?.state === 'active';

          if (check2) {
            this.#addTimeoutWaiter(cached, resolve, reject);
            return;
          }

          const callback = () => {
            if (this.__cannotPerform(from)) {
              return this.#settleTimeout(timeout, false);
            }

            this.__changeEventInternal(`${from}/${AFTER_EVENT}`);

            this.__performTransitions(from, ...(transitions as any)).then(
              out => {
                const check3 = out === false;
                if (check3) {
                  const message = `No transitions reached from "${from}" by delay "${_delay}" !`;

                  return this.#rejectTimeout(timeout, message);
                }

                this.#settleTimeout(timeout, out);
              },
              error => this.#rejectTimeout(timeout, error),
            );
          };

          const timeout = this.__executeTimeout(from, _delay, delay, callback);
          this.#addTimeoutWaiter(timeout, resolve, reject);

          timeout.subscribe(state => {
            const check3 = state === 'disposed';
            if (check3) this.#settleTimeout(timeout, false);
          });

          timeout.start();
        });

      const promise = withTimeout(
        _promise,
        from,
        ...(this.longRuns ? [] : [DEFAULT_MAX_TIME_PROMISE]),
      );

      promises.push(promise);
    });

    const check5 = promises.length < 1;
    if (check5) return;

    const promise = anyPromises(from, ...promises);
    return promise;
  };

  /**
   * Gets the flattened nodes map of the current machine.
   *
   * @returns The flattened nodes map.
   */
  get #flat() {
    return this.machine.flat;
  }

  /**
   * Evaluates `always` (transitional/eventless) transitions for a given state path.
   *
   * @param from - The originating state path.
   * @param alway - The transition configuration(s) for always events.
   *
   * @returns A promise resolving to the matched state path string or `false`.
   */
  #performAlways: AsyncPerformAlway_F = (from, alway) => {
    this.__changeEventInternal(`${from}/${ALWAYS_EVENT}`);
    const always = toArray<TransitionConfig>(alway);
    return this.__performTransitions(from, ...always);
  };

  /**
   * Collects all delayed transition definitions across all flattened nodes in the machine.
   *
   * @returns An array of tuples containing originating state path and delayed transition configurations.
   */
  get #collectedAfters() {
    const entriesFlat = Object.entries(this.#flat);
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
   * Collects raw self transitions (`always` and `after`) across all machine states.
   *
   * @returns A map of state paths to their collected raw transition routines.
   */
  protected get __collectedSelfTransitions0() {
    const entries = new Map<string, AsyncCollected0>();

    this.__collectedAlways.forEach(([from, always]) => {
      entries.set(from, { always: () => this.#performAlways(from, always) });
    });

    this.#collectedAfters.forEach(([from, after]) => {
      const check = !this.__isInsideValue(from);
      if (check) return;

      // `#performAfter` arms its timeout guards eagerly, so it must only be
      // built for active states: the inactive entries are filtered out below
      // and their timers would never be cleared.
      const inner = entries.get(from);
      if (inner) {
        inner.after = this.#performAfter(from, after);
      } else entries.set(from, { after: this.#performAfter(from, after) });
    });

    return entries;
  }

  /**
   * Evaluates self transitions active within the current state value.
   *
   * @returns A promise resolving when self transitions process, or `undefined` if none exist.
   */
  protected get __collectedSelfTransitions() {
    const entries = Array.from(this.__collectedSelfTransitions0).filter(([from]) =>
      this.__isInsideValue(from),
    );

    const out = entries.map(([from, { after, always }]) => {
      const promise = async () => {
        if (always) {
          const target = await always();
          if (target !== false) return this.__performConfig(target);
        }

        // const promises: TimeoutPromise<void>[] = [];
        if (after) {
          const _after = async () => {
            await after()
              .then(transition => {
                if (transition !== false) return this.__performConfig(transition);
              })
              .catch(() =>
                this._addWarning(`${from}::after - No transitions reached!`),
              );
          };
          await _after();
        }
      };

      return withTimeout(promise, 'self-transition');
    });

    if (out.length < 1) return;
    return anyPromises('self-transition', ...out);
  }

  /**
   * Instantiates and subscribes to pausable observable emitters active within the current state value.
   *
   * @returns An array of collected active pausable subscription handles.
   */
  protected __collectPausables = () => {
    type _Emitter = EmitterConfig & {
      emitterFn: AsyncEmitterFunction<Ct>;
      id: string;
    };
    return this.__collectedEmitterConfigs
      .filter(([from]) => this.__isInsideValue(from))
      .filter(([from]) => {
        const froms = this.__collectedPausables.map(({ from }) => from);
        return !froms.includes(from);
      })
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

                this.__changeEvent(_any(event));
                const transitions = toArray<TransitionConfig>(next);
                return this.__performTransitions(from, ...transitions);
              },
              error: payload => {
                const event = {
                  type: `${id}::error`,
                  payload,
                } satisfies EventObject;

                this.__changeEvent(_any(event));
                const transitions = toArray<TransitionConfig>(error);
                return this.__performTransitions(from, ...transitions);
              },
              complete: () => this.__performFinally(from, complete),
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
   * Executes active self transitions and flushes subscriber updates if the state changes.
   *
   * @returns A promise resolving when self transitions complete.
   */
  protected __performSelfTransitions = async () => {
    this.__setStatus('busy');
    const previousState = structuredClone(this.__state);
    await this.__collectedSelfTransitions?.();
    const nextState = structuredClone(this.__state);
    const check = !equal(previousState, nextState);
    if (check) this.__flush();
    this.__setStatus('working');
  };

  /**
   * Adds options to the inner class {@linkcode AsyncMachine} of this class {@linkcode AsyncInterpreter} service.
   *
   * @param helper - Option configuration helper or partial options.
   *
   * @returns A new interpreter instance with the updated options applied.
   *
   * @see -- type {@linkcode AsyncAddOptions_F}
   */
  addOptions: AsyncAddOptions_F<Ct, L, Ps> = helper => {
    return super.addOptions(helper) as any;
  };

  /**
   * Provides options for the interpreter and returns a new interpreter instance.
   *
   * @param option - Function or object providing options for the machine (actions, guards, delays, child machines, etc.).
   *
   * @returns A new interpreter instance with the provided options applied.
   *
   * @see -- type {@linkcode AsyncProvideMachineOptions_F}
   */
  provideOptions: AsyncProvideMachineOptions_F<Ct, L, Ps> = option => {
    return super.provideOptions(option) as any;
  };

  // #region Next

  /**
   * Pre-processes sending an event, resolving state transitions without triggering asynchronous activity runs.
   *
   * @param event - The type {@linkcode EventObject} to process.
   *
   * @returns A promise resolving to the next configuration node or `undefined` if unchanged.
   */
  protected __presend: _AsyncSend_F<Ct> = async event => {
    this.__sent = true;
    this.__changeEvent(event);
    this.__setStatus('sending');
    let sv = structuredClone(this.__value);

    const flat2 = this.__extractTransitions(event);
    // #endregion

    for (const [from, transitions] of flat2) {
      const target = await this.__performTransitions(
        from,
        ...toArray.typed(transitions),
      );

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
   * Sends an event to the current class {@linkcode AsyncInterpreter} service.
   *
   * @param _event - The type {@linkcode EventArgObject} event argument to send.
   *
   * @returns A promise resolving when event processing and state updates complete.
   */
  protected __send = async (_event: EventArgObject<ContractEvents<Ct>>) => {
    const event = transformEventArg(_event);
    const next = await this.__presend(event as any);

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
   * Spawns child interpreter services configured for active states and connects event/context subscriptions.
   *
   * @returns An array of spawned child service records.
   */
  protected __collectChildren = () => {
    type _Child = ChildConfig & { childFn: CommonChildFunction2<Ct>; id: string };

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
        const services = _children.map(({ childFn, ...rest }) => {
          const service = this.#executeChild(childFn);
          return { service, ...rest };
        });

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

                this.__changeEvent(_any(event));
                const transitions = toArray<TransitionConfig>(on?.[type]);

                return this.__performTransitions(from, ...transitions);
              },
              {
                equals: (a, b) => a.event.type === b.event.type,
                id: `${id}::on`,
                firstTime: false,
              },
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
                firstTime: false,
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
   * Instantiates a child machine interpreter using a child factory function.
   *
   * @param child - The factory function for creating the child machine instance.
   *
   * @returns The created child interpreter instance of interface {@linkcode AnyInterpreter}.
   */
  #executeChild = (child: CommonChildFunction2<Ct>) => {
    const instance = child(this.__cloneState);
    return instance;
  };

  // #endregion

  /**
   * Sends an event to a specific spawned child service by its identifier.
   *
   * @template | {@linkcode EventObject} `T` - The event object type.
   *
   * @param to - The identifier of the child service target.
   * @param event - The type {@linkcode EventObject} event to send to the child service.
   *
   * @returns A promise resolving when the event is sent to all matching child services.
   */
  protected __sendTo = async <T extends EventObject>(to: string, event: T) => {
    const collector = this.__collectedChildren.filter(({ id }) => id === to);

    for (const { service } of collector) {
      await service.send(event);
    }
  };
}

/**
 * Extracts the legacy options carried by an asynchronous machine.
 *
 * @template | {@linkcode AnyMachine} `M` - Machine type carrying `__legacy`.
 */
type AsyncLegacyOf<M> = M extends { __legacy: infer L extends SimpleMachineOptions2 }
  ? L
  : EmptyObject;

/**
 * Extracts the options plugins carried by an asynchronous machine.
 *
 * @template | {@linkcode AnyMachine} `M` - Machine type carrying `__plugins`.
 */
type AsyncPluginsOf<M> = M extends {
  __plugins: infer Ps extends readonly OptionsPlugin<any, any>[];
}
  ? Ps
  : [];

/**
 * Infers the interface {@linkcode AsyncInterpreter} type corresponding to a
 * given interface {@linkcode AnyMachine}.
 *
 * @template | {@linkcode AnyMachine} `M` - The machine type from which to infer
 * the interpreter type.
 *
 * @see -- type {@linkcode ConfigFrom}, -- type {@linkcode PrivateContextFrom}, -- type {@linkcode ContextFrom}, -- type {@linkcode EventsMapFrom}, -- type {@linkcode ActorsMapFrom}, -- type {@linkcode TagFrom}, -- type {@linkcode EventsFrom}, -- type {@linkcode AllPathsFrom}, -- type {@linkcode MachineOptionsFrom}
 */
export type AsyncInterpreterFrom<M extends AnyMachine> = AsyncInterpreter<
  M['__contract'],
  AsyncLegacyOf<M>,
  AsyncPluginsOf<M>
>;

/**
 * Creates and initializes a class {@linkcode AsyncInterpreter} instance for a given machine.
 *
 * @param _args - Machine instance and options parameters.
 *
 * @returns A newly created class {@linkcode AsyncInterpreter} instance.
 */
export const interpretAsync: AsyncInterpreter_F = (..._args) => {
  const [machine, args] = _args;
  const { mode, pContext, context } = _any(args);
  const out = new AsyncInterpreter(machine, mode);
  out._providePrivateContext(pContext);
  out._provideContext(context);
  return out as any;
};
