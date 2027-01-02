import { interpret } from '@bemedev/app';

import _machine1 from './addOptions-return.1.machine';
import _machine3 from './addOptions-return.3.machine';
import _machine4 from './addOptions-return.4.machine';
import _machine5 from './addOptions-return.5.machine';

describe.concurrent('Interpreter provideOptions', () => {
  test('#01 => should expose the options object after service.provideOptions', () => {
    const machine = _machine1;

    const service = interpret(machine, { context: 0 });
    service.provideOptions(({ assign }) => ({
      actions: { increment: assign(({ context }) => context + 1) },
    }));
    const result = service.machine.options;

    expect(result).toBeDefined();
    expect(result?.actions).toBeDefined();
    expect(result?.actions?.increment).toBeDefined();
    expect(typeof result?.actions?.increment).toBe('function');
  });

  test('#03 => should expose options with multiple properties', () => {
    const machine = _machine3;

    const service = interpret(machine, { context: 0 });

    service.provideOptions(({ assign }) => ({
      actions: { setZero: assign(() => 0) } as any,
      guards: { isPositive: ({ context }) => context > 0 },
      delays: { shortDelay: () => 100 } as any,
    }));
    const result = service.machine.options;

    expect(result).toBeDefined();
    expect(result?.actions).toBeDefined();
    expect(result?.guards).toBeDefined();
    expect(result?.delays).toBeDefined();
  });

  test('#04 => should still add options to service in place', async () => {
    const machine = _machine4;

    const service = interpret(machine, { context: 0 });
    service.provideOptions(({ assign }) => ({
      actions: { increment: assign(({ context }) => context + 1) },
    }));

    // Verify the service actually has the options applied
    service.start();
    expect(service.state.context).toBe(0);

    await service.send('INCREMENT');
    expect(service.state.context).toBe(1);
  });

  test('#05 => should keep options across multiple provideOptions calls', async () => {
    const machine = _machine5;

    const service = interpret(machine, { context: 0 });

    // First call
    service.provideOptions(({ assign }) => ({
      actions: { first: assign(({ context }) => context + 1) },
    }));

    // Second call
    service.provideOptions(({ assign }) => ({
      actions: { second: assign(({ context }) => context + 10) },
    }));

    const result = service.machine.options;

    expect(result).toBeDefined();
    expect(result?.actions?.first).toBeDefined();
    expect(result?.actions?.second).toBeDefined();

    // Verify both work
    service.start();
    await service.send('FIRST');
    expect(service.state.context).toBe(1);

    await service.send('SECOND');
    expect(service.state.context).toBe(11);
  });
});
