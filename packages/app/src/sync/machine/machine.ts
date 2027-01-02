import type {
  Action2,
  AnyMachineOptions,
  Contract,
  ContractConfigOf,
  EmptyO,
  PredicateS,
} from '@bemedev/app-contract';
import { _unknown } from '@bemedev/app-contract/bemedev';

import type { CommonCreateMachine_F } from '#common/machine';
import type { DelayFunction } from '#delays';
import type { FlatMapN } from '#states';

import { CommonMachine } from '../../common/machine';
import type { SyncProvideOptions_F } from './options.types';

/**
 * A class representing a state machine.
 *
 * There is a single runtime: a synchronous transition engine plus actor-based
 * async work (promise actors, timers, emitters and children).
 *
 * The class is parameterized by a contract: every member type is read from it
 * instead of being declared independently. The second parameter `L` is not part
 * of the contract: it accumulates the options of chained `provideOptions`
 * calls.
 *
 * @template | {@linkcode Contract} `Ct` - Contract describing the machine.
 * @template | {@linkcode AnyMachineOptions} `L` - Accumulated options.
 */
export class Machine<
  const Ct extends Contract = Contract,
  const L extends AnyMachineOptions = EmptyO,
> extends CommonMachine<Ct, L> {
  /**
   * Machine type identifier string.
   *
   * Kept as `'async'` for compatibility with existing consumers.
   */
  readonly TYPE = 'async' as const;

  /**
   * Flag indicating whether the machine contains long-running operations.
   */
  readonly longRuns: boolean;

  /**
   * Accumulated options type marker.
   *
   * @remarks Used for typing purposes only.
   */
  declare readonly __legacy: L;

  /**
   * @deprecated Use the action function type.
   *
   * @returns The action function type of the machine.
   */
  get __actionFn() {
    return _unknown<Action2<Ct>>();
  }

  /**
   * The public accessor for the flat map representation of the configuration.
   *
   * @returns The flat map of state nodes.
   */
  get flat() {
    return this.__flat as FlatMapN<ContractConfigOf<Ct>, true>;
  }

  /**
   * @deprecated Use the predicate function type.
   *
   * @returns The predicate function type of the machine.
   */
  get __predicate() {
    return _unknown<PredicateS<Ct>>();
  }

  /**
   * @deprecated Use the delay function type.
   *
   * @returns The delay function type of the machine.
   */
  get __delay() {
    return _unknown<DelayFunction<Ct>>();
  }

  // #region Providers

  /**
   * Provides options for the machine.
   *
   * @param helper - A function that provides options for the machine.
   *
   * @returns A new instance of the machine with the provided options applied.
   */
  provideOptions: SyncProvideOptions_F<Ct, L> = helper =>
    super.provideOptions(helper);

  /**
   * Alias of {@linkcode provideOptions}.
   *
   * @param helper - A function that provides options for the machine.
   *
   * @returns A new instance of the machine with the provided options applied.
   */
  provide: SyncProvideOptions_F<Ct, L> = helper => {
    return this.provideOptions(helper) as any;
  };

  // #endregion

  /**
   * Renews the machine with current configuration.
   *
   * @returns A new instance of this class {@linkcode Machine}.
   */
  protected __renew = (): this => {
    const { pContext, context, guards, actions, delays, actors, plugins } =
      this.__elements;

    const out = new Machine<Ct, L>(this.contract);

    out.__pContext = pContext;
    out.__context = context;

    out._addOptions(() => ({ guards, actions, delays, actors, plugins }) as any);

    return out as any;
  };

  /**
   * Creates an instance of class {@linkcode Machine}.
   *
   * @param contract - Contract carrying the machine configuration.
   */
  constructor(contract: Ct) {
    super(contract);
    this.longRuns = (this.config as any).__longRuns === true;
  }
}

export { Machine as AsyncMachine, Machine as SyncMachine };

/**
 * Creates a new state machine instance.
 *
 * @param contract - Contract carrying the machine configuration.
 *
 * @returns Instance of class {@linkcode Machine}.
 */
export const createMachineInstance: CommonCreateMachine_F = contract => {
  return new Machine(contract);
};

/**
 * @deprecated Use {@linkcode createMachineInstance}.
 */
export const createSyncMachine = createMachineInstance;

/**
 * @deprecated Use {@linkcode createMachineInstance}.
 */
export const createAsyncMachine = createMachineInstance;
