import { createOptions } from '@bemedev/app-options';

import timer from './contracts/timer.fsm';
import { interpretContract, machineWithOptions } from './fixtures';

beforeAll(() => {
  vi.useFakeTimers();
});

afterAll(() => {
  vi.useRealTimers();
});

describe('#01 => timer', () => {
  const options = createOptions(timer)(() => ({ delays: { DELAY: 100 } }));
  const service = interpretContract(machineWithOptions(timer, options));

  test('#01 => start the service', service.start);
  test('#02 => state is idle', () => expect(service.state.value).toBe('idle'));
  test('#03 => send START', () => service.send('START'));
  test('#04 => state is waiting', () => expect(service.state.value).toBe('waiting'));

  test('#05 => advance timers by 0', async () => {
    await vi.advanceTimersByTimeAsync(0);
  });

  test('#06 => state is waiting', () => expect(service.state.value).toBe('waiting'));

  test('#07 => advance timers by 100', async () => {
    await vi.advanceTimersByTimeAsync(100);
  });

  test('#08 => state is done', () => expect(service.state.value).toBe('done'));
});
