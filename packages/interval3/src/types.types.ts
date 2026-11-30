import type { Fn } from '@bemedev/app-contract/bemedev';

/**
 * Callback function type with no arguments returning any result.
 */
export type Cb = Fn<[], any>;

/**
 * Function computing the delay, in milliseconds, between two passes.
 *
 * It takes no parameter and is invoked again on every pass, so the delay can
 * adapt to a changing environment.
 *
 * @returns The next delay in milliseconds of type `number`.
 */
export type TimerFn = Fn<[], number>;

/**
 * Common parameters shared by all timers.
 */
export type CommonTimerParams = {
  /** Unique string identifier for the timer. */
  id: string;
  /** Execution callback function of type {@linkcode Cb}. */
  callback: Cb;
};

/**
 * Parameters passed to an interval pauser predicate.
 *
 * @see {@linkcode PauserListener}
 */
export type PauseListenerParams = {
  /** Current timer state of type {@linkcode TimerState}. */
  state: TimerState;
  /** Number of ticks already performed by the interval. */
  ticks: number;
  /** Configured delay, in milliseconds, of the interval. */
  interval: number;
};

/**
 * Listener function to determine if the interval should pause based on state
 * and tick count.
 *
 * @param state - Current timer state of type {@linkcode TimerState}.
 * @param ticks - Current tick count.
 *
 * @returns Boolean indicating whether the interval should pause.
 */
export type PauserListener = (params: PauseListenerParams) => boolean;

/**
 * Parameters passed to a timeout pauser predicate.
 */
export type TimeoutPauseListenerParams = { state: TimerState; timeout: number };

/**
 * Listener function to determine if the timeout should pause before arming.
 *
 * @param params - Pause parameters of type
 * {@linkcode TimeoutPauseListenerParams}.
 *
 * @returns Boolean indicating whether the timeout should pause.
 */
export type TimeoutPauserListener = (params: TimeoutPauseListenerParams) => boolean;

/**
 * Configuration parameters for creating an interval timer.
 */
export type IntervalParams = CommonTimerParams & {
  /** Delay computer of type {@linkcode TimerFn}, invoked on every pass. */
  interval: TimerFn;
  /** Maximum tick count before automatic pause, defaults to 10000. */
  maxTicks?: number;
  /** Custom pauser predicate function of type {@linkcode PauserListener}. */
  pauser?: PauserListener;
};

/**
 * Configuration parameters for creating a timeout timer.
 */
export type TimeoutParams = CommonTimerParams & {
  /**
   * Duration computer of type {@linkcode TimerFn}, invoked when a fresh
   * timeout is armed, defaults to `() => 1000`.
   */
  timeout?: TimerFn;
  /** Custom pauser predicate function of type {@linkcode TimeoutPauserListener}. */
  pauser?: TimeoutPauserListener;
};

/**
 * Represents the lifecycle state of a timer instance.
 */
export type TimerState = 'idle' | 'active' | 'paused' | 'stopped' | 'disposed';

/**
 * Listener callback signature for timeout state changes.
 *
 * @param state - Current timeout state of type {@linkcode TimerState}.
 */
export type TimeoutListener = (state: TimerState) => any;

/**
 * Listener callback signature for interval state changes.
 *
 * @param state - Current interval state of type {@linkcode TimerState}.
 * @param ticks - Current tick count of interval execution.
 */
export type IntervalListener = (state: TimerState, ticks: number) => any;

/**
 * Configuration parameters for renewing an interval instance based on type
 * {@linkcode IntervalParams}.
 */
export type RenewIntervalParams = Pick<IntervalParams, 'id'> &
  Partial<Omit<IntervalParams, 'id'>>;

/**
 * Configuration parameters for renewing a timeout instance based on type
 * {@linkcode TimeoutParams}.
 */
export type RenewTimeoutParams = Pick<TimeoutParams, 'id'> &
  Partial<Omit<TimeoutParams, 'id'>>;
