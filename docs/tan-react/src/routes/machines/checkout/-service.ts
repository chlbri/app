import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { checkoutMachine } from './-machine';

/**
 * Interpreter handle for the checkout machine, carrying its full state and
 * context typing.
 *
 * Derived with type {@linkcode SyncInterpreterFrom} from
 * {@linkcode checkoutMachine}.
 */
export type CheckoutService = SyncInterpreterFrom<typeof checkoutMachine>;

/**
 * Creates a fresh checkout interpreter with an empty basket and no receipt.
 *
 * @returns A new type {@linkcode CheckoutService} ready to be started by the
 * page.
 */
export const createCheckoutService = () =>
  interpret(checkoutMachine, {
    context: {
      items: 0,
      total: 0,
      receipt: '',
      message: 'Basket empty. Add an item to begin.',
    },
  });
