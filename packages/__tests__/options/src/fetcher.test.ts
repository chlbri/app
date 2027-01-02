import { createOptions } from '@bemedev/app-options';

import fetcher from './contracts/fetcher.fsm';
import { interpretContract, machineWithOptions } from './fixtures';

describe('#01 => fetcher', () => {
  const options = createOptions(fetcher)(({ assign }) => ({
    actors: {
      promises: {
        load: async () => {
          throw new Error('boom');
        },
      },
    },
    actions: { setError: assign('status', () => 'error') },
  }));

  const machine = machineWithOptions(fetcher, options);

  const service = interpretContract(machine, { context: { status: 'idle' } });

  test('#01 => start the service', service.start);
  test('#02 => state is idle', () => expect(service.state.value).toBe('idle'));

  test('#03 => send FETCH transitions to loading', () => {
    service.send('FETCH');
    expect(service.state.value).toBe('loading');
  });

  test('#04 => wait for the promise', async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  test('#05 => state is error', () => expect(service.state.value).toBe('error'));

  test('#06 => status is error', () => {
    expect(service.select('status')).toBe('error');
  });

  test('#07 => send RETRY', () => service.send('RETRY'));
  test('#08 => state is idle', () => expect(service.state.value).toBe('idle'));
});
