import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the washing machine.
 */
export const context = type({
  program: 'string',
  cycles: 'number',
  doorOpen: 'boolean',
  message: 'string',
});

/** Inferred public Washing machine context. */
export type WashingContext = inferT<typeof context>;
