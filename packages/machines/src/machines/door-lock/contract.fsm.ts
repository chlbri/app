import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Door lock contract: the door has no "partially open" state.
 */
export default createContract(
  'door-lock',
  {
    initial: 'locked',
    states: {
      locked: {
        tags: ['locked', 'secure'],
        on: {
          PRESS: [
            {
              guards: 'entryAccepted',
              target: '/unlocked',
              actions: ['clearAttempts', 'rememberEntry', 'clearEntry', 'accepted'],
            },
            {
              guards: 'entryWillLockOut',
              target: '/alarm',
              actions: ['rememberEntry', 'clearEntry', 'lockOut'],
            },
            {
              guards: 'entryRejected',
              actions: [
                'incrementAttempts',
                'rememberEntry',
                'clearEntry',
                'wrongCode',
              ],
            },
            { guards: 'entryCleared', actions: 'clearEntry' },
            { guards: 'entryAppendable', actions: 'appendEntry' },
          ],
        },
      },
      unlocked: {
        tags: ['unlocked', 'secure'],
        on: {
          OPEN: { target: '/opened', actions: 'openDoor' },
          LOCK: { target: '/locked', actions: 'lockDoor' },
        },
      },
      opened: {
        tags: ['open', 'secure'],
        on: {
          CLOSE: { target: '/unlocked', actions: 'closeDoor' },
          LOCK: { actions: 'mustCloseFirst' },
        },
      },
      alarm: {
        tags: ['alarm', 'failed'],
        on: { RESET: { target: '/locked', actions: 'resetAlarm' } },
      },
    },
  },
  {
    context,
    eventsMap: type({
      PRESS: 'string',
      OPEN: 'never',
      CLOSE: 'never',
      LOCK: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
