import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import { constructTests } from '@bemedev/app-vitest';
import { DEFAULT_MAX_TIME_PROMISE } from '@bemedev/app/constants';
import { returnFalse } from '@bemedev/app/guards';

const DELAY = 1000;

describe('after', () => {
  beforeAll(() => {
    vi.useFakeTimers();
  });

  describe('#01 => simple', () => {
    let machine: any = createMachine(
      {
        initial: 'idle',
        states: { idle: { after: { DELAY: '/active' } }, active: {} },
      },
      {},
    );

    machine = machine.provideOptions(() => ({ delays: { DELAY } }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => advance timers by 0 ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#03 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#04 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#05 => value is active', () => {
      expect(service.state.value).toEqual('active');
    });
  });

  describe('#02 => complex, two delays', () => {
    let machine: any = createMachine(
      {
        initial: 'idle',
        states: {
          idle: { after: { DELAY1: '/result1', DELAY2: '/result2' } },
          result1: {},
          result2: {},
        },
      },
      {},
    );

    machine = machine.provideOptions(() => ({
      delays: { DELAY1: DELAY * 3, DELAY2: DELAY * 2 },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => advance timers by 0 ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#03 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#04 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#05 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#06 => advance timers by DELAY again', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#07 => value is result2', () => {
      expect(service.state.value).toEqual('result2');
    });
  });

  describe('#03 => complex, two delays with parameters', () => {
    let machine: any = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            after: {
              DELAY: { guards: 'returnFalse', target: '/result1' },
              DELAY2: '/result2',
            },
          },
          result1: {},
          result2: {},
        },
      },
      {},
    );

    machine = machine.provideOptions(() => ({
      delays: { DELAY, DELAY2: DELAY * 4 },
      guards: { returnFalse },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => advance timers by 0 ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#03 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#04 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#05 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#06 => advance timers by DELAY * 3', async () => {
      await vi.advanceTimersByTimeAsync(DELAY * 3);
    });

    test('#07 => value is result2', () => {
      expect(service.state.value).toEqual('result2');
    });
  });

  describe('#04 => Inside the remainings', () => {
    let machine: any = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            after: { DELAY2: { target: '/active' } },
            on: { NEXT: '/active' },
          },
          active: { on: { NEXT: '/idle' } },
        },
      },
      {},
    );

    machine = machine.provideOptions(() => ({ delays: { DELAY2: DELAY * 3 } }));

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => advance timers by 0 ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#03 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#04 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#05 => send NEXT', () => service.send('NEXT'));

    test('#06 => advance timers by 0 ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#07 => value is active', () => {
      expect(service.state.value).toEqual('active');
    });

    test('#08 => advance timers by DELAY * 4', async () => {
      await vi.advanceTimersByTimeAsync(DELAY * 4);
    });

    test('#09 => value is active', () => {
      expect(service.state.value).toEqual('active');
    });

    test('#10 => send NEXT', () => service.send('NEXT'));

    test('#11 => advance timers by 0 ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#12 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#13 => advance timers by DELAY * 3', async () => {
      await vi.advanceTimersByTimeAsync(DELAY * 3);
    });

    test('#14 => value is active', () => {
      expect(service.state.value).toEqual('active');
    });
  });

  describe('#05 => after transition - delay is too long', () => {
    let machine: any = createMachine(
      {
        initial: 'idle',
        states: { idle: { after: { DELAY: '/active' } }, active: {} },
      },
      {},
    );

    machine = machine.provideOptions(() => ({
      delays: { DELAY: DEFAULT_MAX_TIME_PROMISE * 1.1 },
    }));

    const service = interpret(machine);

    test('#01 => start', service.start);
    test('#02 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#03 => warnings collector size is 1', () => {
      expect(service._warningsCollector?.size).toBe(1);
    });

    test('#04 => warnings collector contains the message', () => {
      expect(service._warningsCollector).toContain('Delay DELAY is too long');
    });

    test('#05 => advance timers by the long delay', () => {
      vi.advanceTimersByTime(DEFAULT_MAX_TIME_PROMISE * 1.2);
    });

    test('#06 => advance to next timer', vi.advanceTimersToNextTimer);

    test('#07 => warn warnings collector', () => {
      console.warn(service._warningsCollector);
    });

    test('#08 => stop', service.stop);
  });

  describe('#06 => not-defined', () => {
    const machine: any = createMachine(
      {
        initial: 'idle',
        states: { idle: { after: { DELAY: '/active' } }, active: {} },
      },
      {},
    );

    const service = interpret(machine);

    test('#01 => start', service.start);

    test('#02 => advance timers by 0 ms', async () => {
      await vi.advanceTimersByTimeAsync(0);
    });

    test('#03 => value is idle', () => expect(service.state.value).toEqual('idle'));

    test('#04 => advance timers by 100_000 ms', async () => {
      await vi.advanceTimersByTimeAsync(100_000);
    });

    test('#05 => value is idle', () => expect(service.state.value).toEqual('idle'));
  });

  describe('#07 => always and after conflict on state with context', () => {
    const machine: any = createMachine(
      {
        initial: 'idle',
        states: {
          idle: {
            always: [
              { guards: 'checkCount', target: '/alwaysTarget' },
              { guards: 'returnFalse', target: '/neverTarget' },
            ],
            after: { DELAY: '/afterTarget' },
          },
          alwaysTarget: {},
          afterTarget: {},
          neverTarget: {},
        },
      },
      { context: type({ count: 'number', limit: 'number' }) },
    ).provideOptions(() => ({
      delays: { DELAY },
      guards: {
        returnFalse: false,
        checkCount: ({ context }) => context.count >= context.limit,
      },
    }));

    describe('#01 => Always target', () => {
      const service1 = interpret(machine, { context: { count: 5, limit: 5 } });

      const { start, waiter, useStateValue, changeIndex } = constructTests(
        service1,
        ({ waiter }) => ({ waiter: waiter(DELAY) }),
      );
      test(...start());
      test(...useStateValue('alwaysTarget'));
      test(...waiter());
      test(...useStateValue('alwaysTarget'));
      test(...waiter(10));
      test(...useStateValue('alwaysTarget'));
      test('#06 => count is "5"', () => expect(service1.context.count).toBe(5));
      test(...changeIndex(prev => prev + 2));
      test(...waiter());
      test(...useStateValue('alwaysTarget'));
      test(...waiter(10));
      test(...useStateValue('alwaysTarget'));
    });

    describe('#02 => After target', () => {
      const service1 = interpret(machine, { context: { count: 2, limit: 5 } });

      const { start, waiter, useStateValue } = constructTests(
        service1,
        ({ waiter }) => ({ waiter: waiter(DELAY) }),
      );
      test(...start());
      test(...useStateValue('idle'));
      test(...waiter());
      test(...useStateValue('afterTarget'));
      test(...waiter(10));
      test(...useStateValue('afterTarget'));
    });
  });
});

afterAll(() => vi.useRealTimers());
