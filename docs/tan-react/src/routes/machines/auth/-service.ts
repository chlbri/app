import { interpret } from '@bemedev/app';
import type { SyncInterpreterFrom } from '@bemedev/app/types';
import { authMachine } from './-machine';

export type AuthService = SyncInterpreterFrom<typeof authMachine>;

export const createAuthService = () =>
  interpret(authMachine, {
    context: {
      email: '',
      attempts: 0,
      message: 'No session. Enter an email to begin.',
    },
  });
