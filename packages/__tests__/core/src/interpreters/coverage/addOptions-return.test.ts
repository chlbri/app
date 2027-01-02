import { interpret } from '@bemedev/app';

import _machine1 from './addOptions-return.1.machine';
import _machine3 from './addOptions-return.3.machine';
import _machine4 from './addOptions-return.4.machine';
import _machine5 from './addOptions-return.5.machine';

describe('Interpreter provideOptions', () => {
  describe('#01 => should expose the options object after service.provideOptions', () => {
    const machine = _machine1;
    const service = interpret(machine, { context: 0 });

    test('#01 => provides options', () => {
      service.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));
    });

    test('#02 => the result is defined', () => {
      expect(service.machine.options).toBeDefined();
    });

    test('#03 => actions are defined', () => {
      expect(service.machine.options?.actions).toBeDefined();
    });

    test('#04 => increment is defined', () => {
      expect(service.machine.options?.actions?.increment).toBeDefined();
    });

    test('#05 => increment is a function', () => {
      expect(typeof service.machine.options?.actions?.increment).toBe('function');
    });
  });

  describe('#02 => should expose options with multiple properties', () => {
    const machine = _machine3;
    const service = interpret(machine, { context: 0 });

    test('#01 => provides multiple options', () => {
      service.provideOptions(({ assign }) => ({
        actions: { setZero: assign(() => 0) } as any,
        guards: { isPositive: ({ context }) => context > 0 },
        delays: { shortDelay: () => 100 } as any,
      }));
    });

    test('#02 => the result is defined', () => {
      expect(service.machine.options).toBeDefined();
    });

    test('#03 => actions are defined', () => {
      expect(service.machine.options?.actions).toBeDefined();
    });

    test('#04 => guards are defined', () => {
      expect(service.machine.options?.guards).toBeDefined();
    });

    test('#05 => delays are defined', () => {
      expect(service.machine.options?.delays).toBeDefined();
    });
  });

  describe('#03 => should still add options to service in place', () => {
    const machine = _machine4;
    const service = interpret(machine, { context: 0 });

    test('#01 => provides options', () => {
      service.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));
    });

    test('#02 => starts the service', service.start);
    test('#03 => context is 0', () => expect(service.state.context).toBe(0));

    test('#04 => sends INCREMENT', async () => {
      await service.send('INCREMENT');
    });

    test('#05 => context is 1', () => expect(service.state.context).toBe(1));
  });

  describe('#04 => should keep options across multiple provideOptions calls', () => {
    const machine = _machine5;
    const service = interpret(machine, { context: 0 });

    test('#01 => provides first options', () => {
      service.provideOptions(({ assign }) => ({
        actions: { first: assign(({ context }) => context + 1) },
      }));
    });

    test('#02 => provides second options', () => {
      service.provideOptions(({ assign }) => ({
        actions: { second: assign(({ context }) => context + 10) },
      }));
    });

    test('#03 => the result is defined', () => {
      expect(service.machine.options).toBeDefined();
    });

    test('#04 => the first action is defined', () => {
      expect(service.machine.options?.actions?.first).toBeDefined();
    });

    test('#05 => the second action is defined', () => {
      expect(service.machine.options?.actions?.second).toBeDefined();
    });

    test('#06 => starts the service', service.start);

    test('#07 => sends FIRST', async () => {
      await service.send('FIRST');
    });

    test('#08 => context is 1', () => expect(service.state.context).toBe(1));

    test('#09 => sends SECOND', async () => {
      await service.send('SECOND');
    });

    test('#10 => context is 11', () => expect(service.state.context).toBe(11));
  });
});
