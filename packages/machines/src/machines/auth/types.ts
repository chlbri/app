import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the Auth machine.
 */
export const context = type({
  email: 'string',
  attempts: 'number',
  message: 'string',
});

/** Inferred public Auth machine context. */
export type AuthContext = inferT<typeof context>;
