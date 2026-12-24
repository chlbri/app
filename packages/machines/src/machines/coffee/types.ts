import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the Coffee machine.
 */
export const context = type({
  recipe: 'string',
  cup: 'string',
  cupTone: 'string',
  shakes: 'number',
  water: 'number',
  beans: 'number',
  cups: 'number',
  message: 'string',
});

/** Inferred public Coffee machine context. */
export type CoffeeContext = inferT<typeof context>;
