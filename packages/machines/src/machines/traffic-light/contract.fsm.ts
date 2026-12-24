import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Traffic light contract: the clock owns the state.
 */
export default createContract(
  'traffic-light',
  {
    initial: 'red',
    states: {
      red: {
        tags: ['stop', 'timed'],
        after: { CYCLE: '/redAmber' },
        on: {
          NEXT: { target: '/redAmber', actions: 'countSwitch' },
          EMERGENCY: { target: '/flashingOn', actions: 'countEmergency' },
        },
      },
      redAmber: {
        tags: ['stop', 'caution', 'timed'],
        after: { CYCLE: '/green' },
        on: {
          NEXT: { target: '/green', actions: 'countSwitch' },
          EMERGENCY: { target: '/flashingOn', actions: 'countEmergency' },
        },
      },
      green: {
        tags: ['go', 'timed'],
        after: { CYCLE: '/amber' },
        on: {
          NEXT: { target: '/amber', actions: 'countSwitch' },
          EMERGENCY: { target: '/flashingOn', actions: 'countEmergency' },
        },
      },
      amber: {
        tags: ['caution', 'timed'],
        after: { CYCLE: '/red' },
        on: {
          NEXT: { target: '/red', actions: 'countSwitch' },
          EMERGENCY: { target: '/flashingOn', actions: 'countEmergency' },
        },
      },
      flashingOn: {
        tags: ['emergency'],
        after: { BLINK: '/flashingOff' },
        on: { RECOVER: '/red', NEXT: { target: '/red', actions: 'countSwitch' } },
      },
      flashingOff: {
        tags: ['emergency'],
        after: { BLINK: '/flashingOn' },
        on: { RECOVER: '/red', NEXT: { target: '/red', actions: 'countSwitch' } },
      },
    },
  },
  {
    context,
    eventsMap: type({ NEXT: 'never', EMERGENCY: 'never', RECOVER: 'never' }),
    sync: true,
  },
);
