import { interpret } from '@bemedev/app';

import afterMachine from './after.machine';
import alwaysMachine from './always.machine';
import eventMachine from './event.machine';

const DELAY = 1000;
const initialValue = { atomic: {}, compound: 'idle' };
const expectedValue = { atomic: {}, compound: 'advanced' };

describe('parallel atomic transitions', () => {
  beforeAll(() => vi.useFakeTimers());
  afterAll(() => vi.useRealTimers());

  describe('#01 => always', () => {
    const service = interpret(alwaysMachine);

    test('#01 => starts and drives compound to its non-initial sibling', async () => {
      service.start();
      await vi.advanceTimersByTimeAsync(0);
      expect(service.state.value).toStrictEqual(expectedValue);
    });
  });

  describe('#02 => after', () => {
    const machine = afterMachine.provideOptions(() => ({ delays: { DELAY } }));
    const service = interpret(machine);

    test('#01 => starts in the compound initial state', async () => {
      service.start();
      await vi.advanceTimersByTimeAsync(0);
      expect(service.state.value).toStrictEqual(initialValue);
    });

    test('#02 => drives compound to its non-initial sibling after delay', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
      expect(service.state.value).toStrictEqual(expectedValue);
    });
  });

  describe('#03 => event', () => {
    const service = interpret(eventMachine);

    test('#01 => starts in the compound initial state', async () => {
      service.start();
      expect(service.state.value).toStrictEqual(initialValue);
    });

    test('#02 => drives compound to its non-initial sibling on event', async () => {
      await service.send('DRIVE');
      expect(service.state.value).toStrictEqual(expectedValue);
    });
  });
});
