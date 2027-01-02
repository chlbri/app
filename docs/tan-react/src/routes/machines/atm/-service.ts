import { interpret } from '@bemedev/app';
import type { InterpreterFrom } from '@bemedev/app/types';
import { AtmMachine } from '@bemedev/machines/atm';

/**
 * Interpreter handle for the ATM machine, carrying its full state and
 * context typing.
 *
 * Derived with type {@linkcode InterpreterFrom} from
 * {@linkcode AtmMachine}.
 */
export type AtmService = InterpreterFrom<typeof AtmMachine>;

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
