import type { Contract, State } from '@bemedev/app-contract';
import type { Dequal_F, SubscriberOptionsRenderers } from '@bemedev/app/types';

/**
 * Options for configuring the {@linkcode useState} hook and the `state` helper
 * returned by {@linkcode useService}.
 *
 * `throttle` and `debounce` are mutually exclusive and a value less than or
 * equal to `0` disables the strategy.
 *
 * Every type is derived from the contract of the service.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 *
 * @property selector - Optional selector function to project the state into a sub-state.
 * @property equals - Optional equality comparator function to compare previous and next selected state.
 * @property stateEquals - Optional equality comparator function to compare previous and next machine state before selection.
 * @property throttle - Optional maximum call interval in milliseconds.
 * @property debounce - Optional inactivity delay in milliseconds.
 */
export type UseStateOptions<Ct extends Contract = Contract, T = State<Ct>> = {
  selector?: (state: State<Ct>) => T;
  equals?: Dequal_F<T>;
  stateEquals?: Dequal_F<State<Ct>>;
} & SubscriberOptionsRenderers;

/**
 * A parameterless custom hook accepted by {@linkcode WrapperOptions}.
 *
 * Because it takes no argument, it can be executed inside the rendered
 * component and use any React hook without breaking the rules of hooks.
 */
export type WrapperHook = () => any;

/**
 * Options accepted by the render-prop helpers {@linkcode wrap} and
 * {@linkcode Wrapper}.
 *
 * Extends {@linkcode UseStateOptions} with a parameterless custom hook that is
 * executed inside the rendered component. Its return value is forwarded as the
 * second argument of the render function.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 *
 * @property hook - Optional parameterless custom hook. React hooks can be used
 * freely inside its body. It must be provided consistently across renders since
 * it is invoked as a hook.
 */
export type WrapperOptions<
  Ct extends Contract = Contract,
  T = State<Ct>,
> = UseStateOptions<Ct, T> & { hook?: WrapperHook };

/**
 * Options accepted by the render-prop helpers when a custom hook is provided.
 *
 * The render function then receives the hook return value as second argument.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 * @template `R` - Return type of the custom hook.
 *
 * @see -- type {@linkcode WrapperOptions}
 */
export type WrapperOptionsWithHook<
  Ct extends Contract = Contract,
  T = State<Ct>,
  R = any,
> = UseStateOptions<Ct, T> & { hook: () => R };

/**
 * Options accepted by the render-prop helpers when no custom hook is provided.
 *
 * The render function then only receives the selected state.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 *
 * @see -- type {@linkcode WrapperOptions}
 */
export type WrapperOptionsWithoutHook<
  Ct extends Contract = Contract,
  T = State<Ct>,
> = UseStateOptions<Ct, T> & { hook?: never };
