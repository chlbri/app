import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the rocket machine.
 */
export const context = type({
  countdown: 'number',
  fuel: 'number',
  messages: 'number',
  message: 'string',
});

/** Inferred public rocket machine context. */
export type RocketContext = inferT<typeof context>;
