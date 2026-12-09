import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

export const sampleContract = createContract(
  'signIn',
  {
    initial: 'idle',
    states: {
      idle: { on: { SUBMIT: '/authenticating' } },
      authenticating: {
        initial: 'checking',
        states: {
          checking: { on: { VERIFY: '/authenticating/verifying' } },
          verifying: { on: { RETRY: '/authenticating/checking' } },
        },
        on: { SUCCESS: '/signedIn', FAILURE: '/error' },
      },
      signedIn: { on: { SIGN_OUT: '/idle' } },
      error: { on: { RETRY: '/authenticating' } },
    },
  },
  {
    eventsMap: type({
      SUBMIT: 'never',
      VERIFY: 'never',
      RETRY: 'never',
      SUCCESS: 'never',
      FAILURE: 'never',
      SIGN_OUT: 'never',
    }),
    sync: true,
  },
);
