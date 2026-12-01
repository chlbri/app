import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

/**
 * An authentication session.
 *
 * The philosophy of this machine: **the network is an event source, not a
 * flag**. `signingIn` does not own a loading boolean; it waits for either
 * `SUCCESS` or `FAILURE`. Retrying is a guarded loop with a finite budget.
 */
export const authMachine = createMachine(
  {
    initial: 'signedOut',
    states: {
      signedOut: {
        tags: ['anonymous'],
        on: { LOGIN: { target: '/signingIn', actions: 'setEmail' } },
      },
      signingIn: {
        tags: ['busy', 'anonymous'],
        on: {
          SUCCESS: { target: '/signedIn', actions: 'welcome' },
          FAILURE: { target: '/error', actions: 'fail' },
          CANCEL: { target: '/signedOut', actions: 'cancel' },
        },
      },
      signedIn: {
        tags: ['authenticated'],
        on: { LOGOUT: { target: '/signedOut', actions: 'reset' } },
      },
      error: {
        tags: ['failed', 'anonymous'],
        on: {
          RETRY: [
            { guards: 'canRetry', target: '/signingIn', actions: 'retry' },
            { actions: 'exhausted' },
          ],
          CANCEL: { target: '/signedOut', actions: 'reset' },
        },
      },
    },
  },
  {
    context: type({ email: 'string', attempts: 'number', message: 'string' }),
    eventsMap: type({
      LOGIN: 'string',
      SUCCESS: 'never',
      FAILURE: 'never',
      RETRY: 'never',
      CANCEL: 'never',
      LOGOUT: 'never',
    }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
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
