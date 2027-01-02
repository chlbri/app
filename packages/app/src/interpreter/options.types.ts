import type {
  Action2,
  Contract,
  ContractEventsOf,
  ContractOptionsOf,
  GuardConfig,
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

import type { SyncNodeConfig } from '../machine/types.types';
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
 * @deprecated There is a single runtime now: use {@linkcode CollectedService}.
 */
export type SyncCollectedService = CollectedService;

/**
 * Function type signature for performing an action.
 *
 * @param action - Action configuration type {@linkcode Action2}.
 */
export type PerformAction_F<Ct extends Contract = Contract> = (
  action: Action2<Ct>,
) => void;

/**
 * @deprecated There is a single runtime now: use {@linkcode PerformAction_F}.
 */
export type SyncPerformAction_F<Ct extends Contract = Contract> =
  PerformAction_F<Ct>;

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
 * @deprecated There is a single runtime now: use {@linkcode ToPredicateFn_F}.
 */
export type SyncToPredicate_F<Ct extends Contract = Contract> = ToPredicateFn_F<Ct>;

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
 * @deprecated There is a single runtime now: use
 * {@linkcode PerformPredicate_F}.
 */
export type SyncPerformPredicate_F<Ct extends Contract = Contract> =
  PerformPredicate_F<Ct>;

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
 * @deprecated There is a single runtime now: use
 * {@linkcode PerformTransition_F}.
 */
export type SyncPerformTransition_F = PerformTransition_F;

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
 * @deprecated There is a single runtime now: use
 * {@linkcode PerformTransitions_F}.
 */
export type SyncPerformTransitions_F = PerformTransitions_F;

/**
 * Function type signature for performing an always transition.
 *
 * @param always - Always transition configuration type {@linkcode AlwaysConfig}.
 *
 * @returns Target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type PerformAlway_F = (always: AlwaysConfig) => string | false | undefined;

/**
 * @deprecated There is a single runtime now: use {@linkcode PerformAlway_F}.
 */
export type SyncPerformAlway_F = PerformAlway_F;

/**
 * Internal event dispatcher function type.
 *
 * @template `Ct` - Contract of the machine.
 * @param event - Event instance of type {@linkcode ContractEventsOf}.
 *
 * @returns State node configuration type {@linkcode SyncNodeConfig} or `undefined`.
 */
export type _Send_F<Ct extends Contract = Contract> = (
  event: ContractEventsOf<Ct>,
) => SyncNodeConfig | undefined;

/**
 * @deprecated There is a single runtime now: use {@linkcode _Send_F}.
 */
export type _SyncSend_F<Ct extends Contract = Contract> = _Send_F<Ct>;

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

/**
 * @deprecated There is a single runtime now: use
 * {@linkcode InterpreterProvideMachineOptions_F}.
 */
export type SyncProvideMachineOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = InterpreterProvideMachineOptions_F<Ct, L>;

/**
 * @deprecated There is a single runtime now: use
 * {@linkcode InterpreterProvideMachineOptions_F}.
 */
export type AsyncProvideMachineOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = InterpreterProvideMachineOptions_F<Ct, L>;
