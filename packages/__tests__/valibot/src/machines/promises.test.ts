import { validate } from '@bemedev/app-valibot';

const promiseMachine = {
  initial: 'idle',
  states: {
    idle: { on: { FETCH: '/loading' } },
    loading: {
      actors: {
        load: {
          then: { target: '/done', actions: 'onLoaded' },
          catch: { target: '/error', actions: 'onFailed' },
          finally: ['onSettled'],
        },
      },
      on: { RETRY: '/idle' },
    },
    done: {},
    error: { on: { RETRY: '/idle' } },
  },
};

describe('Promise actors validation', () => {
  test('#01 => validates a config with promise actors', () => {
    expect(validate.safe(promiseMachine).success).toBe(true);
  });

  test('#02 => rejects a promise actor with an invalid target', () => {
    const invalid = {
      initial: 'idle',
      states: { idle: { actors: { load: { then: '/missing' } } } },
    };
    expect(validate.safe(invalid).success).toBe(false);
  });
});
