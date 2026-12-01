import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A four-phase intersection controlled by time.
 *
 * The philosophy of this machine: **the clock owns the state**.
 * Every phase has an `after` transition to the next one, so the
 * intersection keeps moving even when nobody is watching. `NEXT`
 * exists only for demonstrations; `EMERGENCY` diverts the whole cycle
 * into a blinking state that the normal clock cannot leave.
 */
export const trafficLightMachine = createMachine(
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
    context: type({ switches: 'number', emergencies: 'number' }),
    eventsMap: type({ NEXT: 'never', EMERGENCY: 'never', RECOVER: 'never' }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    countSwitch: assign('switches', ({ context }) => context.switches + 1),
    countEmergency: assign('emergencies', ({ context }) => context.emergencies + 1),
  },
  delays: { CYCLE: 3_200, BLINK: 650 },
}));
