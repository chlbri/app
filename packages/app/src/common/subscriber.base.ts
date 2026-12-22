import { type Fn, identity } from '@bemedev/app-contract/bemedev';

import { deepEqual } from '#utils';

/**
 * Function signature for a selector function mapping state of type `T` to selected value `R`.
 *
 * @template `T` - Type of input state.
 * @template `R` - Type of selected value.
 *
 * @param val - Input state value of type `T`.
 *
 * @returns Selected value of type `R`.
 *
 * @see -- type {@linkcode Fn}
 */
export type Selector_F<T, R = any> = Fn<[T], R>;

/**
 * Represents the lifecycle state of a subscriber node.
 */
export type SubscriberState = 'paused' | 'active' | 'disposed' | 'inactive';

/**
 * Function signature for a subscriber callback receiving state updates of type `T`.
 *
 * @template `T` - Type of data passed to the subscriber.
 *
 * @see -- type {@linkcode Fn}
 */
export type Subscriber_F<T> = Fn<[T], void>;

/**
 * Function signature for comparing two values of type `T` for equality.
 *
 * @template `T` - Type of values compared.
 *
 * @param a - First value to compare.
 * @param b - Second value to compare.
 *
 * @returns type {@linkcode boolean} indicating whether `a` and `b` are equal.
 *
 * @see -- type {@linkcode Fn}
 */
export type Equals_F<T> = Fn<[T, T], boolean>;

/**
 * Base class representing an active subscriber node that manages subscription state,
 * equality checking, child subscriber notifications, and explicit disposal.
 *
 * Serves as the common parent class for class {@linkcode SubscriberClass} and class {@linkcode Subscriber}.
 *
 * @template `T` - Type of data emitted by the source.
 * @template `R` - Type of selected value derived from state, defaulting to `T`.
 */
export class SubscriberBase<T, R = T> implements Disposable, AsyncDisposable {
  /**
   * Current lifecycle state of the subscriber of type {@linkcode SubscriberState}.
   */
  protected __state: SubscriberState = 'active';

  /**
   * Getter for the equality comparator function.
   *
   * @returns type {@linkcode Equals_F} comparator function or `undefined` if disposed.
   */
  // get equals(): Equals_F<R> {
  //   return this.__equals;
  // }

  /**
   * Getter for the selector function.
   *
   * @returns type {@linkcode Selector_F} selector function or `undefined`.
   */
  // get selector(): Selector_F<T, R> | undefined {
  //   return this._selector;
  // }

  /**
   * Previous value processed by the subscriber.
   */
  protected __previousValue?: T;

  /**
   * Current value processed by the subscriber.
   */
  protected __currenValue!: T;

  /**
   * Positive throttle delay in milliseconds, or `undefined` when inapplicable.
   */
  protected _throttle?: number;

  /**
   * Positive debounce delay in milliseconds, or `undefined` when inapplicable.
   */
  protected _debounce?: number;

  /** Pending throttle timer handle. */
  private __throttleTimer?: ReturnType<typeof setTimeout>;

  /** Pending debounce timer handle. */
  private __debounceTimer?: ReturnType<typeof setTimeout>;

  /** Timestamp of the last subscriber call performed through throttling. */
  private __throttleLastCall?: number;

  /** Value waiting to be delivered by a trailing throttle or debounce call. */
  private __pendingValue?: T;

  /** Indicates whether a value is waiting for trailing delivery. */
  private __hasPending = false;

  /**
   * Creates an active instance of class {@linkcode SubscriberBase}.
   *
   * @param _subscriber - Subscriber callback function of type {@linkcode Subscriber_F}.
   * @param _selector - Optional selector function of type {@linkcode Selector_F}.
   * @param __equals - Optional equality comparator function of type {@linkcode Equals_F}.
   * @param throttle - Optional throttle delay in milliseconds.
   * @param debounce - Optional debounce delay in milliseconds.
   */
  constructor(
    protected _subscriber: Subscriber_F<T>,
    protected _selector: Selector_F<T, R> = identity as any,
    protected __equals: Equals_F<R> = deepEqual,
    throttle?: number,
    debounce?: number,
  ) {
    const validThrottle =
      throttle !== undefined && throttle > 0 ? throttle : undefined;
    const validDebounce =
      debounce !== undefined && debounce > 0 ? debounce : undefined;

    if (validThrottle !== undefined && validDebounce !== undefined) {
      throw new Error('Cannot set both throttle and debounce');
    }

    this._throttle = validThrottle;
    this._debounce = validDebounce;
  }

  /**
   * Sets the value used as the comparison baseline without notifying the
   * subscriber.
   *
   * Interpreters seed a subscriber with the current state so that the
   * subscription observes only changes that happen after registration.
   *
   * @param value - Baseline value of type `T`.
   */
  seed = (value: T) => {
    this.__currenValue = value;
    this.__previousValue = undefined;
  };

  /**
   * Emits the provided value once as the initial observation.
   *
   * The value also becomes the comparison baseline for later notifications.
   *
   * @param value - Initial value of type `T`.
   */
  emitInitial = (value: T) => {
    this.seed(value);
    if (this.__cannotPerform) return;
    return this._subscriber(value);
  };

  /**
   * Cancels every pending throttle or debounce delivery.
   */
  private __clearPending = () => {
    if (this.__throttleTimer !== undefined) {
      clearTimeout(this.__throttleTimer);
      this.__throttleTimer = undefined;
    }
    if (this.__debounceTimer !== undefined) {
      clearTimeout(this.__debounceTimer);
      this.__debounceTimer = undefined;
    }
    this.__pendingValue = undefined;
    this.__hasPending = false;
  };

  /**
   * Delivers a value to the subscriber, applying the configured throttle or
   * debounce strategy when active.
   *
   * @param value - Value of type `T` to deliver.
   */
  private __notify = (value: T) => {
    const debounce = this._debounce;

    if (debounce !== undefined) {
      this.__pendingValue = value;
      this.__hasPending = true;
      if (this.__debounceTimer !== undefined) {
        clearTimeout(this.__debounceTimer);
      }
      this.__debounceTimer = setTimeout(() => {
        this.__debounceTimer = undefined;
        if (!this.__hasPending) return;
        const pending = this.__pendingValue as T;
        this.__pendingValue = undefined;
        this.__hasPending = false;
        if (this.__cannotPerform) return;
        return this._subscriber(pending);
      }, debounce);
      return;
    }

    const throttle = this._throttle;

    if (throttle !== undefined) {
      const now = Date.now();
      const elapsed =
        this.__throttleLastCall === undefined
          ? throttle
          : now - this.__throttleLastCall;

      if (elapsed >= throttle) {
        if (this.__throttleTimer !== undefined) {
          clearTimeout(this.__throttleTimer);
          this.__throttleTimer = undefined;
        }
        this.__pendingValue = undefined;
        this.__hasPending = false;
        this.__throttleLastCall = now;
        return this._subscriber(value);
      }

      this.__pendingValue = value;
      this.__hasPending = true;
      if (this.__throttleTimer === undefined) {
        this.__throttleTimer = setTimeout(() => {
          this.__throttleTimer = undefined;
          if (!this.__hasPending) return;
          const pending = this.__pendingValue as T;
          this.__pendingValue = undefined;
          this.__hasPending = false;
          this.__throttleLastCall = Date.now();
          if (this.__cannotPerform) return;
          return this._subscriber(pending);
        }, throttle - elapsed);
      }
      return;
    }

    return this._subscriber(value);
  };

  /**
   * Protected getter indicating whether the subscriber is prevented from performing actions.
   *
   * @returns type {@linkcode boolean} indicating if state is not `'active'`.
   */
  protected get __cannotPerform() {
    return !(this.__state === 'active');
  }

  /**
   * Function handling state changes and notifying subscribers if states differ.
   * This will be called by the source subscribable or manually by managed subscribers.
   *
   * @param currenValue - Next state value.
   */
  fn: Fn<[T], void> = currenValue => {
    const previous = this.__currenValue;
    this.__previousValue = previous;
    this.__currenValue = currenValue;

    if (this.__cannotPerform) return;

    const _equals = this.__equals(
      this._selector(previous),
      this._selector(this.__currenValue),
    );

    if (_equals) return;
    return this.__notify(this.__currenValue);
  };

  /**
   * Getter for the current subscriber state.
   *
   * @returns type {@linkcode SubscriberState} current lifecycle state.
   */
  get state() {
    return this.__state;
  }

  /**
   * Getter checking if subscriber is not disposed or inactive.
   *
   * @returns type {@linkcode boolean} indicating if state is not `'disposed'` or `'inactive'`.
   */
  get isNotInactive() {
    return this.state !== 'disposed' && this.state !== 'inactive';
  }

  /**
   * Pauses the subscriber by transitioning state to `'paused'`.
   *
   * @returns type {@linkcode SubscriberState} updated state.
   */
  close = (): SubscriberState => {
    if (this.isNotInactive) {
      this.__previousValue = this.__currenValue;
      this.__clearPending();
      return (this.__state = 'paused');
    }
    return this.__state;
  };

  /**
   * Activates the subscriber by transitioning state to `'active'`.
   *
   * @returns type {@linkcode SubscriberState} updated state.
   */
  open = (): SubscriberState => {
    if (this.__state === 'paused') {
      const check = !this.__equals(
        this.__previousValue as any,
        this.__currenValue as any,
      );

      if (check) {
        this._subscriber(this.__currenValue);
      }
      return (this.__state = 'active');
    }
    return this.__state;
  };

  /**
   * Internal implementation for unsubscribing.
   *
   * @returns type {@linkcode SubscriberState} updated state.
   */
  protected _unsubscribe = (): SubscriberState => {
    this.close();
    this.__state = 'inactive';
    return this.__state;
  };

  /**
   * Unsubscribes the subscriber from the source.
   *
   * @returns type {@linkcode SubscriberState} updated state.
   */
  unsubscribe = this._unsubscribe;

  /**
   * Internal implementation for disposing subscriber resources.
   *
   * @returns type {@linkcode SubscriberState} updated state.
   */
  protected _dispose = (): SubscriberState => {
    this.__clearPending();
    this._unsubscribe();
    (this._subscriber as any) = undefined;
    (this.__equals as any) = undefined;
    (this._selector as any) = undefined;
    return (this.__state = 'disposed');
  };

  /**
   * Disposes the subscriber and releases its resources.
   *
   * @returns type {@linkcode SubscriberState} updated state.
   */
  dispose = this._dispose;

  /**
   * Resource management disposal handler (`Symbol.dispose`).
   *
   * @returns type {@linkcode SubscriberState} updated state.
   */
  [Symbol.dispose] = this._dispose;

  /**
   * Asynchronous resource management disposal handler (`Symbol.asyncDispose`).
   *
   * @returns type {@linkcode Promise} resolving to type {@linkcode SubscriberState}.
   */
  [Symbol.asyncDispose] = async () => {
    this[Symbol.dispose]();
  };
}
