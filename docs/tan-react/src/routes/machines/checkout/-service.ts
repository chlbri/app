import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { checkoutMachine } from './-machine';

export type CheckoutService = SyncInterpreterFrom<typeof checkoutMachine>;

export const createCheckoutService = () =>
  interpret(checkoutMachine, {
    context: {
      items: 0,
      total: 0,
      receipt: '',
      message: 'Basket empty. Add an item to begin.',
    },
  });
