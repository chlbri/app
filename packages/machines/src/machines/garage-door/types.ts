import { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the garage door machine.
 */
export const context = type({ opens: 'number', message: 'string' });

/** Inferred public garageDoor machine context. */
export type GarageDoorContext = inferT<typeof context>;
