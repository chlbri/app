import { Timer3 } from './timer';
import type {
  RenewTimeoutParams,
  TimeoutListener,
  TimeoutParams,
  TimeoutPauserListener,
  TimerFn,
} from './types.types';

/**
 * Class representing a cancellable timeout that executes its callback once.
 *
 * A single timeout is armed on every start. Pausing it cancels the pending
 * timeout and records the remaining time; resuming arms a timeout for that
 * remainder. Once the callback has run, the timeout returns to the `'idle'`
 * state and can be started again. The duration computer of type
 * {@linkcode TimerFn} is invoked on every fresh start. Inherits from abstract
 * class {@linkcode Timer3}.
 */
class Timeout3 extends Timer3<TimeoutListener> {
  /**
   * Duration computer of type {@linkcode TimerFn}, invoked on every fresh
   * start.
   */
  private __timeout: TimerFn;

  /**
   * Optional custom pauser listener of type {@linkcode TimeoutPauserListener}.
   */
  private __pauser?: TimeoutPauserListener;

  /**
   * Private constructor initializing a new instance of class
   * {@linkcode Timeout3}.
   *
   * @param params - Timeout parameters of type {@linkcode TimeoutParams}.
   * @param params.callback - Callback function of type
   * {@linkcode TimeoutParams.callback}.
   * @param params.id - Unique string identifier.
   * @param params.timeout - Duration computer of type {@linkcode TimerFn}.
   * @param params.pauser - Custom pauser predicate function.
   */
  private constructor({
    callback,
    id,
    timeout = () => 1_000,
    pauser,
  }: TimeoutParams) {
    super(callback, id);
    this.__timeout = timeout;
    this.__pauser = pauser;
  }

  /**
   * Static factory method to instantiate a new class {@linkcode Timeout3}
   * instance.
   *
   * @param config - Timeout parameters of type {@linkcode TimeoutParams}.
   * @returns A new instance of class {@linkcode Timeout3}.
   */
  static create = (config: TimeoutParams) => new Timeout3(config);

  /**
   * Gets the duration computer invoked on every fresh start.
   *
   * @returns Duration computer of type {@linkcode TimerFn}.
   */
  get timeout() {
    return this.__timeout;
  }

  /**
   * Computes the current duration, clamped to zero.
   */
  private get __duration() {
    return Math.max(0, this.__timeout());
  }

  /**
   * Gets the custom pauser listener function if defined.
   *
   * @returns Custom pauser function of type {@linkcode TimeoutPauserListener}
   * or `undefined`.
   */
  get pauser() {
    return this.__pauser;
  }

  /**
   * Renews the timeout instance with updated parameters.
   *
   * @param params - Renew parameters of type {@linkcode RenewTimeoutParams}.
   * @returns A new instance of class {@linkcode Timeout3}.
   */
  renew({
    id,
    callback = this.callback,
    timeout = this.__timeout,
    pauser = this.__pauser,
  }: RenewTimeoutParams) {
    return new Timeout3({ id, callback, timeout, pauser });
  }

  /**
   * Notifies subscribers of state changes.
   */
  protected __notifySubscribers = () => {
    return this.__subscribers.forEach(listener => listener(this.state));
  };

  /**
   * Starts or resumes the timeout timer.
   *
   * A fresh start invokes the duration computer of type {@linkcode TimerFn}.
   * Resuming after a pause arms a timeout for the remaining duration computed
   * when the timer was paused. The custom pauser of type
   * {@linkcode TimeoutPauserListener} is evaluated before arming.
   *
   * @returns Current timer state of type {@linkcode Timer3.state}.
   */
  start = () => {
    if (this.__canStart) {
      this.__schedule();
    }
    return this.state;
  };

  /**
   * Pending timeout handle, `undefined` while no timeout is scheduled.
   */
  private __timer?: ReturnType<typeof setTimeout>;

  /**
   * Schedules the timeout execution for the remaining duration.
   *
   * The custom pauser is evaluated before arming; when it returns `true`, the
   * timeout is paused instead of being scheduled.
   *
   * @returns Current timer state of type {@linkcode Timer3.state}.
   */
  private __schedule = () => {
    if (this.state !== 'paused') this.__remaining = this.__duration;
    const state = this.state;
    const pausered = this.__pauser?.({ state, timeout: this.__remaining });
    if (pausered) return this.pause();
    this.state = 'active';

    this.__timer = setTimeout(this.__cb, this.__remaining);
    this.__startedAt = Date.now();
    return this.state;
  };

  /**
   * Consumes the scheduled timeout: performs the callback and notifies
   * subscribers.
   *
   * The state returns to `'idle'` when the callback has not changed it, so the
   * timeout can be started again.
   *
   * @returns Current timer state of type {@linkcode Timer3.state}.
   */
  private __cb = () => {
    this.callback();
    this.__timer = undefined;
    if (this.state === 'active') return (this.state = 'idle');

    return this.state;
  };

  /**
   * Pauses the currently running timeout timer.
   *
   * The pending timeout is cancelled and the duration left before it would
   * have fired is recorded for the next {@linkcode Timeout3.start}.
   *
   * @returns Current timer state of type {@linkcode Timer3.state}.
   */
  pause = () => {
    clearTimeout(this.__timer);
    this.__timer = undefined;
    if (this.state !== 'active') return this.state;

    this.__remain();
    return (this.state = 'paused');
  };

  /**
   * Stops the timeout timer.
   *
   * Nothing happens when the timer is already `'disposed'`, `'idle'` or
   * `'stopped'`.
   *
   * @returns Current timer state of type {@linkcode Timer3.state}.
   */
  stop = () => {
    if (
      this.state === 'disposed' ||
      this.state === 'idle' ||
      this.state === 'stopped'
    ) {
      return this.state;
    }

    this.pause();
    this.__startedAt = 0;
    return (this.state = 'stopped' as const);
  };
}

/**
 * Type alias for class {@linkcode Timeout3}.
 */
export type { Timeout3 };

/**
 * Creates a new instance of class {@linkcode Timeout3}.
 *
 * @param config - Configuration parameters of type {@linkcode TimeoutParams}.
 * @returns A new instance of class {@linkcode Timeout3}.
 */
export const createTimeout3 = Timeout3.create;

/**
 * Alias for {@linkcode createTimeout3}.
 */
export const create = createTimeout3;

/**
 * Alias for {@linkcode createTimeout3}.
 */
export const createTimeout = createTimeout3;
