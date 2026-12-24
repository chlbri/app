import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Desk lamp contract: one switch, five states.
 */
export default createContract(
  'desk-lamp',
  {
    initial: 'off',
    states: {
      off: { tags: ['dark'], on: { TOGGLE: { target: '/low', actions: 'toLow' } } },
      low: {
        tags: ['lit'],
        on: {
          TOGGLE: { target: '/medium', actions: 'toMedium' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
      medium: {
        tags: ['lit'],
        on: {
          TOGGLE: { target: '/high', actions: 'toHigh' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
      high: {
        tags: ['lit', 'bright'],
        on: {
          TOGGLE: { target: '/max', actions: 'toMax' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
      max: {
        tags: ['lit', 'bright'],
        on: {
          TOGGLE: { target: '/off', actions: 'toOff' },
          OFF: { target: '/off', actions: 'toOff' },
        },
      },
    },
  },
  { context, eventsMap: type({ TOGGLE: 'never', OFF: 'never' }), sync: true },
);
