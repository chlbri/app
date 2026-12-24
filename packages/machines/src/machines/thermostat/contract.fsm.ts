import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Thermostat contract: the request and the reality are two different values.
 */
export default createContract(
  'thermostat',
  {
    initial: 'idle',
    states: {
      off: { tags: ['off'], on: { POWER: '/idle' } },
      idle: {
        tags: ['comfort'],
        entry: 'markIdle',
        on: {
          POWER: '/off',
          HEAT: [
            { guards: 'needsHeat', target: '/heating' },
            { actions: 'alreadyWarm' },
          ],
          COOL: [
            { guards: 'needsCool', target: '/cooling' },
            { actions: 'alreadyCool' },
          ],
          WARMER: { actions: 'warmer' },
          COOLER: { actions: 'cooler' },
          FAN: '/fan',
        },
      },
      heating: {
        tags: ['active', 'heating'],
        entry: 'markHeat',
        after: { REACHED: { target: '/idle', actions: 'settle' } },
        on: {
          POWER: '/off',
          WARMER: { actions: 'warmer' },
          COOLER: { actions: 'cooler' },
        },
      },
      cooling: {
        tags: ['active', 'cooling'],
        entry: 'markCool',
        after: { REACHED: { target: '/idle', actions: 'settle' } },
        on: {
          POWER: '/off',
          WARMER: { actions: 'warmer' },
          COOLER: { actions: 'cooler' },
        },
      },
      fan: {
        tags: ['active', 'fan'],
        entry: 'markFan',
        after: { SPIN: { target: '/idle', actions: 'fanDone' } },
        on: { POWER: '/off', WARMER: { actions: 'warmer' } },
      },
    },
  },
  {
    context,
    eventsMap: type({
      POWER: 'never',
      HEAT: 'never',
      COOL: 'never',
      WARMER: 'never',
      COOLER: 'never',
      FAN: 'never',
    }),
    sync: true,
  },
);
