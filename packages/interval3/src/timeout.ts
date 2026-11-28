import { Timer3 } from './timer';
import type {
  RenewTimeoutParams,
  TimeoutListener,
  TimeoutParams,
} from './types.types';

/**
 * Class representing a cancellable timeout that executes its callback once.
 *
 * A single timeout is armed on every start. Pausing it cancels the pending
 * timeout and records the remaining time; resuming arms a timeout for that
 * remainder. Once the callback has run, the timeout returns to the `'idle'`
 * state and can be started again. Inherits from abstract class
 * {@linkcode Timer3}.
 */
class Timeout3 extends Timer3<TimeoutListener> {
  /**
   * Timeout duration in milliseconds.
   */
  private __timeout: number;

  /**
   * Duration left before the timeout fires, in milliseconds.
   */
  private __remaining: number;

  /**
   * Timestamp at which the pending timeout was armed.
   */
  private __startedAt = 0;

  /**
   * Private constructor initializing a new instance of class
   * {@linkcode Timeout3}.
   *
   * @param params - Timeout parameters of type {@linkcode TimeoutParams}.
   * @param params.callback - Callback function of type
   * {@linkcode TimeoutParams.callback}.
   * @param params.id - Unique string identifier.
   * @param params.timeout - Timeout duration in milliseconds.
   */
  private constructor({ callback, id, timeout = 1_000 }: TimeoutParams) {
    super(callback, id);
    this.__timeout = Math.max(0, timeout);
    this.__remaining = this.__timeout;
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
   * Gets the timeout duration in milliseconds.
   *
   * @returns Timeout duration in milliseconds.
   */
  get timeout() {
    return this.__timeout;
  }

  /**
   * Renews the timeout instance with updated parameters.
   *
   * @param params - Renew parameters of type {@linkcode RenewTimeoutParams}.
   * @returns A new instance of class {@linkcode Timeout3}.
   */
  renew = ({
    id,
    callback = this.callback,
    timeout = this.__timeout,
  }: RenewTimeoutParams) => new Timeout3({ id, callback, timeout });

  /**
   * Notifies subscribers of state changes.
   */
  protected __notifySubscribers = () => {
    return this.__subscribers.forEach(listener => listener(this.state));
  };

  /**
   * Starts or resumes the timeout timer.
   *
   * Resuming after a pause arms a timeout for the remaining duration computed
   * when the timer was paused.
   *
   * @returns Current timer state of type {@linkcode Timer3.state}.
   */
  start = () => {
    if (this.__canStart) {
      this.state = 'active';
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
   * @returns Current timer state of type {@linkcode Timer3.state}.
   */
  private __schedule = () => {
    this.__startedAt = Date.now();
    this.__timer = setTimeout(this.__cb, this.__remaining);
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
    if (this.state !== 'active') return this.pause();

    this.callback();
    this.__timer = undefined;
    this.__remaining = this.__timeout;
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

    const elapsed = Date.now() - this.__startedAt;
    this.__remaining = Math.max(0, this.__remaining - elapsed);
    return (this.state = 'paused');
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
