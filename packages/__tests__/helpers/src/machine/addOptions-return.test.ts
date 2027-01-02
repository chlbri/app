import _machine1 from './addOptions-return.1.machine';
import _machine3 from './addOptions-return.3.machine';

describe('Machine provideOptions', () => {
  describe('#01 => returns a new machine with the provided options applied', () => {
    test('#01 => returns a new machine', () => {
      const machine = _machine1;
      const next = machine.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }: any) => context + 1) },
      }));

      expect(next).not.toBe(machine);
    });

    test('#02 => defines options', () => {
      const next = _machine1.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }: any) => context + 1) },
      }));

      expect(next.options).toBeDefined();
    });

    test('#03 => defines actions', () => {
      const next = _machine1.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }: any) => context + 1) },
      }));

      expect(next.options.actions).toBeDefined();
    });

    test('#04 => defines the increment action', () => {
      const next = _machine1.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }: any) => context + 1) },
      }));

      expect(next.options?.actions?.increment).toBeDefined();
    });

    test('#05 => increment is a function', () => {
      const next = _machine1.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }: any) => context + 1) },
      }));

      expect(typeof next.options?.actions?.increment).toBe('function');
    });
  });

  describe('#02 => returns a machine even when the callback returns undefined', () => {
    test('#01 => returns a new machine', () => {
      const machine: any = _machine1;
      const next = machine.provideOptions(() => undefined as any);

      expect(next).not.toBe(machine);
    });

    test('#02 => returns a defined machine', () => {
      const machine: any = _machine1;
      const next = machine.provideOptions(() => undefined as any);

      expect(next).toBeDefined();
    });
  });

  describe('#03 => keeps multiple option properties', () => {
    test('#01 => defines options', () => {
      const machine = _machine3;
      const next = machine.provideOptions(({ assign }) => ({
        actions: { setZero: assign(() => 0) } as any,
        guards: { isPositive: ({ context }: any) => context > 0 },
        delays: { shortDelay: () => 100 } as any,
      }));

      expect(next.options).toBeDefined();
    });

    test('#02 => defines actions', () => {
      const machine = _machine3;
      const next = machine.provideOptions(({ assign }) => ({
        actions: { setZero: assign(() => 0) } as any,
        guards: { isPositive: ({ context }: any) => context > 0 },
        delays: { shortDelay: () => 100 } as any,
      }));

      expect(next.options.actions).toBeDefined();
    });

    test('#03 => defines guards', () => {
      const machine = _machine3;
      const next = machine.provideOptions(({ assign }) => ({
        actions: { setZero: assign(() => 0) } as any,
        guards: { isPositive: ({ context }: any) => context > 0 },
        delays: { shortDelay: () => 100 } as any,
      }));

      expect(next.options.guards).toBeDefined();
    });

    test('#04 => defines delays', () => {
      const machine = _machine3;
      const next = machine.provideOptions(({ assign }) => ({
        actions: { setZero: assign(() => 0) } as any,
        guards: { isPositive: ({ context }: any) => context > 0 },
        delays: { shortDelay: () => 100 } as any,
      }));

      expect(next.options.delays).toBeDefined();
    });
  });
});
