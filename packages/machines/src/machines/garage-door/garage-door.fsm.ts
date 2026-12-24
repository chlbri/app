import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Garage door state machine built on the garage-door contract.
 */
export const GarageDoorMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      startOpening: assign('message', () => 'Motor engaged. The door is going up.'),
      reverseDown: assign(
        'message',
        () => 'Reversed mid-flight. The door is going down.',
      ),
      startClosing: assign(
        'message',
        () => 'Motor engaged. The door is going down.',
      ),
      reverseUp: assign(
        'message',
        () => 'Reversed mid-flight. The door is going up.',
      ),
      arrivedOpen: assign(({ context }) => ({
        ...context,
        opens: context.opens + 1,
        message: 'Arrived. The garage is open.',
      })),
      arrivedClosed: assign('message', () => 'Arrived. The garage is closed.'),
      alreadyOpen: assign('message', () => 'The door is already open.'),
      alreadyClosed: assign('message', () => 'The door is already closed.'),
      alreadyOpening: assign('message', () => 'The door is already opening.'),
      alreadyClosing: assign('message', () => 'The door is already closing.'),
    },
    delays: { ARRIVE: 1_500 },
  }),
);
