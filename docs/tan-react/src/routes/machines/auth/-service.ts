import { interpret } from '@bemedev/app';
import type { InterpreterFrom } from '@bemedev/app/types';
import { AuthMachine } from '@bemedev/machines/auth';

/**
 * Interpreter handle for the authentication machine, carrying its full
 * state and context typing.
 *
 * Derived with type {@linkcode InterpreterFrom} from
 * {@linkcode AuthMachine}.
 */
export type AuthService = InterpreterFrom<typeof AuthMachine>;

/**
 * Creates a fresh authentication interpreter with no session and an empty
 * email.
 *
 * @returns A new type {@linkcode AuthService} ready to be started by the page.
 */
export const createAuthService = () =>
  interpret(AuthMachine, {
    context: {
      email: '',
      attempts: 0,
      message: 'No session. Enter an email to begin.',
    },
  });
