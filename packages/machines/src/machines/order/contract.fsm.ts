import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Order contract: progress is a chain of states.
 */
export default createContract(
  'order',
  {
    initial: 'placed',
    on: { RESET: { target: '/placed', actions: 'reset' } },
    states: {
      placed: {
        tags: ['warehouse', 'waiting'],
        after: { PICK: { target: '/picking', actions: 'pick' } },
        on: { ADVANCE: { target: '/picking', actions: 'pick' } },
      },
      picking: {
        tags: ['warehouse', 'busy'],
        after: { PACK: { target: '/packed', actions: 'pack' } },
        on: {
          ADVANCE: { target: '/packed', actions: 'pack' },
          BACK: { target: '/placed', actions: 'back' },
        },
      },
      packed: {
        tags: ['warehouse', 'busy'],
        after: { SHIP: { target: '/shipped', actions: 'ship' } },
        on: {
          ADVANCE: { target: '/shipped', actions: 'ship' },
          BACK: { target: '/picking', actions: 'back' },
        },
      },
      shipped: {
        tags: ['transit', 'busy'],
        after: { DELIVER: { target: '/delivered', actions: 'deliver' } },
        on: {
          ADVANCE: { target: '/delivered', actions: 'deliver' },
          BACK: { target: '/packed', actions: 'back' },
        },
      },
      delivered: {
        tags: ['done'],
        on: { RETURN: { target: '/placed', actions: 'returned' } },
      },
    },
  },
  {
    context,
    eventsMap: type({
      ADVANCE: 'never',
      BACK: 'never',
      RETURN: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
