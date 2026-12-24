import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Pomodoro contract: time is data in motion.
 */
export default createContract(
  'pomodoro',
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
    context,
    eventsMap: type({
      START: 'never',
      PAUSE: 'never',
      RESUME: 'never',
      SKIP: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
