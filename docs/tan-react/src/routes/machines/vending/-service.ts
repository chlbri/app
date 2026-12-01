import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

import { vendingMachine } from './-machine';

/**
 * Interpreter service type for the {@linkcode vendingMachine}.
 */
export type VendingService = SyncInterpreterFrom<typeof vendingMachine>;

/**
 * Creates a fresh vending interpreter with no credit, no selection and no
 * purchases.
 *
 * @returns A new type {@linkcode VendingService} waiting for a coin.
 */
export const createVendingService = () =>
  interpret(vendingMachine, {
    context: {
      credit: 0,
      product: '',
      purchases: 0,
      message: 'Insert a coin to begin.',
    },
  });
