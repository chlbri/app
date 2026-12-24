import type {
  Action2,
  ActionResult,
  AlwaysConfig,
  AnyMachineOptions,
  Contract,
  ContractEventsOf,
  ContractOptionsOf,
  DelayedTransitions,
  EmptyObject,
  MaybePromise2,
  NodeConfig2,
  PredicateS3,
  TransitionConfig,
} from '@bemedev/app-contract';
import type { AnyMachine, MergeOptions } from '@bemedev/app-options/plugins';
import type { OptionsHelper_F } from '@bemedev/app-options/types';

import type { InterpretArgs } from '#common/interpreter';

import type { AsyncInterpreter, AsyncInterpreterFrom } from './interpreter';

/**
 * Factory function signature for instantiating an async interpreter class {@linkcode AsyncInterpreterFrom}.
 *
 * @template `M` - Machine type extending interface {@linkcode AnyMachine}.
 * @param args - Interpreter initialization arguments.
 *
 * @returns Instance of class {@linkcode AsyncInterpreterFrom}.
 */
export type AsyncInterpreter_F = <M extends AnyMachine>(
  ...args: InterpretArgs<M>
) => AsyncInterpreterFrom<M>;

/**
 * Function type signature for performing an action later asynchronously.
 *

 * @param action - Action type {@linkcode Action2}.
 *
 * @returns Promise resolving to the action result type {@linkcode ActionResult}.
 */
export type AsyncPerformActionLater_F<Ct extends Contract = Contract> = (
  action: Action2<Ct>,
) => Promise<ActionResult<Ct>>;

/**
 * Function type signature for performing an async action immediately.
 *

 * @param from - Origin state identifier string or `false`.
 * @param action - Action type {@linkcode Action2}.
 *
 * @returns Promise resolving to `void`.
 */
export type AsyncPerformAction_F<Ct extends Contract = Contract> = (
  from: string | false,
  action: Action2<Ct>,
) => Promise<void>;

/**
 * Function type signature for evaluating an async predicate guard.
 *

 * @param predicate - Predicate guard type {@linkcode PredicateS3}.
 *
 * @returns Promise or boolean result.
 */
export type AsyncPerformPredicate_F<Ct extends Contract = Contract> = (
  predicate: PredicateS3<Ct>,
) => MaybePromise2<Ct, boolean>;

/**
 * Function type signature for performing an after delay transition asynchronously.
 *
 * @param from - Origin state identifier string.
 * @param after - Delayed transitions configuration type {@linkcode DelayedTransitions}.
 *
 * @returns Promise returning target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type AsyncPerformAfter_F = (
  from: string,
  after: DelayedTransitions,
) => (() => Promise<string | false | undefined>) | undefined;

/**
 * Function type signature for performing an always transition asynchronously.
 *
 * @param from - Origin state identifier string.
 * @param always - Always transition configuration type {@linkcode AlwaysConfig}.
 *
 * @returns Promise resolving to target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type AsyncPerformAlway_F = (
  from: string,
  always: AlwaysConfig,
) => Promise<string | false | undefined>;

/**
 * Collected async transition handlers structure.
 */
export type AsyncCollected0 = {
  /**
   * After transition handler callback.
   */
  after?: (() => Promise<string | false | undefined>) | undefined;
  /**
   * Always transition handler callback.
   */
  always?: () => Promise<string | false | undefined>;
};

/**
 * Function type signature for evaluating a single transition asynchronously.
 *
 * @param from - Origin state string or `false`.
 * @param transition - Transition configuration type {@linkcode TransitionConfig}.
 *
 * @returns Promise resolving to target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type AsyncPerformTransition_F = (
  from: string | false,
  transition: TransitionConfig,
) => Promise<string | false | undefined>;

/**
 * Function type signature for evaluating multiple candidate transitions asynchronously.
 *
 * @param from - Origin state string or `false`.
 * @param transitions - Variadic transition configurations type {@linkcode TransitionConfig}.
 *
 * @returns Promise resolving to target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type AsyncPerformTransitions_F = (
  from: string | false,
  ...transitions: TransitionConfig[]
) => Promise<string | false | undefined>;

/**
 * Internal async event dispatcher function type.
 *
 * @template `E` - Event object type.
 * @param event - Event instance of type `E`.
 *
 * @returns Promise resolving to state node configuration type {@linkcode NodeConfig2} or `undefined`.
 */
export type _AsyncSend_F<Ct extends Contract = Contract> = (
  event: ContractEventsOf<Ct>,
) => Promise<NodeConfig2 | undefined>;

/**
 * Function type signature for providing machine options to an async interpreter
 * class {@linkcode AsyncInterpreter}.Ø
 *
 * The interpreter stays parameterized by the same contract, so the returned
 * instance exposes the contract options surface.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type AsyncProvideMachineOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = EmptyObject,
> = <const T extends ContractOptionsOf<Ct>>(
  option: OptionsHelper_F<Ct, T, L>,
) => AsyncInterpreter<Ct, MergeOptions<L, T>>;
