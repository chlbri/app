import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A pomodoro timer with a real countdown.
 *
 * The philosophy of this machine: **time is data in motion**. `remaining`
 * decrements through a delayed transition, while an `always` guard decides
 * which phase follows at zero. Pausing is a state, not a boolean.
 *
 * Each counting phase is doubled into a pair of states: `focus` schedules the
 * tick and `checkFocus` collects it. The delayed transition must leave the
 * state — a transition targeting its own state is internal, so the timer is
 * never re-armed and `always` is only evaluated once. Hopping to the twin
 * state re-enters the phase, which re-arms the timer and re-runs the guards.
 * The twin immediately always-returns, so the public value stays `focus`.
 */
export const pomodoroMachine = createMachine(
  {
    initial: 'idle',
    on: {
      RESET: { target: '/idle', actions: 'reset' },
      SKIP: { target: '/idle', actions: 'skip' },
    },
    states: {
      idle: {
        tags: ['idle'],
        on: { START: { target: '/focus', actions: 'setFocus' } },
      },
      focus: {
        tags: ['focus', 'counting'],
        after: { TICK: { target: '/checkFocus', actions: 'decrement' } },
        always: [
          {
            guards: 'longBreakDue',
            target: '/longBreak',
            actions: 'completeForLong',
          },
          { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
        ],
        on: { PAUSE: { target: '/paused', actions: 'pauseFocus' } },
      },
      checkFocus: {
        tags: ['focus', 'counting'],
        always: [
          {
            guards: 'longBreakDue',
            target: '/longBreak',
            actions: 'completeForLong',
          },
          { guards: 'timeUp', target: '/shortBreak', actions: 'completeForShort' },
          '/focus',
        ],
      },
      shortBreak: {
        tags: ['break', 'counting'],
        after: { TICK: { target: '/checkShort', actions: 'decrement' } },
        always: [{ guards: 'timeUp', target: '/focus', actions: 'setFocus' }],
        on: { PAUSE: { target: '/paused', actions: 'pauseShort' } },
      },
      checkShort: {
        tags: ['break', 'counting'],
        always: [
          { guards: 'timeUp', target: '/focus', actions: 'setFocus' },
          '/shortBreak',
        ],
      },
      longBreak: {
        tags: ['break', 'long', 'counting'],
        after: { TICK: { target: '/checkLong', actions: 'decrement' } },
        always: [{ guards: 'timeUp', target: '/focus', actions: 'setFocus' }],
        on: { PAUSE: { target: '/paused', actions: 'pauseLong' } },
      },
      checkLong: {
        tags: ['break', 'long', 'counting'],
        always: [
          { guards: 'timeUp', target: '/focus', actions: 'setFocus' },
          '/longBreak',
        ],
      },
      paused: {
        tags: ['paused'],
        on: {
          RESUME: [
            { guards: 'phaseFocus', target: '/focus', actions: 'resumed' },
            { guards: 'phaseShort', target: '/shortBreak', actions: 'resumed' },
            { guards: 'phaseLong', target: '/longBreak', actions: 'resumed' },
          ],
        },
      },
    },
  },
  {
    context: type({
      remaining: 'number',
      sessions: 'number',
      totalFocus: 'number',
      phase: 'string',
      message: 'string',
    }),
    eventsMap: type({
      START: 'never',
      PAUSE: 'never',
      RESUME: 'never',
      SKIP: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
}));
