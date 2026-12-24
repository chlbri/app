import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { CharacterMachine } from '@bemedev/machines/character';

/**
 * Interpreter handle for the character machine, carrying its full state and
 * context typing.
 *
 * Derived with type {@linkcode SyncInterpreterFrom} from
 * {@linkcode CharacterMachine}.
 */
export type CharacterService = SyncInterpreterFrom<typeof CharacterMachine>;

/**
 * Creates a fresh character interpreter at full HP with some stamina.
 *
 * @returns A new type {@linkcode CharacterService} ready to be started by the
 * page.
 */
export const createCharacterService = () =>
  interpret(CharacterMachine, {
    context: {
      hp: 100,
      stamina: 60,
      xp: 0,
      message: 'Idle. Pick an action for the training ground.',
    },
  });
