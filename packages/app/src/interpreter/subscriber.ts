import type { Contract, State } from '@bemedev/app-contract';
import { _any, Fn } from '@bemedev/app-contract/bemedev';
import type { SimpleState } from '@bemedev/app-contract/internal';
import { nothing } from '@bemedev/app-options/plugins/internal';
import equal from 'fast-deep-equal';

import { FnMapR, isFunction } from '../types/primitives';
import { SubscriberBase, SubscriberState } from './subscriber.base';

/**
 * Contract-agnostic subscriber handle exposing the subscription lifecycle.
 *
 * Interpreters return this shape when no {@linkcode Contract} is available to
 * build a fully typed {@linkcode Subscriber}.
 */
export type SimpleSubscriber = {
  /** Optional subscriber identifier. */
  id?: string;
  /** Current subscription state of type {@linkcode SubscriberState}. */
  state: SubscriberState;
  /** Closes the subscription. */
  close: Fn<[], SubscriberState>;
  /** Reopens a closed subscription. */
  open: Fn<[], SubscriberState>;
  /** Unsubscribes the listener. */
  unsubscribe: Fn<[], SubscriberState>;
  /** Disposes the subscription resources. */
  dispose: Fn<[], SubscriberState>;
  /** Handler invoked with each state of type {@linkcode SimpleState}. */
  fn: Fn<[SimpleState], void>;
  /** Asynchronous disposal hook used by `await using`. */
  [Symbol.asyncDispose]: Fn<[], Promise<void>>;
};

/**
 * Subscriber class that manages the subscription state and provides methods
 * to handle state changes and unsubscribe.
 *
 * The subscriber is contract-first: the state it receives is built from the
 * contract events, context and tags.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the observed machine.
 */
class Subscriber<const Ct extends Contract = Contract> extends SubscriberBase<
  State<Ct>
> {
  /**
   * Subscriber identifier getter.
   *
   * @returns The optional identifier string of this subscriber.
   */
  get id() {
    return this._id;
  }

  /**
   * Creates an instance of type {@linkcode Subscriber}.
   * @param _subscriber - Subscriber function or object map.
   * @param equals - Function to compare two state instances for equality.
   * @param _id - Unique identifier for the subscriber.
   * @param events - The events list.
   * @param throttle - Optional throttle delay in milliseconds.
   * @param debounce - Optional debounce delay in milliseconds.
   */
  constructor(
    _subscriber: FnMapR<Ct, void>,
    equals: (a: State<Ct>, b: State<Ct>) => boolean = equal,
    private _id?: string,
    events: string[] = [],
    throttle?: number,
    debounce?: number,
  ) {
    const subscriber = Subscriber.transformSub<Ct>(_subscriber, events);
    super(subscriber, undefined, equals, throttle, debounce);
  }

  /**
   * Transforms subscriber function or map into a unified subscriber handler.
   *
   * @param _subscriber - Subscriber callback or event function map.
   * @param events - List of event string keys.
   *
   * @returns Unified subscriber state handling function.
   */
  private static transformSub = <const Ct extends Contract = Contract>(
    _subscriber: FnMapR<Ct, void>,
    events: string[],
  ) => {
    const check1 = isFunction(_subscriber);
    return check1
      ? _subscriber
      : ({ event, ...rest }: State<Ct>) => {
          const _else = _subscriber.else ?? nothing;
          const { type, payload } = event;

          for (const key of events) {
            const check2 = type === key;
            const func = _any(_subscriber)[key];
            const check3 = !!func;

            const check4 = check2 && check3;
            if (check4) return func({ payload, ...rest });
          }

          return _else({ event, ...rest });
        };
  };
}

export type { Subscriber };

/**
 * Options shared by every subscriber configuration.
 *
 * @template `S` - Type of state passed to the equality comparator.
 */
type _SubscriberOptionsBase<S> = {
  /**
   * Optional subscriber identifier string.
   */
  id?: string;
  /**
   * Optional equality comparator function.
   */
  equals?: (a: S, b: S) => boolean;
};

/**
 * Mutually exclusive throttle / debounce timing options for a subscriber.
 *
 * `throttle` limits the rate of calls, while `debounce` delays calls until
 * activity stops. Only one of the two can be provided.
 *
 * @see -- type {@linkcode _SubscriberOptionsBase}
 */
export type SubscriberOptionsRenderers =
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
 * Options for configuring a contract-agnostic subscriber instance.
 *
 * `throttle` and `debounce` are mutually exclusive: only one of them may be
 * set at a time. A value less than or equal to `0` disables the strategy.
 *
 * @see -- type {@linkcode SimpleSubscriber}
 */
export type SimpleSubscriberOptions = _SubscriberOptionsBase<SimpleState> &
  SubscriberOptionsRenderers;

/**
 * Options for configuring a subscriber instance.
 *
 * `throttle` and `debounce` are mutually exclusive: only one of them may be
 * set at a time. A value less than or equal to `0` disables the strategy.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the observed machine.
 */
export type SubscriberOptions<Ct extends Contract = Contract> =
  _SubscriberOptionsBase<State<Ct>> & SubscriberOptionsRenderers;

/**
 * Function signature for subscriber creation factory.
 *
 * @template | {@linkcode Contract} `Ct` - Contract of the observed machine.
 *
 * @param subscriber - Subscriber map or function.
 * @param options - Subscriber options object.
 * @param events - Machine event names list.
 *
 * @returns Instance of type {@linkcode Subscriber}.
 */
export type CreateSubscriber_F = <const Ct extends Contract = Contract>(
  subscriber: FnMapR<Ct, void>,
  options?: SubscriberOptions<Ct>,
  ...events: string[]
) => Subscriber<Ct>;

/**
 * Creates a new instance of SubscriberMapClass.
 *
 * @param subscriber - The subscriber function that will be called with the {@linkcode State}.
 * @param options - Optional parameters for the subscriber, including equality function and ID.
 * @param events - List of events of the machine.
 *
 * @returns A new instance of class {@linkcode Subscriber} that manages the subscription state and provides methods to handle state changes and unsubscribe.
 */
export const createSubscriber: CreateSubscriber_F = (
  subscriber,
  options,
  ...events
) => {
  return new Subscriber(
    subscriber,
    options?.equals,
    options?.id,
    events,
    options?.throttle,
    options?.debounce,
  );
};
