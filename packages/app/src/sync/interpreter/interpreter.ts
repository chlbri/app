import type {
  _ActionResult,
  AlwaysConfig,
  AnyMachineOptions,
  ChildConfig,
  ChildFunction2,
  Contract,
  ContractEventsOf,
  DelayedTransitions,
  EmitterConfig,
  EmitterFunction,
  EmptyO,
  EventArgObject,
  EventObject,
  FinallyConfig,
  PromiseConfig,
  TransitionConfig,
} from '@bemedev/app-contract';
import { _any, isDefined, switchV, toArray } from '@bemedev/app-contract/bemedev';
import { byKey2, merge2 } from '@bemedev/app-options/internal';
import type { AnyMachine } from '@bemedev/app-options/plugins';
import {
  AFTER_EVENT,
  ALWAYS_EVENT,
  transformEventArg,
} from '@bemedev/app-options/plugins/internal';
import { recompose } from '@bemedev/decompose';
import { createScheduler } from '@bemedev/scheduler/sync';
import equal from 'fast-deep-equal';

import {
  type ExecuteActivity_F,
  type ExtendedActionsParams,
  type InterpretArgs,
  type Mode,
} from '#common/interpreter';
import { DEFAULT_MAX_SELF_TRANSITIONS } from '#constants';
import { eventToType, type ExtractSender } from '#events';
import { type GuardConfig } from '#guards';
import { initialConfig, nextSV } from '#states';

import { CommonInterpreter } from '../../common/interpreter/interpreter';
import type {
  AddSubscriber_F,
  AnyInterpreter,
} from '../../common/interpreter/types';
import type { Machine } from '../machine/machine';
import type {
  _SyncSend_F,
  SyncPerformAction_F,
  SyncPerformPredicate_F,
  SyncPerformTransition_F,
  SyncPerformTransitions_F,
  SyncProvideMachineOptions_F,
} from './options.types';

/**
 * The class {@linkcode Interpreter} is responsible for interpreting and
 * managing the state of a machine. It runs a synchronous transition engine
 * (state/subscriber updates are immediate) together with actor-based async
 * work: promise actors, timers, activities, emitters and children.
 *
 * The class is parameterized by a contract: every member type is read from it
 * instead of being declared independently. The second parameter `L` is not part
 * of the contract: it accumulates the options of chained `provideOptions`
 * calls.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template | {@linkcode AnyMachineOptions} `L` - Accumulated options.
 */
export class Interpreter<
  const Ct extends Contract = Contract,
  const L extends AnyMachineOptions = EmptyO,
> extends CommonInterpreter<Ct> {
  /**
   * The type identifier for the interpreter.
   *
   * Kept as `'async'` for compatibility with existing consumers.
   */
  readonly TYPE = 'async' as const;

  /**
   * Access the inner class {@linkcode Machine} machine being interpreted.
   *
   * @returns The class {@linkcode Machine} instance.
   */
  get machine() {
    return super.machine as Machine<Ct, L>;
  }

  /**
   * Flag indicating whether the machine contains long-running operations.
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
   * Creates an instance of class {@linkcode SyncInterpreter}.
   *
   * @param machine - The machine instance of interface {@linkcode AnyMachine} to be interpreted.
   * @param mode - The execution mode of the interpreter, defaults to `'strict'`.
   */
  constructor(machine: AnyMachine<Ct>, mode: Mode = 'strict') {
    super(machine, mode);
    this.__initSchedulers();
    this.__performConfig(true);
  }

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
   * @see -- type {@linkcode SyncPerformAction_F}
   */
  protected __executeAction: SyncPerformAction_F<Ct> = action => {
    this.__setStatus('busy');
    this._iterate();
    const raw = (action as any)(this.__cloneState) as any;

    if (raw && typeof raw.then === 'function') {
      this._addWarning('Async actions are not supported; use a promise actor');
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
   * @see -- type {@linkcode SyncPerformPredicate_F}
   */
  private __performPredicate: SyncPerformPredicate_F<Ct> = predicate => {
    this._iterate();
    const out = predicate(this.__cloneState) as any;

    if (out && typeof out.then === 'function') {
      this._addWarning('Async guards are not supported; use a promise actor');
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
   * @see -- type {@linkcode SyncPerformPredicate_F}
   */
  private __executePredicate: SyncPerformPredicate_F<Ct> = predicate => {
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
    return guards
      .map(this.toPredicateFn)
      .filter(isDefined)
      .map(this.__executePredicate)
      .every(b => b);
  };

  /**
   * Performs a single state transition, executing exit, action, and entry callbacks.
   *
   * @param transition - The transition target string or configuration to perform.
   *
   * @returns The target state path string if the transition succeeded, or `false` if it failed.
   *
   * @see -- type {@linkcode SyncPerformTransition_F}
   */
  protected __performTransition: SyncPerformTransition_F = transition => {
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
   * @see -- type {@linkcode SyncPerformTransitions_F}
   */
  protected __performTransitions: SyncPerformTransitions_F = (...transitions) => {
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
                this.__performTransitions(...transitions);
              },
              error: payload => {
                const event = {
                  type: `${id}::error`,
                  payload,
                } satisfies EventObject;

                this.__changeEvent(_any(event));
                const transitions = toArray<TransitionConfig>(error);
                this.__performTransitions(...transitions);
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
    const nextState = structuredClone(this.__state);
    const check = !equal(previousState, nextState);
    if (check) this.__flush();
    this.__setStatus('working');
  };

  /**
   * Provides options for the interpreter in place and returns this instance.
   *
   * @param option - A function that provides options for the machine.
   *
   * @returns This interpreter instance with the provided options applied.
   */
  provideOptions: SyncProvideMachineOptions_F<Ct, L> = option => {
    super.provideOptions(option);
    return this as any;
  };

  /**
   * Alias of {@linkcode provideOptions}.
   *
   * @param option - A function that provides options for the machine.
   *
   * @returns This interpreter instance with the provided options applied.
   */
  provide = this.provideOptions;

  /**
   * Pre-processes an event send operation to compute state transition results.
   *
   * @param event - The event argument of type {@linkcode EventArgObject}.
   *
   * @returns The computed next state configuration, or `undefined` if unchanged.
   */
  protected __presend: _SyncSend_F<Ct> = event => {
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
   * Creates a curried sender function for the given event type.
   *
   * @template `T` - The event type string extending `ContractEventsOf<Ct>['type']`.
   *
   * @param type - The event type string.
   *
   * @returns A function that accepts payload data and sends the event.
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
   * Performs all self transitions and activities of this class {@linkcode SyncInterpreter} service.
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

    this.__flush();
    this.__selfTransitionsCounter = 0;
  };

  /**
   * Sends an event without precondition checking to the current class {@linkcode SyncInterpreter} service.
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

                this.__changeEvent(_any(event));
                const transitions = toArray<TransitionConfig>(on?.[type]);

                return this.__performTransitions(...transitions);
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
      this._addWarning(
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
  protected __collectedPromises: { from: string; id: string; generation: number }[] =
    [];

  /**
   * Monotonic counter used to give each started promise actor a unique
   * generation, so settlements of a previous entry are ignored after re-entry.
   */
  private __promiseGeneration = 0;

  /**
   * Starts promise actors of active states, prunes exited ones and binds
   * settlement handlers.
   */
  protected __collectPromises() {
    this.__collectedPromises = this.__collectedPromises.filter(({ from }) =>
      this.__isInsideValue(from),
    );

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
        this.__collectedPromises.push({ from, id: promise.id, generation });

        let raw: any;
        try {
          raw = src(this.__cloneState);
        } catch (error) {
          raw = Promise.reject(error);
        }

        Promise.resolve(raw).then(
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
    const current = this.__collectedPromises.some(
      entry =>
        entry.from === from &&
        entry.id === promise.id &&
        entry.generation === generation,
    );
    if (!current) return;
    if (!this.__isInsideValue(from)) return;
    if (this.__cannotPerform(from)) return;

    try {
      const event = _any({ type: `${promise.id}::${kind}`, payload }) as EventObject;
      this.__changeEvent(event as any);

      const transitions = toArray.typed((promise as any)[kind]);
      const target = this.__performTransitions(...(transitions as any));

      if (typeof target === 'string') {
        this.__performConfig(target);
        this._next();
      }

      this.__flush();
    } catch (error) {
      this._addWarning(`Promise (${promise.id}) settlement failed: ${error}`);
    }

    try {
      const finallyActivities = toArray.typed(promise.finally);
      this.__executeActivity(from, finallyActivities as any)();
    } catch (error) {
      this._addWarning(`Promise (${promise.id}) finally failed: ${error}`);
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

export { Interpreter as AsyncInterpreter, Interpreter as SyncInterpreter };
export type {
  Interpreter_F as AsyncInterpreter_F,
  InterpreterFrom as AsyncInterpreterFrom,
  Interpreter_F as SyncInterpreter_F,
  InterpreterFrom as SyncInterpreterFrom,
};
export const interpretSync = interpret;

/** @deprecated Use {@linkcode interpret}. */
export const interpretAsync = interpret;
