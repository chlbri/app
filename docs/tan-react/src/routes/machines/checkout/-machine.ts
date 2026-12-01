import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * A checkout funnel.
 *
 * The philosophy of this machine: **a purchase is a sequence with no
 * skippable holes**. The cart cannot move to shipping while empty, the
 * payment step cannot be reached backwards by accident, and the processing
 * state waits for exactly one external outcome.
 */
export const checkoutMachine = createMachine(
  {
    initial: 'cart',
    on: { RESET: { target: '/cart', actions: 'reset' } },
    states: {
      cart: {
        tags: ['editing', 'shopping'],
        on: {
          ADD: { actions: ['addCount', 'addTotal', 'addMessage'] },
          NEXT: { guards: 'hasItems', target: '/shipping' },
        },
      },
      shipping: {
        tags: ['editing', 'shopping'],
        on: { NEXT: { target: '/payment' }, BACK: { target: '/cart' } },
      },
      payment: {
        tags: ['editing', 'shopping'],
        on: { PAY: { target: '/processing' }, BACK: { target: '/shipping' } },
      },
      processing: {
        tags: ['busy'],
        after: { APPROVE: { target: '/success', actions: 'confirm' } },
        on: { FAIL: { target: '/failed', actions: 'decline' } },
      },
      success: {
        tags: ['done'],
        on: { RETRY: { target: '/cart', actions: 'reset' } },
      },
      failed: {
        tags: ['failed'],
        on: { RETRY: { target: '/processing' }, BACK: { target: '/payment' } },
      },
    },
  },
  {
    context: type({
      items: 'number',
      total: 'number',
      receipt: 'string',
      message: 'string',
    }),
    eventsMap: type({
      ADD: 'number',
      NEXT: 'never',
      BACK: 'never',
      PAY: 'never',
      FAIL: 'never',
      RETRY: 'never',
      RESET: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
}));
