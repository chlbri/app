import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { characterMachine } from './-machine';

export type CharacterService = SyncInterpreterFrom<typeof characterMachine>;

export const createCharacterService = () =>
  interpret(characterMachine, {
    context: {
      hp: 100,
      stamina: 60,
      xp: 0,
      message: 'Idle. Pick an action for the training ground.',
    },
  });
