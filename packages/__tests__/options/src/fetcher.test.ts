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

  test('#01 => starts idle', () => {
    service.start();
    expect(service.state.value).toBe('idle');
  });

  test('#02 => FETCH enters loading', () => {
    service.send('FETCH');
    expect(service.state.value).toBe('loading');
  });

  test('#03 => the catch handler updates the context', async () => {
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(service.state.value).toBe('error');
    expect(service.select('status')).toBe('error');
  });

  test('#04 => RETRY goes back to idle', () => {
    service.send('RETRY');
    expect(service.state.value).toBe('idle');
  });
});
