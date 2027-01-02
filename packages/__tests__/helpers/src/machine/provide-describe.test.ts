import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

const config = {
  initial: 'idle',
  states: { idle: { on: { NEXT: '/done' } }, done: {} },
} as const;

const asyncMachine = createMachine(config, {
  eventsMap: type({ NEXT: 'never' }),
  context: type('number'),
});

describe('#01 => machine aliases', () => {
  describe('#01 => provide delegates to provideOptions on a sync machine', () => {
    test('#01 => returns a new machine', () => {
      const syncMachine = createMachine(config, { context: type('number') });

      const next = syncMachine.provide(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));

      expect(next).not.toBe(syncMachine);
    });

    test('#02 => applies the increment action', () => {
      const syncMachine = createMachine(config, { context: type('number') });

      const next = syncMachine.provide(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));

      expect(next.options?.actions?.increment).toBeDefined();
    });
  });

  describe('#02 => provide delegates to provideOptions on an async machine', () => {
    test('#01 => returns a new machine', () => {
      const next = asyncMachine.provide(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));

      expect(next).not.toBe(asyncMachine);
    });

    test('#02 => applies the increment action', () => {
      const next = asyncMachine.provide(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));

      expect(next.options?.actions?.increment).toBeDefined();
    });
  });

  describe('#03 => describe updates the contract and returns the machine', () => {
    const machine = createMachine(config, {});
    let returned: typeof machine;

    test('#01 => describe with hello', () => {
      returned = machine.describe({ general: ['hello'] });
    });

    test('#02 => returns the machine', () => expect(returned).toBe(machine));

    test('#03 => stores the hello description', () => {
      expect(machine.contract.descriptions?.general).toStrictEqual(['hello']);
    });

    test('#04 => describe with world', () => {
      machine.describe({ general: ['world'] });
    });

    test('#05 => cumulates descriptions', () => {
      expect(machine.contract.descriptions?.general).toStrictEqual([
        'hello',
        'world',
      ]);
    });
  });

  describe('#04 => interpreter provide applies options and returns itself', () => {
    test('#01 => returns the service', () => {
      const service = interpret(asyncMachine, { context: 0 });

      const out = service.provide(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));

      expect(out).toBe(service);
    });

    test('#02 => applies the increment action', () => {
      const service = interpret(asyncMachine, { context: 0 });

      service.provide(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));

      expect(service.machine.options?.actions?.increment).toBeDefined();
    });
  });
});
