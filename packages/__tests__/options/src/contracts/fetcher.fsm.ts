import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

/**
 * Fetcher machine.
 *
 * Exercises a promise actor: the source rejects, the `catch` transition
 * updates the context through an action and moves the machine to the error
 * state.
 */
export default createContract(
  'fetcher',
  {
    initial: 'idle',
    states: {
      idle: { on: { FETCH: '/loading' } },
      loading: {
        actors: {
          load: { then: '/done', catch: { target: '/error', actions: 'setError' } },
        },
        on: { RETRY: '/idle' },
      },
      done: {},
      error: { on: { RETRY: '/idle' } },
    },
  },
  {
    context: type({ status: 'string' }),
    eventsMap: type({ FETCH: 'never', RETRY: 'never' }),
    actorsMap: type({ promises: { load: { then: 'never', catch: 'string' } } }),
  },
);
