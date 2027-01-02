import type {
  Action2,
  Contract,
  ContractEventsOf,
  ContractOptionsOf,
  GuardConfig,
  NodeConfig2,
  PredicateS2,
  PredicateS3,
} from '@bemedev/app-contract';
import type {
  AlwaysConfig,
  AnyMachineOptions,
  TransitionConfig,
} from '@bemedev/app-contract/internal';
import type { MergeOptions } from '@bemedev/app-options/plugins';
import type { OptionsHelper_F } from '@bemedev/app-options/types';

import type { Interpreter } from './interpreter';
import type { AnyInterpreter } from './types';

/**
 * Structure representing a collected running service instance.
 */
export type CollectedService = {
  /**
   * Origin state identifier string.
   */
  from: string;
  /**
   * Running service instance of type {@linkcode AnyInterpreter}.
   */
  service: AnyInterpreter;
  /**
   * Unique service string identifier.
   */
  id: string;
};

/**
 * Function type signature for performing an action.
 *
 * @param action - Action configuration type {@linkcode Action2}.
 */
export type PerformAction_F<Ct extends Contract = Contract> = (
  action: Action2<Ct>,
) => void;

/**
 * Function type signature for building a predicate guard.
 *
 * @param predicate - Guard configuration type {@linkcode GuardConfig}.
 *
 * @returns Predicate guard type {@linkcode PredicateS2}.
 */
export type ToPredicateFn_F<Ct extends Contract = Contract> = (
  predicate?: GuardConfig,
) => PredicateS2<Ct>;

/**
 * Function type signature for evaluating a predicate guard.
 *
 * @param predicate - Predicate guard type {@linkcode PredicateS3}.
 *
 * @returns Boolean result.
 */
export type PerformPredicate_F<Ct extends Contract = Contract> = (
  predicate: PredicateS3<Ct>,
) => boolean;

/**
 * Function type signature for evaluating a transition.
 *
 * @param transition - Transition configuration type {@linkcode TransitionConfig}.
 *
 * @returns Target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type PerformTransition_F = (
  transition: TransitionConfig,
) => string | false | undefined;

/**
 * Function type signature for evaluating multiple candidate transitions.
 *
 * @param transitions - Variadic transition configurations type {@linkcode TransitionConfig}.
 *
 * @returns Target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type PerformTransitions_F = (
  ...transitions: TransitionConfig[]
) => string | false | undefined;

/**
 * Function type signature for performing an always transition.
 *
 * @param always - Always transition configuration type {@linkcode AlwaysConfig}.
 *
 * @returns Target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type PerformAlway_F = (always: AlwaysConfig) => string | false | undefined;

/**
 * Internal event dispatcher function type.
 *
 * @template `Ct` - Contract of the machine.
 * @param event - Event instance of type {@linkcode ContractEventsOf}.
 *
 * @returns State node configuration type {@linkcode NodeConfig2} or `undefined`.
 */
export type _Send_F<Ct extends Contract = Contract> = (
  event: ContractEventsOf<Ct>,
) => NodeConfig2 | undefined;

/**
 * Function type signature for providing machine options to an interpreter
 * class {@linkcode Interpreter}.
 *
 * The interpreter stays parameterized by the same contract, so the returned
 * instance exposes the contract options surface.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type InterpreterProvideMachineOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = <const T extends ContractOptionsOf<Ct>>(
  option: OptionsHelper_F<Ct, T, L>,
) => Interpreter<Ct, MergeOptions<L, T>>;
