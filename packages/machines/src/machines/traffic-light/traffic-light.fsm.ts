import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Traffic light state machine built on the traffic-light contract.
 */
export const TrafficLightMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      countSwitch: assign('switches', ({ context }) => context.switches + 1),
      countEmergency: assign(
        'emergencies',
        ({ context }) => context.emergencies + 1,
      ),
    },
    delays: { CYCLE: 3_200, BLINK: 650 },
  }),
);
