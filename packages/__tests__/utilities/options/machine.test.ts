import { createMachine } from '@bemedev/app';
import { createContract } from '@bemedev/app-contract';

describe('TESTS', () => {
  const config = {
    initial: 'idle',
    states: { idle: { on: { START: '/done' } }, done: {} },
  } as const;

  const syncContract = createContract(config, { sync: true });

  describe('#02 => contract machine', () => {
    test('#01 => exposes the built-in helpers', () => {
      const machine = createMachine(syncContract);

      const options = machine.createOptions(({ guardBatch }) => ({
        guards: { check: guardBatch(() => true) as any },
      }));

      expect(typeof options.guards!.check).toBe('function');
    });

    test('#02 => typings', () => {
      const machine = createMachine(syncContract);

      machine.createOptions(({ isDefined, assign }) => {
        expectTypeOf(isDefined).toBeFunction();
        expectTypeOf(assign).toBeFunction();
        return {};
      });
    });
  });
});
