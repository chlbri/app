import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * An order fulfilment pipeline.
 *
 * The philosophy of this machine: **progress is a chain of states**.
 * Each warehouse step exists only after the previous one completed, and
 * every step can also be triggered by time. There is no numeric progress
 * variable that can disagree with the packing line.
 */
export const orderMachine = createMachine(
  {
    initial: 'placed',
    on: { RESET: { target: '/placed', actions: 'reset' } },
    states: {
      placed: {
        tags: ['warehouse', 'waiting'],
        after: { PICK: { target: '/picking', actions: 'pick' } },
        on: { ADVANCE: { target: '/picking', actions: 'pick' } },
      },
      picking: {
        tags: ['warehouse', 'busy'],
        after: { PACK: { target: '/packed', actions: 'pack' } },
        on: {
          ADVANCE: { target: '/packed', actions: 'pack' },
          BACK: { target: '/placed', actions: 'back' },
        },
      },
      packed: {
        tags: ['warehouse', 'busy'],
        after: { SHIP: { target: '/shipped', actions: 'ship' } },
        on: {
          ADVANCE: { target: '/shipped', actions: 'ship' },
          BACK: { target: '/picking', actions: 'back' },
        },
      },
      shipped: {
        tags: ['transit', 'busy'],
        after: { DELIVER: { target: '/delivered', actions: 'deliver' } },
        on: {
          ADVANCE: { target: '/delivered', actions: 'deliver' },
          BACK: { target: '/packed', actions: 'back' },
        },
      },
      delivered: {
        tags: ['done'],
        on: { RETURN: { target: '/placed', actions: 'returned' } },
      },
    },
  },
  {
    context: type({ orderId: 'string', moves: 'number', message: 'string' }),
    eventsMap: type({
      ADVANCE: 'never',
      BACK: 'never',
      RETURN: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
