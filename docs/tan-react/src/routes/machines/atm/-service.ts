import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { AtmMachine } from '@bemedev/machines/atm';

/**
 * Interpreter handle for the ATM machine, carrying its full state and
 * context typing.
 *
 * Derived with type {@linkcode SyncInterpreterFrom} from
 * {@linkcode AtmMachine}.
 */
export type AtmService = SyncInterpreterFrom<typeof AtmMachine>;

/**
 * Creates a fresh ATM interpreter seeded with a €240 balance and an empty
 * session.
 *
 * @returns A new type {@linkcode AtmService} ready to be started by the page.
 */
export const createAtmService = () =>
  interpret(AtmMachine, {
    context: {
      attempts: 0,
      balance: 240,
      amount: 0,
      message: 'Insert your card to begin.',
    },
  });
