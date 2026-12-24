import { createContract, type } from '@bemedev/app';

import { context } from './types';

/**
 * Checkout contract: a purchase is a sequence with no skippable holes.
 */
export default createContract(
  'checkout',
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
    context,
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
);
