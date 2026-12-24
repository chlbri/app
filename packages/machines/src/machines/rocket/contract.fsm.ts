import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Rocket contract: countdown is a state that decrements itself.
 */
export default createContract(
  'rocket',
  {
    initial: 'grounded',
    states: {
      grounded: {
        tags: ['ground'],
        on: {
          PREFLIGHT: {
            target: '/preflight',
            actions: 'prepare',
            guards: 'readyToLaunch',
          },
          RESET: { target: '/grounded', actions: 'reset' },
        },
      },
      preflight: {
        tags: ['busy', 'ground'],
        after: { READY: { target: '/countdown', actions: 'arm' } },
        on: {
          LAUNCH: { target: '/countdown', actions: 'arm' },
          ABORT: { target: '/aborted', actions: 'abort' },
        },
      },
      countdown: {
        tags: ['busy', 'countdown'],
        activities: { TICK: 'decrement' },
        after: { LAUNCH: { target: '/launched', actions: 'ignite' } },
        on: { ABORT: { target: '/aborted', actions: 'abort' } },
      },
      launched: {
        tags: ['flying', 'busy'],
        after: { SEPARATE: { target: '/orbit', actions: 'stage' } },
        on: { SEPARATE: '/orbit' },
      },

      orbit: {
        tags: ['done', 'flying'],
        on: { RESET: { target: '/grounded', actions: 'reset' } },
        after: { READY: '/grounded' },
      },

      aborted: {
        tags: ['failed', 'ground'],
        on: { RESET: { target: '/grounded', actions: 'reset' } },
      },
    },
  },
  {
    context,
    eventsMap: type({
      PREFLIGHT: 'never',
      LAUNCH: 'never',
      ABORT: 'never',
      SEPARATE: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
