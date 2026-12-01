import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { pomodoroMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode pomodoroMachine} timer.
 */
export type PomodoroService = SyncInterpreterFrom<typeof pomodoroMachine>;

/**
 * Creates a fresh pomodoro interpreter seeded with the initial timer context.
 *
 * @returns A new type {@linkcode PomodoroService} starting at 25 focus ticks.
 */
export const createPomodoroService = () =>
  interpret(pomodoroMachine, {
    context: {
      remaining: 25,
      sessions: 0,
      totalFocus: 0,
      phase: 'idle',
      message: '25 ticks per focus block. Start when ready.',
    },
  });
