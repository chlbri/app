import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the vending machine.
 */
export const context = type({
  credit: 'number',
  product: 'string',
  purchases: 'number',
  message: 'string',
});

/** Inferred public Vending machine context. */
export type VendingContext = inferT<typeof context>;
