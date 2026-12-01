import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { pomodoroMachine } from './-machine';

export type PomodoroService = SyncInterpreterFrom<typeof pomodoroMachine>;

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
