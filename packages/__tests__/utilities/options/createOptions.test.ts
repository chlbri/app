import { createMachine } from '@bemedev/app';
import { createContract } from '@bemedev/app-contract';
import { createOptions, same } from '@bemedev/app-options';
import { expectTypeOf } from 'vite-plus/test';

describe('#01 => utility added to options', () => {
  const config = {
    initial: 'idle',
    states: { idle: { on: { START: '/done' } }, done: {} },
  } as const;

  const syncContract = createContract(config, { sync: true });
  const asyncContract = createContract(config, {});

  const sumPlugin = { sum: same((a: number, b: number) => a + b) };

  test('#01 => sync implementation', () => {
    const machine = createMachine(config, { sync: true, plugins: [sumPlugin] });

    const options = machine.createOptions(({ sum }: any) => ({
      actions: { total: sum(1, 2) as any },
    }));

    expect(options.actions!.total).toBe(3);
  });

  test('#02 => async implementation', () => {
    const machine = createMachine(config, { plugins: [sumPlugin] });

    const options = machine.createOptions(({ sum }: any) => ({
      actions: { total: sum(4, 5) as any },
    }));

    expect(options.actions!.total).toBe(9);
  });

  test('#03 => contract helpers stay available', () => {
    createOptions(syncContract)(({ assign }) => {
      expectTypeOf(assign).toBeFunction();
      return {};
    });

    createOptions(asyncContract)(({ assign }) => {
      expectTypeOf(assign).toBeFunction();
      return {};
    });
  });
});
