import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Washing contract: a program is a linear sequence of phases.
 */
export default createContract(
  'washing',
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['idle', 'door'],
        on: {
          START: [
            { guards: 'doorClosed', target: '/washing', actions: 'start' },
            { actions: 'doorBlocked' },
          ],
          TOGGLE_DOOR: { actions: 'toggleDoor' },
        },
      },
      washing: {
        tags: ['busy', 'washing'],
        after: { WASH: { target: '/rinsing', actions: 'rinse' } },
        on: { STOP: { target: '/idle', actions: 'stop' } },
      },
      rinsing: {
        tags: ['busy', 'rinsing'],
        after: { RINSE: { target: '/spinning', actions: 'spin' } },
        on: { STOP: { target: '/idle', actions: 'stop' } },
      },
      spinning: {
        tags: ['busy', 'spinning'],
        after: { SPIN: { target: '/done', actions: 'finish' } },
        on: { STOP: { target: '/idle', actions: 'stop' } },
      },
      done: {
        tags: ['done', 'door'],
        on: {
          START: [
            { guards: 'doorClosed', target: '/washing', actions: 'start' },
            { actions: 'doorBlocked' },
          ],
          TOGGLE_DOOR: { actions: 'toggleDoor' },
          RESET: { target: '/idle', actions: 'reset' },
        },
      },
    },
  },
  {
    context,
    eventsMap: type({
      START: 'never',
      STOP: 'never',
      TOGGLE_DOOR: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
