import { createMachine } from '@bemedev/app';

import contract from './contract.fsm';

/**
 * Auth state machine built on the auth contract.
 */
export const AuthMachine = createMachine(contract).provideOptions(({ assign }) => ({
  actions: {
    setEmail: assign('email', { LOGIN: ({ payload }) => payload }),
    welcome: assign(({ context }) => ({
      ...context,
      attempts: 0,
      message: `Welcome, ${context.email}. Session token issued.`,
    })),
    fail: assign(({ context }) => ({
      ...context,
      attempts: context.attempts + 1,
      message: 'Credentials rejected. The server returned 401.',
    })),
    retry: assign('message', () => 'Retrying the handshake…'),
    exhausted: assign(
      'message',
      () => 'Retry budget exhausted. Start over from signed out.',
    ),
    cancel: assign('message', () => 'Login cancelled by the visitor.'),
    reset: assign(({ context }) => ({
      ...context,
      attempts: 0,
      message: 'Signed out. No token is held in memory.',
    })),
  },
  guards: {
    canRetry: ({ context }) => context.attempts > 0 && context.attempts < 3,
  },
}));
