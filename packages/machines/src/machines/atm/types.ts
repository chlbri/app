import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the ATM machine.
 */
export const context = type({
  attempts: 'number',
  balance: 'number',
  amount: 'number',
  message: 'string',
});

/** Inferred public Atm machine context. */
export type AtmContext = inferT<typeof context>;
