import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the Checkout machine.
 */
export const context = type({
  items: 'number',
  total: 'number',
  receipt: 'string',
  message: 'string',
});

/** Inferred public Checkout machine context. */
export type CheckoutContext = inferT<typeof context>;
