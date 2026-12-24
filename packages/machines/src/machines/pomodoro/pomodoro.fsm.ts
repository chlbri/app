import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Pomodoro state machine built on the pomodoro contract.
 */
export const PomodoroMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      setFocus: assign(({ context }) => ({
        ...context,
        remaining: 25,
        phase: 'focus',
        message: 'Focus block armed for 25 ticks.',
      })),
      decrement: assign('remaining', ({ context }) =>
        Math.max(0, context.remaining - 1),
      ),
      completeForShort: assign(({ context }) => ({
        ...context,
        sessions: context.sessions + 1,
        totalFocus: context.totalFocus + 25,
        remaining: 5,
        phase: 'short',
        message: 'Focus complete. Five ticks of air.',
      })),
      completeForLong: assign(({ context }) => ({
        ...context,
        sessions: context.sessions + 1,
        totalFocus: context.totalFocus + 25,
        remaining: 15,
        phase: 'long',
        message: 'Four sessions done. A long break is earned.',
      })),
      pauseFocus: assign(({ context }) => ({
        ...context,
        phase: 'focus',
        message: 'Paused inside a focus block.',
      })),
      pauseShort: assign(({ context }) => ({
        ...context,
        phase: 'short',
        message: 'Paused inside the short break.',
      })),
      pauseLong: assign(({ context }) => ({
        ...context,
        phase: 'long',
        message: 'Paused inside the long break.',
      })),
      resumed: assign('message', () => 'Counting again. The clock resumed.'),
      skip: assign(({ context }) => ({
        ...context,
        remaining: 0,
        sessions: context.sessions + 1,
        message: 'Phase skipped. Back to idle.',
      })),
      reset: assign(({ context }) => ({
        ...context,
        remaining: 25,
        sessions: 0,
        totalFocus: 0,
        phase: 'idle',
        message: 'Timer reset. A fresh 25-tick focus is waiting.',
      })),
    },
    guards: {
      timeUp: ({ context }) => context.remaining <= 0,
      longBreakDue: ({ context }) =>
        context.remaining <= 0 && (context.sessions + 1) % 4 === 0,
      phaseFocus: ({ context }) => context.phase === 'focus',
      phaseShort: ({ context }) => context.phase === 'short',
      phaseLong: ({ context }) => context.phase === 'long',
    },
    delays: { TICK: 1_000 },
  }),
);
