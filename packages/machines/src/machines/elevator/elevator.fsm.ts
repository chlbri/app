import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Elevator state machine built on the elevator contract.
 */
export const ElevatorMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      setTarget: assign('target', { CALL: ({ payload }) => payload }),
      arrive: assign(({ context }) => ({
        ...context,
        floor: context.target,
        trips: context.trips + 1,
        message: `Doors opening at floor ${context.target}.`,
      })),
      stopEmergency: assign('message', () => 'Emergency stop. Cabin frozen.'),
      reset: assign(({ context }) => ({
        ...context,
        target: context.floor,
        message: 'Service restored. Cabin idle.',
      })),
    },
    guards: {
      above: { CALL: ({ context, payload }) => payload > context.floor },
      below: { CALL: ({ context, payload }) => payload < context.floor },
    },
    delays: { ARRIVE: 1_400, HOLD: 2_500 },
  }),
);
