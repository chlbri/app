import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the order machine.
 */
export const context = type({
  orderId: 'string',
  moves: 'number',
  message: 'string',
});

/** Inferred public order machine context. */
export type OrderContext = inferT<typeof context>;
