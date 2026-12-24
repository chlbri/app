import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Vending state machine built on the vending contract.
 */
export const VendingMachine = createMachine(contract).provideOptions(
  ({ assign }) => ({
    actions: {
      credit: assign('credit', {
        INSERT: ({ context, payload }) => context.credit + payload,
      }),
      choose: assign('product', { SELECT: ({ payload }) => payload.name }),
      charge: assign('credit', {
        SELECT: ({ context, payload }) => context.credit - payload.price,
      }),
      insufficient: assign(
        'message',
        () => 'Not enough credit — select a cheaper item or insert more coins.',
      ),
      refund: assign(({ context }) => ({
        ...context,
        credit: 0,
        product: '',
        message: 'Refunded. The credit slot is empty again.',
      })),
      deliver: assign(({ context }) => ({
        ...context,
        purchases: context.purchases + 1,
        message: `${context.product} dispensed. Enjoy.`,
        product: '',
      })),
    },
    guards: {
      canAfford: {
        SELECT: ({ context, payload }) => context.credit >= payload.price,
      },
    },
    delays: { DROP: 1_300 },
  }),
);
