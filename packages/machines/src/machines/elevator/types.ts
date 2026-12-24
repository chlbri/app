import { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the elevator machine.
 */
export const context = type({
  floor: 'number',
  target: 'number',
  trips: 'number',
  message: 'string',
});

/** Inferred public elevator machine context. */
export type ElevatorContext = inferT<typeof context>;
