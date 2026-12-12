import _machine1 from './addOptions-return.1.machine';
import _machine3 from './addOptions-return.3.machine';

describe('Machine provideOptions', () => {
  test('#01 => returns a new machine with the provided options applied', () => {
    const machine = _machine1;
    const next = machine.provideOptions(({ assign }) => ({
      actions: { increment: assign(({ context }: any) => context + 1) },
    }));

    expect(next).not.toBe(machine);
    expect(next.options).toBeDefined();
    expect(next.options.actions).toBeDefined();
    expect(next.options?.actions?.increment).toBeDefined();
    expect(typeof next.options?.actions?.increment).toBe('function');
  });

  test('#02 => returns a machine even when the callback returns undefined', () => {
    const machine: any = _machine1;

    const next = machine.provideOptions(() => undefined as any);

    expect(next).not.toBe(machine);
    expect(next).toBeDefined();
  });

  test('#03 => keeps multiple option properties', () => {
    const machine = _machine3;

    const next = machine.provideOptions(({ assign }) => ({
      actions: { setZero: assign(() => 0) } as any,
      guards: { isPositive: ({ context }: any) => context > 0 },
      delays: { shortDelay: () => 100 } as any,
    }));

    expect(next.options).toBeDefined();
    expect(next.options.actions).toBeDefined();
    expect(next.options.guards).toBeDefined();
    expect(next.options.delays).toBeDefined();
  });
});
