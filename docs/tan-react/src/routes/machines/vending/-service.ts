import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { vendingMachine } from './-machine';

export type VendingService = SyncInterpreterFrom<typeof vendingMachine>;

export const createVendingService = () =>
  interpret(vendingMachine, {
    context: {
      credit: 0,
      product: '',
      purchases: 0,
      message: 'Insert a coin to begin.',
    },
  });
