import { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the desk lamp machine.
 */
export const context = type({
  level: 'number',
  switches: 'number',
  message: 'string',
});

/** Inferred public deskLamp machine context. */
export type DeskLampContext = inferT<typeof context>;
