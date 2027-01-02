import { createOptions } from '@bemedev/app-options';

import auth from './contracts/auth.fsm';
import { interpretContract, machineWithOptions } from './fixtures';

describe('#01 => auth', () => {
  const options = createOptions(auth)(({ assign, isDefined }) => ({
    actions: { setUser: assign('user', { LOGIN: ({ payload }) => payload.name }) },
    guards: { hasToken: isDefined('pContext.token') },
  }));

  const machine = machineWithOptions(auth, options);

  const service = interpretContract(machine, {
    context: { user: '' },
    pContext: { token: 'secret' },
  });

  test('#01 => start the service', service.start);

  test('#02 => state is anonymous', () => {
    expect(service.state.value).toBe('anonymous');
  });

  test('#03 => send LOGIN', async () => {
    await service.send({ type: 'LOGIN', payload: { name: 'bri' } });
  });

  test('#04 => state is authenticated', () => {
    expect(service.state.value).toBe('authenticated');
  });

  test('#05 => user is bri', () => expect(service.select('user')).toBe('bri'));

  test('#06 => send LOGOUT', async () => {
    await service.send('LOGOUT');
  });

  test('#07 => state is anonymous', () => {
    expect(service.state.value).toBe('anonymous');
  });
});

describe('#02 => auth without a token', () => {
  const options = createOptions(auth)(({ isDefined }) => ({
    guards: { hasToken: isDefined('pContext.token') },
  }));

  const machine = machineWithOptions(auth, options);

  const service = interpretContract(machine, {
    context: { user: '' },
    pContext: {} as any,
  });

  test('#01 => start the service', service.start);

  test('#02 => send LOGIN', async () => {
    await service.send({ type: 'LOGIN', payload: { name: 'bri' } });
  });

  test('#03 => state is anonymous', () => {
    expect(service.state.value).toBe('anonymous');
  });

  test('#04 => user is empty', () => expect(service.select('user')).toBe(''));
});
