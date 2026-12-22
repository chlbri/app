import { State } from '@bemedev/app-contract/internal';
import { Contract } from '@bemedev/app-contract/types';
import { AddSubscriber_F, Dequal_F, SubscriberOptions } from '@bemedev/app/types';
import { deepEqual } from '@bemedev/app/utils';
import { useEffect } from 'react';

/**
 * Options configuring the {@linkcode effect} hook.
 *
 * Every type is derived from the return type `T` of the selector.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Return type of the selector, defaults to
 * -- type {@linkcode State}`<Ct>`.
 *
 * @property equals - Optional equality comparator of type {@linkcode Dequal_F}
 * comparing selected values.
 * @property stateEquals - Optional equality comparator of type
 * {@linkcode Dequal_F} comparing raw machine states before selection.
 * @property throttle - Optional maximum call interval in milliseconds.
 * @property debounce - Optional inactivity delay in milliseconds.
 * @property hook - Optional parameterless custom hook executed when its
 * reference changes.
 */
export type EffectOptions<Ct extends Contract = Contract, T = State<Ct>> = {
  equals?: Dequal_F<T>;
  stateEquals?: Dequal_F<State<Ct>>;
  hook?: () => any;
} & (
  | {
      /**
       * Maximum delay, in milliseconds, between two subscriber calls.
       */
      throttle?: number;
      /**
       * Forbidden when `throttle` is used.
       */
      debounce?: never;
    }
  | {
      /**
       * Delay, in milliseconds, of inactivity before calling the subscriber.
       */
      debounce?: number;
      /**
       * Forbidden when `debounce` is used.
       */
      throttle?: never;
    }
);

/**
 * Subscribes a callback to a service through React effects.
 *
 * The selector projects the raw machine state into a value of type `T`. Both
 * `fn` and `options.equals` depend on that return type. The projected value is
 * compared with `equals` (defaults to {@linkcode deepEqual}) so `fn` only runs
 * when the selected value changes. When provided, `stateEquals` compares raw
 * machine states before selection. Existing subscribers receive the initial
 * state once when the service starts for the first time. The `hook` option runs
 * on every change of its reference. Both effects clean up their subscription
 * when the component unmounts.
 *
 * Every type is derived from the contract of the service.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Return type of the selector, defaults to
 * -- type {@linkcode State}`<Ct>`.
 *
 * @param service - The service containing state and subscribe method.
 * @param service.subscribe - Subscription handler function of type
 * {@linkcode AddSubscriber_F}.
 * @param service.state - Current state derived from the contract.
 * @param selector - Selector projecting the state into a value of type `T`.
 * @param fn - Callback invoked with each accepted selected value of type `T`.
 * @param options - Optional configuration of type {@linkcode EffectOptions}.
 * @param options.equals - Optional equality comparator used on the selected
 * values.
 * @param options.stateEquals - Optional equality comparator used on raw machine
 * states before selection.
 * @param options.throttle - Optional maximum call interval in milliseconds.
 * @param options.debounce - Optional inactivity delay in milliseconds.
 * @param options.hook - Optional parameterless custom hook executed when its
 * reference changes.
 *
 * @returns Nothing.
 */
export const effect = <const Ct extends Contract = Contract, T = State<Ct>>(
  service: { subscribe: AddSubscriber_F<Ct>; state: State<Ct> },
  selector: (state: State<Ct>) => T,
  fn: (value: T) => void,
  options?: EffectOptions<Ct, T>,
) => {
  const {
    equals = deepEqual,
    stateEquals,
    throttle,
    debounce,
    hook,
  } = options ?? {};

  useEffect(() => {
    const subscriber = (state: State<Ct>) => fn(selector(state));
    const equalsState = (previous: State<Ct>, next: State<Ct>) =>
      (stateEquals?.(previous, next) ?? false) ||
      equals(selector(previous), selector(next));

    const subscribeOptions = {
      equals: equalsState,
      ...(throttle !== undefined ? { throttle } : {}),
      ...(debounce !== undefined ? { debounce } : {}),
    } as SubscriberOptions<Ct>;

    const { unsubscribe } = service.subscribe(subscriber, subscribeOptions);
    return unsubscribe as any;
  }, [service, selector, fn, equals, stateEquals, throttle, debounce]);

  useEffect(() => {
    hook?.();
  }, [hook]);
};
