import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Elevator contract: direction is a state, not a sign.
 */
export default createContract(
  'elevator',
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['waiting', 'doors_closed'],
        on: {
          CALL: [
            { guards: 'above', target: '/movingUp', actions: 'setTarget' },
            { guards: 'below', target: '/movingDown', actions: 'setTarget' },
            { target: '/doorsOpen', actions: 'setTarget' },
          ],
        },
      },
      movingUp: {
        tags: ['moving', 'up'],
        after: { ARRIVE: { target: '/doorsOpen', actions: 'arrive' } },
        on: {
          CALL: { actions: 'setTarget' },
          EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
        },
      },
      movingDown: {
        tags: ['moving', 'down'],
        after: { ARRIVE: { target: '/doorsOpen', actions: 'arrive' } },
        on: {
          CALL: { actions: 'setTarget' },
          EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
        },
      },
      doorsOpen: {
        tags: ['doors_open'],
        after: { HOLD: { target: '/idle' } },
        on: {
          CLOSE: '/idle',
          CALL: [
            { guards: 'above', target: '/movingUp', actions: 'setTarget' },
            { guards: 'below', target: '/movingDown', actions: 'setTarget' },
          ],
          EMERGENCY: { target: '/maintenance', actions: 'stopEmergency' },
        },
      },
      maintenance: {
        tags: ['failed', 'maintenance'],
        on: { RESET: { target: '/idle', actions: 'reset' } },
      },
    },
  },
  {
    context,
    eventsMap: type({
      CALL: 'number',
      CLOSE: 'never',
      EMERGENCY: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
);
