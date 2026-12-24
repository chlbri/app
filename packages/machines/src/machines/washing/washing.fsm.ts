import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Washing state machine built on the washing contract.
 */
export const WashingMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      start: assign(({ context }) => ({
        ...context,
        program: 'Cotton · 40 °C',
        doorOpen: false,
        message: 'Cycle started. The door is locked for the duration.',
      })),
      rinse: assign('message', () => 'Wash complete. Rinsing the fibres.'),
      spin: assign('message', () => 'Rinse water drained. Spinning at 1200 rpm.'),
      finish: assign(({ context }) => ({
        ...context,
        cycles: context.cycles + 1,
        message: 'Cycle complete. Open the door when ready.',
      })),
      stop: assign('message', () => 'Cycle stopped. The drum is idle again.'),
      toggleDoor: assign(({ context }) => ({
        ...context,
        doorOpen: !context.doorOpen,
        message: context.doorOpen ? 'Door closed. You can start.' : 'Door open.',
      })),
      doorBlocked: assign(
        'message',
        () => 'Close the door before starting a cycle.',
      ),
      reset: assign(({ context }) => ({
        ...context,
        program: 'none',
        doorOpen: false,
        message: 'Machine reset. Ready for a new load.',
      })),
    },
    guards: { doorClosed: ({ context }) => !context.doorOpen },
    delays: { WASH: 2_000, RINSE: 1_500, SPIN: 1_800 },
  }),
);
