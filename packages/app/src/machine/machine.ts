import type {
  Action2,
  AnyMachineOptions,
  Contract,
  ContractActorsMapOf,
  ContractConfigOf,
  ContractContextOf,
  ContractEventsMapOf,
  ContractEventsOf,
  ContractOptionsOf,
  ContractPContextOf,
  ContractPathsOf,
  ContractTagsOf,
  DescriptionProps,
  EmptyO,
  EventListOf,
  PredicateS,
} from '@bemedev/app-contract';
import {
  byKey,
  commonT,
  extract,
  keysOf,
  partialCall,
  toArray,
} from '@bemedev/app-contract/bemedev';
import type { AllowedNames, NotUndefined } from '@bemedev/app-options/bemedev';
import { _unknown } from '@bemedev/app-options/bemedev';
import { constructEventsMap, createHelpers } from '@bemedev/app-options/internal';
import type { AnyMachine } from '@bemedev/app-options/plugins';
import { CreateOptions2_F } from '@bemedev/app-options/types';
import { decompose, type Decompose } from '@bemedev/decompose';

import { DEFAULT_DELIMITER } from '#constants';
import type { DelayFunction } from '#delays';
import { type DefinedValue } from '#guards';
import {
  flatMap,
  initialConfig,
  isAtomic,
  isCompound,
  nodeToValue,
  valueToNodeConfig,
  type FlatMapN,
  type State,
  type StateExtended,
  type StateP,
  type StatePextended,
  type StateValue,
} from '#states';

import type { ProvideOptions_F } from './options.types';
import type { CommonCreateMachine_F, CommonElements, GetIO_F } from './types';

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
> implements AnyMachine<Ct> {
  /**
   * The contract carried by this {@linkcode Machine}.
   */
  private readonly _contract: Ct;

  /**
   * The contract getter.
   *
   * @returns The contract object of type `Ct`.
   */
  get contract() {
    return this._contract;
  }

  /**
   * The machine configuration getter.
   *
   * @returns The configuration object owned by the contract.
   */
  get config() {
    return this._contract.config;
  }

  /**
   * Appends a description hierarchy to the machine contract.
   *
   * Calls are cumulative: existing token arrays receive the tail of the new
   * array, and missing tokens are created.
   *
   * @param props - Description hierarchy of every token category.
   *
   * @returns The machine itself.
   */
  describe = (props: DescriptionProps<Ct>) => {
    this._contract.describe(props);
    return this;
  };

  /**
   * Contract type marker.
   *
   * @remarks Used for typing purposes only.
   */
  declare readonly __contract: Ct;

  /**
   * Protected event name list.
   *
   * Includes custom event names plus the event names derived from actors
   * (emitters, children and promises), matching the runtime list.
   */
  protected readonly __eventsList: EventListOf<ContractEventsOf<Ct>>;

  /**
   * List of event name strings getter.
   *
   * @returns The array of event name strings built from the configuration.
   */
  get eventsList() {
    return this.__eventsList;
  }

  /**
   * Protected flat map representation of state nodes.
   */
  protected __flat: any;

  /**
   * The public accessor for the flat map representation of the configuration.
   *
   * @returns The flat map of state nodes.
   */
  get flat() {
    return this.__flat as FlatMapN<ContractConfigOf<Ct>, true>;
  }

  /**
   * Decomposed path mapping representation of the configuration.
   *
   * @returns The decomposed configuration object with `.` separators.
   */
  get decomposed() {
    return decompose(this.config as any, { sep: '.', start: false, object: 'both' });
  }

  /**
   * @deprecated
   *
   * This property provides the decomposed state for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The decomposed state as a type.
   */
  get __decomposedState() {
    return _unknown<
      Decompose<State<Ct>, { sep: '.'; start: false; object: 'both' }>
    >();
  }

  /**
   * Public accessor for the events map for this {@linkcode Machine}.
   *
   * @returns The events map as a type.
   */
  get eventsMap() {
    return _unknown<ContractEventsMapOf<Ct>>();
  }

  /**
   * Public accessor for the actors map for this {@linkcode Machine}.
   *
   * @returns The actors configuration map as a type.
   */
  get actorsMap() {
    return _unknown<ContractActorsMapOf<Ct>>();
  }

  /**
   * @deprecated
   *
   * This property provides the events map for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The event object type.
   */
  get __events() {
    return _unknown<ContractEventsOf<Ct>>();
  }

  /**
   * @deprecated Use the action function type.
   *
   * @returns The action function type of the machine.
   */
  get __actionFn() {
    return _unknown<Action2<Ct>>();
  }

  /**
   * @deprecated
   *
   * This property provides any action key for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The union of registered action keys.
   */
  get __actionKey() {
    return this._typingsByKey('actions');
  }

  /**
   * @deprecated
   *
   * This property provides the action parameters of action function for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The action function parameters as a type.
   */
  get __actionParams() {
    return _unknown<{
      pContext: ContractPContextOf<Ct>;
      context: ContractContextOf<Ct>;
      map: ContractEventsMapOf<Ct>;
    }>();
  }

  /**
   * @deprecated
   *
   * This property provides the state for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The state as a type.
   */
  get __state() {
    return _unknown<State<Ct>>();
  }

  /**
   * @deprecated
   *
   * This property provides the state extended for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The extended state as a type.
   */
  get __stateExtended() {
    return _unknown<StateExtended<Ct>>();
  }

  /**
   * @deprecated
   *
   * This property provides the state payload for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The state payload as a type.
   */
  get __stateP() {
    return _unknown<StateP<Ct>>();
  }

  /**
   * @deprecated
   *
   * This property provides the extended state payload for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The extended state payload as a type.
   */
  get __statePextended() {
    return _unknown<StatePextended<Ct>>();
  }

  /**
   * Internal helper to extract typing key names.
   *
   * @template `K` - Key of a machine member holding a typed map.
   *
   * @param key - The machine member name whose keys are extracted.
   *
   * @returns The union of key names of the selected member.
   */
  private _typingsByKey = <
    K extends AllowedNames<AnyMachine<Ct>, object | undefined>,
  >(
    key: K,
  ) => {
    const _this = commonT.dynamic(this);
    const out1 = byKey(_this, key);
    const out2 = extract(out1, {} as object);
    const out3 = keysOf.union(out2);

    return out3;
  };

  /**
   * @deprecated
   *
   * This property provides any guard key for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The union of registered guard keys.
   */
  get __guardKey() {
    return this._typingsByKey('guards');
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
   * @deprecated
   *
   * This property provides any delay key for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The union of registered delay keys.
   */
  get __delayKey() {
    return this._typingsByKey('delays');
  }

  /**
   * @deprecated
   *
   * This property provides the delay function for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The delay function type.
   */
  get __delay() {
    return _unknown<DelayFunction<Ct>>();
  }

  /**
   * @deprecated
   *
   * This property provides any {@linkcode DefinedValue} for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns A defined value of the private or public context.
   */
  get __definedValue() {
    return _unknown<DefinedValue<Ct>>();
  }

  /**
   * @deprecated
   *
   * This property provides any child key for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns The union of registered child actor keys.
   */
  get __childKey() {
    return this._typingsByKey('children');
  }

  /**
   * @deprecated
   *
   * Return this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns This machine instance as a type.
   */
  get __machine() {
    return _unknown<this>();
  }

  /**
   * Internal state tag string marker getter.
   *
   * @returns The state tag string type.
   */
  get __tag() {
    return _unknown<ContractTagsOf<Ct>>();
  }

  /**
   * Private actions map store.
   */
  private _actions?: ContractOptionsOf<Ct>['actions'];

  /**
   * Private guards map store.
   */
  private _guards?: ContractOptionsOf<Ct>['guards'];

  /**
   * Private delays map store.
   */
  private _delays?: ContractOptionsOf<Ct>['delays'];

  /**
   * Private actors map store.
   */
  private _actors?: ContractOptionsOf<Ct>['actors'];

  /**
   * Private plugins record store.
   */
  private _plugins: L['plugins'] = {};

  /**
   * Context for this {@linkcode Machine}.
   */
  protected __context!: ContractContextOf<Ct>;

  /**
   * Private context for this {@linkcode Machine}.
   */
  protected __pContext!: ContractPContextOf<Ct>;

  /**
   * Private tags array store.
   */
  private _tags: ContractTagsOf<Ct>[];

  /**
   * Array of state tag strings defined on this machine.
   *
   * @returns The array of tag strings collected from the flat map.
   */
  get tags() {
    return this._tags;
  }

  /**
   * Private initial keys store.
   */
  private _initialKeys: string[] = [];

  /**
   * Private initial node config store.
   */
  private _initialConfig: any;

  /**
   * Private method to resolve initial state node keys.
   */
  private _getInitialKeys = () => {
    const entries = Object.entries<any>(this.__flat);
    entries.forEach(([key, { initial }]) => {
      const check1 = initial !== undefined;
      if (check1) {
        const toPush = `${key}${DEFAULT_DELIMITER}${initial}`;
        this._initialKeys.push(toPush);
      }
    });
  };

  /**
   * Creates an instance of class {@linkcode Machine}.
   *
   * @param contract - The contract carrying the machine configuration.
   *
   * @remarks
   * This constructor initializes the machine from its contract. It flattens the
   * configuration and prepares it for further operations ({@linkcode flat}).
   */
  constructor(contract: Ct) {
    this._contract = contract;
    this.__flat = flatMap.low(this.config as any, true);

    this._tags = Object.values<any>(this.__flat)
      .map(({ tags }) => toArray.typed(tags))
      .filter(Boolean)
      .flat() as any;
    this._initialConfig = initialConfig(this.config as any);
    this._getInitialKeys();
    this.__eventsList = constructEventsMap(this.config as any) as any;
    this.longRuns = (this.config as any).__longRuns === true;
  }

  /**
   * Flag indicating whether promise actor sources run without the default
   * timeout limit (`__longRuns: true`).
   */
  readonly longRuns: boolean;

  /**
   * Accumulated options type marker.
   *
   * @remarks Used for typing purposes only.
   */
  declare readonly __legacy: L;

  /**
   * The accessor of context for this {@linkcode Machine}.
   *
   * @returns The current public context object of type `Tc`.
   */
  get context() {
    return this.__context;
  }

  /**
   * The accessor of private context for this {@linkcode Machine}.
   *
   * @returns The current private context object of type `Pc`.
   */
  get pContext() {
    return this.__pContext;
  }

  /**
   * Registered actions map getter.
   *
   * @returns The merged actions map, or `undefined` when none are registered.
   */
  get actions() {
    return this._actions;
  }

  /**
   * Registered guards map getter.
   *
   * @returns The merged guards map, or `undefined` when none are registered.
   */
  get guards() {
    return this._guards;
  }

  /**
   * Registered delays map getter.
   *
   * @returns The merged delays map, or `undefined` when none are registered.
   */
  get delays() {
    return this._delays;
  }

  /**
   * Registered child actors map getter.
   *
   * @returns The children map, or `undefined` when no child is registered.
   */
  get children() {
    return this._actors?.children;
  }

  /**
   * Registered emitters map getter.
   *
   * @returns The emitters map, or `undefined` when no emitter is registered.
   */
  get emitters() {
    return this._actors?.emitters;
  }

  /**
   * Registered promise actors map getter.
   *
   * @returns The promises map, or `undefined` when no promise is registered.
   */
  get promises() {
    return this._actors?.promises;
  }

  /**
   * Registered plugins record getter.
   *
   * @returns The merged plugins record, or `undefined` when none are registered.
   */
  get plugins() {
    return this._plugins;
  }

  /**
   * @deprecated
   *
   * This property provides all possible paths for this {@linkcode Machine} as a type.
   *
   * @remarks Used for typing purposes only.
   *
   * @returns All possible state paths as a type.
   */
  get __allPaths() {
    return _unknown<ContractPathsOf<Ct>>();
  }

  /**
   * Checks if a target path is an initial state node.
   *
   * @param target - State node target path.
   *
   * @returns `true` if target is an initial node, `false` otherwise.
   */
  isInitial = (target: string) => {
    return this._initialKeys.includes(target);
  };

  /**
   * Recursively retrieves parent node from initial state target.
   *
   * @param target - Initial target state path.
   *
   * @returns Parent node configuration object.
   */
  retrieveParentFromInitial = (target: string): any => {
    const check1 = this.isInitial(target);
    const flat: any = this.__flat;
    if (check1) {
      const parent = target.substring(0, target.lastIndexOf(DEFAULT_DELIMITER));
      const check2 = this.isInitial(parent);

      if (check2) return this.retrieveParentFromInitial.bind(this)(parent);
      return flat[parent];
    }
    return flat[target];
  };

  /**
   * Internal helper method to merge actions into machine options.
   *
   * @param actions - Actions map to merge into the current store.
   *
   * @returns The updated actions map.
   */
  private _addActions = (actions?: ContractOptionsOf<Ct>['actions']) =>
    (this._actions = { ...this._actions, ...actions });

  /**
   * Internal helper method to merge guards into machine options.
   *
   * @param guards - Guards map to merge into the current store.
   *
   * @returns The updated guards map.
   */
  private _addGuards = (guards?: ContractOptionsOf<Ct>['guards']) =>
    (this._guards = { ...this._guards, ...guards });

  /**
   * Internal helper method to merge delays into machine options.
   *
   * @param delays - Delays map to merge into the current store.
   *
   * @returns The updated delays map.
   */
  private _addDelays = (delays?: ContractOptionsOf<Ct>['delays']) =>
    (this._delays = { ...this._delays, ...delays });

  /**
   * Internal helper method to merge child actors into machine options.
   *
   * @param children - Children map to merge into the actor store.
   *
   * @returns The updated actors store.
   */
  private _addChildren = (
    children?: NotUndefined<ContractOptionsOf<Ct>['actors']>['children'],
  ) =>
    (this._actors = {
      ...this._actors,
      children: { ...this._actors?.children, ...children },
    });

  /**
   * Internal helper method to merge emitters into machine options.
   *
   * @param emitters - Emitters map to merge into the actor store.
   *
   * @returns The updated actors store.
   */
  private _addEmitters = (
    emitters?: NotUndefined<ContractOptionsOf<Ct>['actors']>['emitters'],
  ) =>
    (this._actors = {
      ...this._actors,
      emitters: { ...this._actors?.emitters, ...emitters },
    } as any);

  /**
   * Internal helper method to merge promise actors into machine options.
   *
   * @param promises - Promises map to merge into the actor store.
   *
   * @returns The updated actors store.
   */
  private _addPromises = (
    promises?: NotUndefined<ContractOptionsOf<Ct>['actors']>['promises'],
  ) =>
    (this._actors = {
      ...this._actors,
      promises: { ...this._actors?.promises, ...promises },
    } as any);

  /**
   * Internal helper method to merge plugins into machine options.
   *
   * @param plugins - Plugins record to merge into the current store.
   *
   * @returns The updated plugins record.
   */
  private _addPlugins = (plugins?: ContractOptionsOf<Ct>['plugins']) =>
    (this._plugins = { ...this._plugins, ...plugins });

  /**
   * Create options for the machine.
   *
   * @param helper - A function that provides options for the machine.
   * Options can include actions, guards, delays, promises, and child machines.
   *
   * @returns Option object for machine customization.
   */
  createOptions: CreateOptions2_F<Ct, L> = helper => {
    const _legacy = Object.freeze({
      actions: this._actions,
      guards: this._guards,
      delays: this._delays,
      actors: this._actors,
      plugins: this._plugins,
    }) as any;

    const helpers = createHelpers(this.contract) as any;
    return helper(helpers, { _legacy });
  };

  /**
   * Machine type identifier string.
   *
   * Kept as `'async'` for compatibility with existing consumers.
   */
  readonly TYPE = 'async' as const;

  /**
   * Provides options for the machine.
   *
   * @param helper - A function that provides options for the machine.
   * Options can include actions, guards, delays, promises, and child machines.
   */
  /**
   * Applies options to this machine and registers their elements.
   *
   * @param helper - A function that provides options for the machine.
   * Options can include actions, guards, delays, promises, and child machines.
   *
   * @returns The options produced by the helper.
   */
  protected _addOptions: CreateOptions2_F<Ct, L> = helper => {
    const out = this.createOptions(helper);

    this._addActions(out?.actions);
    this._addGuards(out?.guards);
    this._addDelays(out?.delays);
    this._addChildren(out?.actors?.children);
    this._addEmitters(out?.actors?.emitters);
    this._addPromises(out?.actors?.promises);
    this._addPlugins(out?.plugins);

    return out;
  };

  /**
   * Renews the machine with current configuration.
   *
   * @returns A new instance of this class {@linkcode Machine}.
   */
  protected __renew = (): this => {
    const { pContext, context, guards, actions, delays, actors, plugins } =
      this.__elements;

    const out = new Machine<Ct, L>(this.contract);

    out.__pContext = structuredClone(pContext);
    out.__context = structuredClone(context);

    out._addOptions(() => ({ guards, actions, delays, actors, plugins }) as any);

    return out as any;
  };

  /**
   * Returns a new instance from this {@linkcode Machine} with all its elements.
   *
   * @returns A renewed machine instance holding the same configuration and options.
   */
  get renew() {
    const out = this.__renew();
    return out;
  }

  /**
   * Provides options for the machine.
   *
   * @param helper - A function that provides options for the machine.
   * Options can include actions, guards, delays, promises, and child machines.
   *
   * @returns A new instance of the machine with the provided options applied.
   */
  provideOptions: ProvideOptions_F<Ct, L> = helper => {
    const out = this.renew;
    out._addOptions(helper);
    return out as any;
  };

  /**
   * Alias of {@linkcode provideOptions}.
   *
   * @param helper - A function that provides options for the machine.
   *
   * @returns A new instance of the machine with the provided options applied.
   */
  provide: ProvideOptions_F<Ct, L> = helper => {
    return this.provideOptions(helper) as any;
  };

  /**
   * Get all meaningful elements of the machine.
   *
   * Getters stay cheap: the configuration and contexts are returned by
   * reference. Callers needing isolation clone them explicitly (see
   * {@linkcode Machine.__renew}).
   *
   * @returns The configuration along with contexts and registered options.
   */
  protected get __elements(): CommonElements<Ct> {
    const config = this.config;
    const pContext = this.__pContext;
    const context = this.__context;
    const actions = this._actions;
    const guards = this._guards;
    const delays = this._delays;
    const actors = this._actors;
    const plugins = this._plugins;

    return { config, pContext, context, actions, guards, delays, actors, plugins };
  }

  /**
   * Sets the private context `pContext` for this machine.
   *
   * @param pContext - Private context value.
   */
  addPrivateContext = (pContext: ContractPContextOf<Ct>) => {
    this.__pContext = pContext;
  };

  /**
   * Sets the context `context` for this machine.
   *
   * @param context - Internal context value.
   */
  addContext = (context: ContractContextOf<Ct>) => {
    this.__context = context;
  };

  /**
   * Converts a {@linkcode StateValue} to a node configuration.
   *
   * @param from - The {@linkcode StateValue} to convert.
   *
   * @returns The converted node configuration.
   *
   * @see {@linkcode valueToNodeConfig}
   */
  valueToConfig = (from: StateValue) => {
    return valueToNodeConfig(this.config as any, from);
  };

  /**
   * The accessor of the initial node config of this {@linkcode Machine}.
   *
   * @returns The initial node configuration object.
   */
  get initialConfig() {
    return this._initialConfig;
  }

  /**
   * The accessor of the initial {@linkcode StateValue} of this {@linkcode Machine}.
   *
   * @returns The initial state value computed from the initial configuration.
   *
   * @see {@linkcode nodeToValue}
   */
  get initialValue() {
    return nodeToValue(this._initialConfig as any);
  }

  /**
   * Alias of {@linkcode valueToConfig} method.
   */
  toNode = this.valueToConfig;

  /**
   * Machine options object getter containing actions, guards, delays, and actors.
   *
   * @returns The machine options object of type `Mo`.
   */
  get options() {
    const guards = this._guards;
    const actions = this._actions;
    const delays = this._delays;
    const actors = this._actors;
    const plugins = this._plugins;

    const out = _unknown<ContractOptionsOf<Ct>>({
      guards,
      actions,
      delays,
      actors,
      plugins,
    });

    return out;
  }
}

/**
 * @deprecated Use {@linkcode Machine}.
 */
export type CommonMachine<
  Ct extends Contract = Contract,
  L extends AnyMachineOptions = EmptyO,
> = Machine<Ct, L>;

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

/**
 * Helper to retrieve entry or exit actions from a node.
 *
 * @param key - Node property to read, either `entry` or `exit`.
 * @param node - Node configuration to inspect.
 *
 * @returns The collected actions of the requested key, including those of the
 * nested initial states.
 *
 * @see -- type {@linkcode GetIO_F}, {@linkcode isAtomic}, {@linkcode isCompound}
 */
const getIO: GetIO_F = (key, node) => {
  if (!node) return [];
  const out = toArray.typed(node?.[key]);

  if (isAtomic(node)) return out;
  const states = node.states;

  if (isCompound(node)) {
    const initial = states[node.initial];

    out.push(...getIO(key, initial));
  }

  return out;
};

/**
 * Retrieves all entry actions from a node.
 *
 * @returns The collected entry actions of the node and its initial states.
 */
export const getEntries = partialCall.paramArray(getIO, 'entry');

/**
 * Retrieves all exit actions from a node.
 *
 * @returns The collected exit actions of the node and its initial states.
 */
export const getExits = partialCall.paramArray(getIO, 'exit');
