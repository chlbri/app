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
import { MergeOptions } from '@bemedev/app-options/plugins';
import { OptionsHelper_F } from '@bemedev/app-options/types';

import type { AnyInterpreter } from '#common/interpreter';

import type { SyncNodeConfig } from '../types.types';
import type { SyncInterpreter } from './interpreter';

/**
 * Structure representing a collected running service instance.
 */
export type SyncCollectedService = {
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
 * Function type signature for performing a synchronous action.
 *

 * @param action - Action configuration type {@linkcode Action2}.
 */
export type SyncPerformAction_F<Ct extends Contract = Contract> = (
  action: Action2<Ct>,
) => void;

/**
 * Function type signature for building a synchronous predicate guard.
 *

 * @param predicate - Guard configuration type {@linkcode GuardConfig}.
 *
 * @returns Predicate guard type {@linkcode PredicateS2}.
 */
export type SyncToPredicate_F<Ct extends Contract = Contract> = (
  predicate?: GuardConfig,
) => PredicateS2<Ct>;

/**
 * Function type signature for evaluating a synchronous predicate guard.
 *

 * @param predicate - Predicate guard type {@linkcode PredicateS3}.
 *
 * @returns Boolean result.
 */
export type SyncPerformPredicate_F<Ct extends Contract = Contract> = (
  predicate: PredicateS3<Ct>,
) => boolean;

/**
 * Function type signature for evaluating a synchronous transition.
 *
 * @param transition - Transition configuration type {@linkcode TransitionConfig}.
 *
 * @returns Target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type SyncPerformTransition_F = (
  transition: TransitionConfig,
) => string | false | undefined;

/**
 * Function type signature for evaluating multiple candidate synchronous transitions.
 *
 * @param transitions - Variadic transition configurations type {@linkcode TransitionConfig}.
 *
 * @returns Target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type SyncPerformTransitions_F = (
  ...transitions: TransitionConfig[]
) => string | false | undefined;

/**
 * Function type signature for performing an always transition synchronously.
 *
 * @param always - Always transition configuration type {@linkcode AlwaysConfig}.
 *
 * @returns Target state string, `undefined` when matched without a target, or `false` when no transition matched.
 */
export type SyncPerformAlway_F = (
  always: AlwaysConfig,
) => string | false | undefined;

/**
 * Internal synchronous event dispatcher function type.
 *
 * @template `E` - Event object type.
 * @param event - Event instance of type `E`.
 *
 * @returns Synchronous state node configuration type {@linkcode SyncNodeConfig} or `undefined`.
 */
export type _SyncSend_F<Ct extends Contract = Contract> = (
  event: ContractEventsOf<Ct>,
) => SyncNodeConfig | undefined;

/**
 * Function type signature for providing machine options to a synchronous
 * interpreter class {@linkcode SyncInterpreter}.
 *
 * The interpreter stays parameterized by the same contract, so the returned
 * instance exposes the contract options surface.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template `L` - Existing options type.
 */
export type SyncProvideMachineOptions_F<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = AnyMachineOptions,
> = <const T extends ContractOptionsOf<Ct>>(
  option: OptionsHelper_F<Ct, T, L>,
) => SyncInterpreter<Ct, MergeOptions<L, T>>;
