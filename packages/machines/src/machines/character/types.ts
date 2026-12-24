import type { inferT } from '@bemedev/app/types';
import { type } from '@bemedev/app/typings';

/**
 * Public context of the Character machine.
 */
export const context = type({
  hp: 'number',
  stamina: 'number',
  xp: 'number',
  message: 'string',
});

/** Inferred public Character machine context. */
export type CharacterContext = inferT<typeof context>;
