import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A credit-first vending machine.
 *
 * The philosophy of this machine: **money is context, purchase is a path**.
 * Coins accumulate in `credit` (assign), a selection is only allowed when a
 * guard says the credit covers the price, and the dispense delay is a real
 * transition that can be observed while it runs.
 */
export const vendingMachine = createMachine(
  {
    initial: 'idle',
    states: {
      idle: {
        tags: ['waiting'],
        on: { INSERT: { target: '/credited', actions: 'credit' } },
      },
      credited: {
        tags: ['waiting', 'paid'],
        on: {
          INSERT: { actions: 'credit' },
          SELECT: [
            {
              guards: 'canAfford',
              target: '/dispensing',
              actions: ['choose', 'charge'],
            },
            { target: '/error', actions: 'insufficient' },
          ],
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
      dispensing: {
        tags: ['busy'],
        after: { DROP: { target: '/credited', actions: 'deliver' } },
      },
      error: {
        tags: ['failed'],
        on: {
          ACK: { target: '/credited' },
          CANCEL: { target: '/idle', actions: 'refund' },
        },
      },
    },
  },
  {
    context: type({
      credit: 'number',
      product: 'string',
      purchases: 'number',
      message: 'string',
    }),
    eventsMap: type({
      INSERT: 'number',
      SELECT: { name: 'string', price: 'number' },
      CANCEL: 'never',
      ACK: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
    canAfford: { SELECT: ({ context, payload }) => context.credit >= payload.price },
  },
  delays: { DROP: 1_300 },
}));
