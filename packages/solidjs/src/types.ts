import type { Contract, State } from '@bemedev/app-contract';
import type { Dequal_F } from '@bemedev/app/types';

/**
 * Mutually exclusive throttling or debouncing configuration for a subscription.
 */
type ThrottleDebounceOptions =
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
    };

/**
 * Options for configuring state selectors and equality comparators used by
 * {@linkcode createState} signals.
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
export type CreateStateOptions<Ct extends Contract = Contract, T = State<Ct>> = {
  selector?: (state: State<Ct>) => T;
  equals?: Dequal_F<T>;
  stateEquals?: Dequal_F<State<Ct>>;
} & ThrottleDebounceOptions;

/**
 * Type alias for type {@linkcode CreateStateOptions}.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the service.
 * @template `T` - Selected state type, defaults to the contract state.
 */
export type CreateServiceOptions<
  Ct extends Contract = Contract,
  T = State<Ct>,
> = CreateStateOptions<Ct, T>;
