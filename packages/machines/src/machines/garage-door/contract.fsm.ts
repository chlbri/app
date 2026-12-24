import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Garage door contract: motion has a direction.
 */
export default createContract(
  'garage-door',
  {
    initial: 'closed',
    states: {
      closed: {
        tags: ['closed', 'idle'],
        on: {
          OPEN: { target: '/opening', actions: 'startOpening' },
          CLOSE: { actions: 'alreadyClosed' },
        },
      },
      opening: {
        tags: ['moving', 'up'],
        after: { ARRIVE: { target: '/opened', actions: 'arrivedOpen' } },
        on: {
          CLOSE: { target: '/closing', actions: 'reverseDown' },
          OPEN: { actions: 'alreadyOpening' },
        },
      },
      opened: {
        tags: ['open', 'idle'],
        on: {
          CLOSE: { target: '/closing', actions: 'startClosing' },
          OPEN: { actions: 'alreadyOpen' },
        },
      },
      closing: {
        tags: ['moving', 'down'],
        after: { ARRIVE: { target: '/closed', actions: 'arrivedClosed' } },
        on: {
          OPEN: { target: '/opening', actions: 'reverseUp' },
          CLOSE: { actions: 'alreadyClosing' },
        },
      },
    },
  },
  { context, eventsMap: type({ OPEN: 'never', CLOSE: 'never' }), sync: true },
);
