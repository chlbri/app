import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Checkout state machine built on the checkout contract.
 */
export const CheckoutMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      addCount: assign('items', { ADD: ({ context }) => context.items + 1 }),
      addTotal: assign('total', {
        ADD: ({ context, payload }) => context.total + payload,
      }),
      addMessage: assign('message', {
        ADD: ({ context, payload }) =>
          `Added a ${payload} € item. ${context.items + 1} item(s) in the bag.`,
      }),
      confirm: assign(({ context }) => ({
        ...context,
        receipt: `ORDER-${String(context.total).padStart(5, '0')} · ${context.items} item(s) · ${context.total} €`,
        message: 'Payment approved. A receipt has been issued.',
      })),
      decline: assign('message', () => 'Payment declined. No charge was made.'),
      reset: assign(() => ({
        items: 0,
        total: 0,
        receipt: '',
        message: 'New basket. Add an item to begin.',
      })),
    },
    guards: { hasItems: ({ context }) => context.items > 0 },
    delays: { APPROVE: 1_600 },
  }),
);
