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
  test('#01 => provide delegates to provideOptions on a sync machine', () => {
    const syncMachine = createMachine(config, {
      sync: true,
      context: type('number'),
    });

    const next = syncMachine.provide(({ assign }) => ({
      actions: { increment: assign(({ context }) => context + 1) },
    }));

    expect(next).not.toBe(syncMachine);
    expect(next.options?.actions?.increment).toBeDefined();
  });

  test('#02 => provide delegates to provideOptions on an async machine', () => {
    const next = asyncMachine.provide(({ assign }) => ({
      actions: { increment: assign(({ context }) => context + 1) },
    }));

    expect(next).not.toBe(asyncMachine);
    expect(next.options?.actions?.increment).toBeDefined();
  });

  test('#03 => describe updates the contract and returns the machine', () => {
    const machine = createMachine(config, { sync: true });

    expect(machine.describe({ general: ['hello'] })).toBe(machine);
    expect(machine.contract.descriptions?.general).toStrictEqual(['hello']);

    machine.describe({ general: ['world'] });
    expect(machine.contract.descriptions?.general).toStrictEqual(['hello', 'world']);
  });

  test('#04 => interpreter provide applies options and returns itself', () => {
    const service = interpret(asyncMachine, { context: 0 });

    const out = service.provide(({ assign }) => ({
      actions: { increment: assign(({ context }) => context + 1) },
    }));

    expect(out).toBe(service);
    expect(service.machine.options?.actions?.increment).toBeDefined();
  });
});
