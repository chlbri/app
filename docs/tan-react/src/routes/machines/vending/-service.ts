import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { VendingMachine } from '@bemedev/machines/vending';

/**
 * Interpreter service type for the {@linkcode VendingMachine}.
 */
export type VendingService = SyncInterpreterFrom<typeof VendingMachine>;

/**
 * Creates a fresh vending interpreter with no credit, no selection and no
 * purchases.
 *
 * @returns A new type {@linkcode VendingService} waiting for a coin.
 */
export const createVendingService = () =>
  interpret(VendingMachine, {
    context: {
      credit: 0,
      product: '',
      purchases: 0,
      message: 'Insert a coin to begin.',
    },
  });
