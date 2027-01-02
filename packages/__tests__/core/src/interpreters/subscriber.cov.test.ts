import { interpret } from '@bemedev/app';
import { defaultCheck, returnTrue } from '@bemedev/app/guards';
import type { State } from '@bemedev/app/states';
import type { StatePFrom } from '@bemedev/app/types';
import { describe, expect, test, vi } from 'vite-plus/test';

import { machine1, type Machine1 } from './data';

describe('#01 => subscriberMap reduceFn coverage', () => {
  const baseConfig = {
    context: { iterator: 0 },
    pContext: undefined,
    mode: 'strict' as const,
    exact: true,
  };

  describe('#01 => function subscriber cases', () => {
    describe('#01 => should handle function subscriber', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(() => 'function-result');
      const subscriber = service.subscribe(mockFn, { equals: defaultCheck });

      test('#01 => start', service.start);

      test('#02 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#03 => mockFn is called', () => expect(mockFn).toHaveBeenCalled());

      test('#04 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#05 => stop', service.stop);
    });

    describe('#02 => should handle function subscriber with different states', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(
        (state: State<(typeof machine1)['__contract']>) =>
          `result-${state.context.iterator}`,
      );
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);

      test('#02 => mockFn is called 9 times', () =>
        expect(mockFn).toHaveBeenCalledTimes(9));

      test('#03 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#04 => mockFn is called 15 times', () =>
        expect(mockFn).toHaveBeenCalledTimes(15));

      test('#05 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#06 => stop', service.stop);
    });

    describe('#03 => should not call function when subscriber is paused', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn();
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);

      test('#02 => mockFn is called 9 times', () =>
        expect(mockFn).toHaveBeenCalledTimes(9));

      test('#03 => close', subscriber.close);

      test('#04 => mockFn is still called 9 times', () =>
        expect(mockFn).toHaveBeenCalledTimes(9));

      test('#05 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#06 => subscriber state is paused', () =>
        expect(subscriber.state).toBe('paused'));

      test('#07 => mockFn is still called 9 times', () =>
        expect(mockFn).toHaveBeenCalledTimes(9));

      test('#08 => stop', service.stop);
    });

    describe('#04 => should not call function when subscriber is disposed', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn();
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);
      test('#02 => unsubscribe', subscriber.unsubscribe);

      test('#03 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#04 => subscriber state is inactive', () =>
        expect(subscriber.state).toBe('inactive'));

      test('#05 => stop', service.stop);
    });

    describe('#05 => should handle function subscriber reopening', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(() => 'reopened-result');
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);
      test('#02 => close', subscriber.close);

      test('#03 => subscriber state is paused', () =>
        expect(subscriber.state).toBe('paused'));

      test('#04 => open', subscriber.open);

      test('#05 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#06 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#07 => mockFn is called', () => expect(mockFn).toHaveBeenCalled());
      test('#08 => stop', service.stop);
    });
  });

  describe('#02 => object subscriber cases', () => {
    describe('#01 => event type matching cases', () => {
      describe('#01 => should handle matching event type with handler', () => {
        const service = interpret(machine1, baseConfig);
        const nextFn = vi.fn(() => 'next-result');
        const subscriber = service.subscribe({ NEXT: nextFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => event type is NEXT', () =>
          expect((service.event as any).type).toBe('NEXT'));

        test('#04 => nextFn is called', () => expect(nextFn).toHaveBeenCalled());

        test('#05 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#06 => stop', service.stop);
      });

      describe('#02 => should handle matching event type with handler and payload access', () => {
        const service = interpret(machine1, baseConfig);
        const nextFn = vi.fn((state: StatePFrom<Machine1>) => {
          const payload = state.payload;
          if (typeof payload === 'object') {
            return `next-${JSON.stringify(payload)}`;
          }
          return 'next-no-payload';
        }) as any;
        const subscriber = service.subscribe({ NEXT: nextFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => nextFn is called', () => expect(nextFn).toHaveBeenCalled());

        test('#04 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#05 => stop', service.stop);
      });

      describe('#03 => should handle non-matching event type with else', () => {
        const service = interpret(machine1, baseConfig);
        const nextFn = vi.fn();
        const elseFn = vi.fn(() => 'else-for-unknown');
        const subscriber = service.subscribe({ NEXT: nextFn, else: elseFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => nextFn is called', () => expect(nextFn).toHaveBeenCalled());

        test('#04 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#05 => stop', service.stop);
      });

      describe('#04 => should handle event type matching but handler is null', () => {
        const service = interpret(machine1, baseConfig);
        const elseFn = vi.fn(() => 'else-null-handler');
        const subscriber = service.subscribe({ NEXT: undefined, else: elseFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#04 => stop', service.stop);
      });

      describe('#05 => should handle event type matching but handler is undefined', () => {
        const service = interpret(machine1, baseConfig);
        const elseFn = vi.fn(() => 'else-undefined-handler');
        const subscriber = service.subscribe({ NEXT: undefined, else: elseFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#04 => stop', service.stop);
      });
    });

    describe('#02 => multiple event handlers', () => {
      describe('#01 => should handle multiple event types with specific handlers', () => {
        const service = interpret(machine1, baseConfig);
        const nextFn = vi.fn(() => 'next-handler');
        const subscriber = service.subscribe({ NEXT: nextFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => nextFn is called', () => expect(nextFn).toHaveBeenCalled());

        test('#04 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#05 => stop', service.stop);
      });

      describe('#02 => should handle first matching event type in order', () => {
        const service = interpret(machine1, baseConfig);
        const firstFn = vi.fn(() => 'first-handler');
        const subscriber = service.subscribe({ NEXT: firstFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => firstFn is called', () => expect(firstFn).toHaveBeenCalled());

        test('#04 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#05 => stop', service.stop);
      });
    });

    describe('#03 => else handler cases', () => {
      describe('#01 => should handle else without specific handlers', () => {
        const service = interpret(machine1, baseConfig);
        const elseFn = vi.fn(() => 'else-result');
        const subscriber = service.subscribe({ else: elseFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#04 => stop', service.stop);
      });

      describe('#02 => should handle mixed handlers with else', () => {
        const service = interpret(machine1, baseConfig);
        const nextFn = vi.fn(() => 'next-result');
        const elseFn = vi.fn(() => 'else-result');
        const subscriber = service.subscribe({ NEXT: nextFn, else: elseFn });

        test('#01 => start', service.start);

        test('#02 => send NEXT', async () => {
          await service.send('NEXT');
        });

        test('#03 => nextFn is called', () => expect(nextFn).toHaveBeenCalled());

        test('#04 => subscriber state is active', () =>
          expect(subscriber.state).toBe('active'));

        test('#05 => stop', service.stop);
      });
    });
  });

  describe('#03 => edge cases and error handling', () => {
    describe('#01 => should handle custom equality function', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(() => 'custom-equality');
      const customEquals = vi.fn(
        (
          a: State<(typeof machine1)['__contract']>,
          b: State<(typeof machine1)['__contract']>,
        ) => a.context.iterator === b.context.iterator,
      );
      const subscriber = service.subscribe(mockFn, { equals: customEquals });

      test('#01 => start', service.start);

      test('#02 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#03 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#04 => stop', service.stop);
    });

    describe('#02 => should handle states equal according to custom equality', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn();
      const customEquals = vi.fn(returnTrue);
      const subscriber = service.subscribe(mockFn, { equals: customEquals });

      test('#01 => start', service.start);

      test('#02 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#03 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#04 => stop', service.stop);
    });

    describe('#03 => should handle empty object subscriber', () => {
      const service = interpret(machine1, baseConfig);
      const subscriber = service.subscribe({});

      test('#01 => start', service.start);

      test('#02 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#03 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#04 => stop', service.stop);
    });

    describe('#04 => should handle subscriber with custom id', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(() => 'custom-id-result');
      const subscriber = service.subscribe(mockFn, { id: 'custom-subscriber-id' });

      test('#01 => id is custom-subscriber-id', () =>
        expect(subscriber.id).toBe('custom-subscriber-id'));

      test('#02 => start', service.start);

      test('#03 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#04 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#05 => stop', service.stop);
    });
  });

  describe('#04 => subscriber lifecycle', () => {
    describe('#01 => should handle subscriber state changes', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(() => 'lifecycle-result');
      const subscriber = service.subscribe(mockFn);

      test('#01 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#02 => start', service.start);
      test('#03 => close', subscriber.close);

      test('#04 => subscriber state is paused', () =>
        expect(subscriber.state).toBe('paused'));

      test('#05 => open', subscriber.open);

      test('#06 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#07 => unsubscribe', subscriber.unsubscribe);

      test('#08 => subscriber state is inactive', () =>
        expect(subscriber.state).toBe('inactive'));

      test('#09 => stop', service.stop);
    });

    describe('#02 => should not reopen after disposal', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(() => 'dispose-reopen-result');
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);
      test('#02 => unsubscribe', subscriber.unsubscribe);

      test('#03 => subscriber state is inactive', () =>
        expect(subscriber.state).toBe('inactive'));

      test('#04 => open', subscriber.open);

      test('#05 => subscriber state is still inactive', () =>
        expect(subscriber.state).toBe('inactive'));

      test('#06 => stop', service.stop);
    });

    describe('#03 => should handle multiple close/open cycles', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn(() => 'cycle-result');
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);
      test('#02 => close cycle 1', subscriber.close);

      test('#03 => subscriber state is paused', () =>
        expect(subscriber.state).toBe('paused'));

      test('#04 => open cycle 1', subscriber.open);

      test('#05 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#06 => close cycle 2', subscriber.close);

      test('#07 => subscriber state is paused', () =>
        expect(subscriber.state).toBe('paused'));

      test('#08 => open cycle 2', subscriber.open);

      test('#09 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#10 => close cycle 3', subscriber.close);

      test('#11 => subscriber state is paused', () =>
        expect(subscriber.state).toBe('paused'));

      test('#12 => open cycle 3', subscriber.open);

      test('#13 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#14 => async dispose', subscriber[Symbol.asyncDispose]);

      test('#15 => subscriber state is disposed', () =>
        expect(subscriber.state).toBe('disposed'));

      test('#16 => stop', service.stop);
    });

    describe('#04 => emitInitial ignores a paused subscriber', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn();
      const subscriber = service.subscribe(mockFn);

      test('#01 => close', subscriber.close);
      test('#02 => start', service.start);

      test('#03 => subscriber state is paused', () =>
        expect(subscriber.state).toBe('paused'));

      test('#04 => mockFn is not called', () =>
        expect(mockFn).not.toHaveBeenCalled());

      test('#05 => stop', service.stop);
    });

    describe('#05 => open notifies when the value changed while paused', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn();
      const subscriber = service.subscribe(mockFn);
      let calls = 0;

      test('#01 => start', service.start);
      test('#02 => close', subscriber.close);

      test('#03 => notify changed state while paused', () => {
        const changed = { ...service.state, value: 'changed' } as any;
        subscriber.fn(changed);
      });

      test('#04 => capture call count', () => {
        calls = mockFn.mock.calls.length;
      });

      test('#05 => open', subscriber.open);

      test('#06 => mockFn is called once more', () =>
        expect(mockFn.mock.calls.length).toBe(calls + 1));

      test('#07 => stop', service.stop);
    });

    describe('#06 => should handle subscriber ID uniqueness', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn1 = vi.fn(() => 'first-subscriber');
      const mockFn2 = vi.fn(() => 'second-subscriber');

      const subscriber1 = service.subscribe(mockFn1, { id: 'unique-id' });
      const subscriber2 = service.subscribe(mockFn2, { id: 'unique-id' });

      test('#01 => same instance is returned for same id', () =>
        expect(subscriber1).toBe(subscriber2));

      test('#02 => id is unique-id', () => expect(subscriber1.id).toBe('unique-id'));
      test('#03 => start', service.start);
      test('#04 => stop', service.stop);
    });
  });

  describe('#05 => integration with machine states', () => {
    describe('#01 => should handle state transitions', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn((state: State<(typeof machine1)['__contract']>) => {
        return `state-${state.value}`;
      });
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);
      test('#02 => value is idle', () => expect(service.value).toBe('idle'));

      test('#03 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#04 => value is final', () => expect(service.value).toBe('final'));
      test('#05 => mockFn is called', () => expect(mockFn).toHaveBeenCalled());

      test('#06 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#07 => stop', service.stop);
    });

    describe('#02 => should handle context changes', () => {
      const service = interpret(machine1, baseConfig);
      const mockFn = vi.fn((state: State<(typeof machine1)['__contract']>) => {
        return `iterator-${state.context.iterator}`;
      });
      const subscriber = service.subscribe(mockFn);

      test('#01 => start', service.start);

      test('#02 => context iterator is 0', () =>
        expect(service.context.iterator).toBe(0));

      test('#03 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#04 => mockFn is called', () => expect(mockFn).toHaveBeenCalled());

      test('#05 => subscriber state is active', () =>
        expect(subscriber.state).toBe('active'));

      test('#06 => stop', service.stop);
    });
  });
});
