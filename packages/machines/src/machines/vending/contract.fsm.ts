import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Vending contract: money is context, purchase is a path.
 */
export default createContract(
  'vending',
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['waiting'],
        on: { INSERT: { target: '/credited', actions: 'credit' } },
      },
      credited: {
        tags: ['waiting', 'paid'],
        on: {
          INSERT: { actions: 'credit' },
          SELECT: [
            {
              guards: 'canAfford',
              target: '/dispensing',
              actions: ['choose', 'charge'],
            },
            { target: '/error', actions: 'insufficient' },
          ],
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
      dispensing: {
        tags: ['busy'],
        after: { DROP: { target: '/credited', actions: 'deliver' } },
      },
      error: {
        tags: ['failed'],
        on: {
          ACK: { target: '/credited' },
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
    },
  },
  {
    context,
    eventsMap: type({
      INSERT: 'number',
      SELECT: { name: 'string', price: 'number' },
      CANCEL: 'never',
      ACK: 'never',
    }),
    sync: true,
  },
);
