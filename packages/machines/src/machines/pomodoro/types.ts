import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the pomodoro machine.
 */
export const context = type({
  remaining: 'number',
  sessions: 'number',
  totalFocus: 'number',
  phase: 'string',
  message: 'string',
});

/** Inferred public pomodoro machine context. */
export type PomodoroContext = inferT<typeof context>;
