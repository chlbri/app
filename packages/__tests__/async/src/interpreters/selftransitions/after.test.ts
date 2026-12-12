import { interpret } from '@bemedev/app';
import { constructTests } from '@bemedev/app-vitest';
import { DEFAULT_MAX_TIME_PROMISE } from '@bemedev/app/constants';
import { returnFalse } from '@bemedev/app/guards';

import _machine1 from './after.1.machine';
import _machine2 from './after.2.machine';
import _machine3 from './after.3.machine';
import _machine4 from './after.4.machine';
import _machine5 from './after.5.machine';

const DELAY = 1000;

vi.useFakeTimers();

describe('after', () => {
  beforeAll(() => {});

  describe('#01 => simple', () => {
    let machine: any = _machine1;

    machine = machine.provideOptions(() => ({ delays: { DELAY } }));

    const service = interpret(machine);

    const { useStateValue, useWaiter, start, stop } = constructTests(
      service,
      ({ waiter }) => ({ useWaiter: waiter(DELAY) }),
    );

    test(...start());
    test(...useStateValue('idle'));
    test(...useWaiter());
    test(...useStateValue('active'));
    test(...stop());
  });

  describe('#02 => complex, two delays', () => {
    let machine: any = _machine2;

    machine = machine.provideOptions(() => ({
      delays: { DELAY1: DELAY * 3, DELAY2: DELAY * 2 },
    }));

    const service = interpret(machine);

    const { useStateValue, useWaiter, start } = constructTests(
      service,
      ({ waiter }) => ({ useWaiter: waiter(DELAY) }),
    );

    test(...start());
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...useStateValue('result2'));
    test(...useWaiter(10));
    test(...useStateValue('result2'));
  });

  describe('#03 => complex, two delays with parameters', () => {
    let machine: any = _machine3;
    machine = machine.provideOptions(() => ({
      delays: { DELAY, DELAY2: DELAY * 4 },
      guards: { returnFalse },
    }));

    const service = interpret(machine);

    const { useStateValue, useWaiter, start } = constructTests(
      service,
      ({ waiter }) => ({ useWaiter: waiter(DELAY) }),
    );

    test(...start());
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...useStateValue('idle'));
    test(...useWaiter(2));
    test(...useStateValue('result2'));
    test(...useWaiter(12));
    test(...useStateValue('result2'));
  });

  describe('#04 => Inside the remainings', () => {
    vi.useRealTimers();
    let machine: any = _machine4;

    machine = machine.provideOptions(() => ({ delays: { DELAY2: DELAY * 3 } }));

    const service = interpret(machine);

    const { useStateValue, useWaiter, start, send } = constructTests(
      service,
      ({ waiter }) => ({ useWaiter: waiter(DELAY) }),
    );

    test(...start());
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...send('NEXT'));
    test(...useStateValue('active'));
    test(...useWaiter(4));
    test(...useStateValue('active'));
    test(...send('NEXT'));
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...useStateValue('idle'));
    test(...useWaiter(2));
    test(...send('NEXT'));
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...useStateValue('idle'));
    test(...send('NEXT'));
    test(...useStateValue('active'));
    test(...send('NEXT'));
    test(...useStateValue('idle'));
    test(...useWaiter(1));
    test(...useStateValue('idle'));
    test(...send('NEXT'));
    test(...useStateValue('active'));
    test(...useWaiter(4));
    test(...useStateValue('active'));
    test(...send('NEXT'));
    test(...useStateValue('idle'));
    test(...useWaiter(4));
    test(...useStateValue('active'));
  });

  describe('#05 => after transition - delay is too long', () => {
    vi.useFakeTimers();
    let machine: any = _machine5;

    const unhandledTest = (error: any) => {
      const message = error instanceof Error ? error.message : String(error);
      expect(message).toBe('Timed out after 1000000 ms.');
    };

    beforeAll(() => {
      process.on('uncaughtException', unhandledTest);
      process.on('unhandledRejection', unhandledTest);
    });

    machine = machine.provideOptions(() => ({
      delays: { DELAY: DEFAULT_MAX_TIME_PROMISE * 1.5 },
    }));

    const service = interpret(machine);
    const { useStateValue, start, stop, useLong } = constructTests(
      service,
      ({ waiter }) => ({ useLong: waiter(DEFAULT_MAX_TIME_PROMISE) }),
    );

    test(...start());
    test(...useStateValue('idle'));

    describe('#03 => Check the warnings', () => {
      test('#01 => Length of warnings', () => {
        expect(service._warningsCollector?.size).toBe(1);
      });

      test('#02 => Check the warning', () => {
        expect(service._warningsCollector).toContain('Delay DELAY is too long');
      });
    });

    test(...stop());
    test(...useLong(2));
  });
});
