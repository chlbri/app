import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { PomodoroMachine } from '@bemedev/machines/pomodoro';

/**
 * Interpreter service type for the {@linkcode PomodoroMachine} timer.
 */
export type PomodoroService = SyncInterpreterFrom<typeof PomodoroMachine>;

/**
 * Creates a fresh pomodoro interpreter seeded with the initial timer context.
 *
 * @returns A new type {@linkcode PomodoroService} starting at 25 focus ticks.
 */
export const createPomodoroService = () =>
  interpret(PomodoroMachine, {
    context: {
      remaining: 25,
      sessions: 0,
      totalFocus: 0,
      phase: 'idle',
      message: '25 ticks per focus block. Start when ready.',
    },
  });
