import { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the door lock machine.
 */
export const context = type({
  attempts: 'number',
  lastCode: 'string',
  entry: 'string',
  message: 'string',
});

/** Inferred public doorLock machine context. */
export type DoorLockContext = inferT<typeof context>;
