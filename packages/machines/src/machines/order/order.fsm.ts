import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Order state machine built on the order contract.
 */
export const OrderMachine = createMachine(contract).provideOptions(({ assign }) => ({
  actions: {
    pick: assign(({ context }) => ({
      ...context,
      moves: context.moves + 1,
      message: '#ORD-2048 picked from the shelf. One tote, one scanner beep.',
    })),
    pack: assign(({ context }) => ({
      ...context,
      moves: context.moves + 1,
      message: 'Packed with recycled paper. The label is on its way.',
    })),
    ship: assign(({ context }) => ({
      ...context,
      moves: context.moves + 1,
      message: 'Handed to the carrier. The tracking page is live.',
    })),
    deliver: assign(({ context }) => ({
      ...context,
      moves: context.moves + 1,
      message: 'Delivered. The pipeline reached its terminal state.',
    })),
    back: assign(({ context }) => ({
      ...context,
      moves: context.moves + 1,
      message: 'Moved one step back for a quality check.',
    })),
    returned: assign(({ context }) => ({
      ...context,
      moves: 0,
      message: 'Return accepted. A fresh order starts at the shelf.',
    })),
    reset: assign(({ context }) => ({
      ...context,
      moves: 0,
      message: 'Order reset. Waiting for the picker.',
    })),
  },
  delays: { PICK: 1_200, PACK: 1_700, SHIP: 2_000, DELIVER: 2_400 },
}));
