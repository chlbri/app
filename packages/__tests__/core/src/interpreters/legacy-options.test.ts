import { interpret } from '@bemedev/app';

import _machine1 from './legacy-options.1.machine';
import _machine2 from './legacy-options.2.machine';
import _machine3 from './legacy-options.3.machine';
import _machine4 from './legacy-options.4.machine';
import _machine5 from './legacy-options.5.machine';
import _machine6 from './legacy-options.6.machine';
import _machine7 from './legacy-options.7.machine';
import _machine8 from './legacy-options.8.machine';
import _machine9 from './legacy-options.9.machine';
import _machine10 from './legacy-options.10.machine';
import _machine11 from './legacy-options.11.machine';
import _machine12 from './legacy-options.12.machine';
import _machine13 from './legacy-options.13.machine';
import _machine14 from './legacy-options.14.machine';

describe('Legacy Options Access', () => {
  describe('#01 => should access previous actions via _legacy', () => {
    const machine = _machine1
      .provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }))
      .provideOptions(({ batch }, { _legacy }) => {
        const prev = (_legacy as any).actions?.increment;
        expect(prev).toBeDefined();

        return { actions: { doubleIncrement: batch(prev, prev) } };
      });

    const service = interpret(machine, { context: 0 });

    test('#01 => start', service.start);
    test('#02 => context is 0', () => expect(service.state.context).toBe(0));

    test('#03 => send NEXT', async () => {
      await service.send('NEXT');
    });

    test('#04 => context is 1', () => expect(service.state.context).toBe(1));

    test('#05 => send DOUBLE', async () => {
      await service.send('DOUBLE');
    });

    test('#06 => context is 3', () => expect(service.state.context).toBe(3));
  });

  describe('#02 => should access previous actions via _legacy, replace the same action', () => {
    const machine = _machine2
      .provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }))
      .provideOptions(({ batch }, { _legacy }) => {
        const prev = (_legacy as any).actions.increment;
        expect(prev).toBeDefined();

        return { actions: { increment: batch(prev, prev) } };
      });

    const service = interpret(machine, { context: 0 });

    test('#01 => start', service.start);
    test('#02 => context is 0', () => expect(service.state.context).toBe(0));

    test('#03 => send NEXT (first)', async () => {
      await service.send('NEXT');
    });

    test('#04 => context is 2', () => expect(service.state.context).toBe(2));

    test('#05 => send NEXT (second)', async () => {
      await service.send('NEXT');
    });

    test('#06 => context is 4', () => expect(service.state.context).toBe(4));
  });

  describe('#03 => should access previous guards via _legacy', () => {
    const machine = _machine3
      .provideOptions(() => ({
        guards: { isPositive: ({ context }) => context > 0 },
      }))
      .provideOptions((_, { _legacy }) => {
        const previousPredicates = (_legacy as any).guards;
        expect(previousPredicates?.isPositive).toBeDefined();

        return { guards: { isNegative: ({ context }) => context < 0 } };
      });

    const service = interpret(machine, { context: 5 });

    test('#01 => start', service.start);
    test('#02 => value is idle', () => expect(service.state.value).toBe('idle'));

    test('#03 => send CHECK', async () => {
      await service.send('CHECK');
    });

    test('#04 => value is positive', () =>
      expect(service.state.value).toBe('positive'));
  });

  describe('#04 => should work with provideOptions', () => {
    const machine = _machine4.provideOptions(({ assign }) => ({
      actions: { add: assign(({ context }) => context + 2) },
    }));

    const machine2 = machine.provideOptions(({ assign }, { _legacy }) => {
      const previousAdd = _legacy.actions?.add;
      expect(previousAdd).toBeDefined();

      return { actions: { multiply: assign(({ context }) => context * 2) } };
    });

    const service = interpret(machine2, { context: 1 });

    test('#01 => start', service.start);
    test('#02 => context is 1', () => expect(service.state.context).toBe(1));

    test('#03 => send ADD', async () => {
      await service.send('ADD');
    });

    test('#04 => context is 3', () => expect(service.state.context).toBe(3));

    test('#05 => send MULTIPLY', async () => {
      await service.send('MULTIPLY');
    });

    test('#06 => context is 6', () => expect(service.state.context).toBe(6));
  });

  describe('#05 => _legacy should be immutable', () => {
    const machine = _machine5;

    test('#01 => provideOptions with a test action', () => {
      machine.provideOptions(({ assign }) => ({
        actions: { test: assign(({ context }) => context + 1) },
      }));
    });

    test('#02 => provideOptions cannot mutate _legacy', () => {
      machine.provideOptions((_, { _legacy }) => {
        expect(() => {
          (_legacy as any).actions = {};
        }).toThrow();

        return {};
      });
    });
  });

  describe('#06 => should handle multiple calls with cumulative legacy', () => {
    const machine = _machine6
      .provideOptions(({ assign }) => ({
        actions: { first: assign(({ context }) => context + 1) },
      }))
      .provideOptions(({ assign }, { _legacy }) => {
        const _actions = (_legacy as any).actions;
        expect(_actions.first).toBeDefined();
        expect(_actions.second).toBeUndefined();

        return { actions: { second: assign(({ context }) => context + 10) } };
      })
      .provideOptions(({ assign }, { _legacy }) => {
        const _actions = (_legacy as any).actions;
        expect(_actions.first).toBeDefined();
        expect(_actions.second).toBeDefined();
        expect(_actions.third).toBeUndefined();

        return { actions: { third: assign(({ context }) => context + 100) } };
      })
      .provideOptions((_, { _legacy: { actions } }) => {
        expect(actions.first).toBeDefined();
        expect(actions.second).toBeDefined();
        expect(actions.third).toBeDefined();

        return {};
      });

    const service = interpret(machine, { context: 0 });

    test('#01 => start', service.start);

    test('#02 => send FIRST', async () => {
      await service.send('FIRST');
    });

    test('#03 => context is 1', () => expect(service.state.context).toBe(1));

    test('#04 => send SECOND', async () => {
      await service.send('SECOND');
    });

    test('#05 => context is 11', () => expect(service.state.context).toBe(11));

    test('#06 => send THIRD', async () => {
      await service.send('THIRD');
    });

    test('#07 => context is 111', () => expect(service.state.context).toBe(111));
  });

  describe('#07 => Service (Interpreter) addOptions', () => {
    describe('#01 => should access previous actions via _legacy on service.addOptions', () => {
      const machine = _machine7;
      const service = interpret(machine, { context: 0 });

      test('#01 => provideOptions with increment', () => {
        service.provideOptions(({ assign }) => ({
          actions: { increment: assign(({ context }) => context + 1) },
        }));
      });

      test('#02 => provideOptions with tripleIncrement', () => {
        service.provideOptions(({ batch }, { _legacy }) => {
          const prev = (_legacy as any).actions?.increment;
          expect(prev).toBeDefined();
          const params = Array(3).fill(prev);

          return { actions: { tripleIncrement: batch(...params) } };
        });
      });

      test('#03 => start', service.start);
      test('#04 => context is 0', () => expect(service.state.context).toBe(0));

      test('#05 => send NEXT', async () => {
        await service.send('NEXT');
      });

      test('#06 => context is 1', () => expect(service.state.context).toBe(1));

      test('#07 => send TRIPLE', async () => {
        await service.send('TRIPLE');
      });

      test('#08 => context is 4', () => expect(service.state.context).toBe(4));
    });

    describe('#02 => should access previous actions via _legacy on service.addOptions, changes the same action', () => {
      const machine = _machine8;
      const service = interpret(machine, { context: 0 });

      test('#01 => provideOptions with increment', () => {
        service.provideOptions(({ assign }) => ({
          actions: { increment: assign(({ context }) => context + 1) },
        }));
      });

      test('#02 => start', service.start);
      test('#03 => context is 0', () => expect(service.state.context).toBe(0));

      test('#04 => send NEXT (first)', async () => {
        await service.send('NEXT');
      });

      test('#05 => context is 1', () => expect(service.state.context).toBe(1));

      test('#06 => provideOptions changes increment', () => {
        service.provideOptions(({ batch }, { _legacy }) => {
          const prev = (_legacy as any).actions.increment;
          expect(prev).toBeDefined();
          const params = Array(2).fill(prev);

          return { actions: { increment: batch(...params) } };
        });
      });

      test('#07 => send NEXT (second)', async () => {
        await service.send('NEXT');
      });

      test('#08 => context is 3', () => expect(service.state.context).toBe(3));

      test('#09 => provideOptions changes increment again', () => {
        service.provideOptions(({ batch }, { _legacy }) => {
          const prev = (_legacy as any).actions.increment;
          expect(prev).toBeDefined();

          return { actions: { increment: batch(prev, prev, prev) } };
        });
      });

      test('#10 => send NEXT (third)', async () => {
        await service.send('NEXT');
      });

      test('#11 => context is 9', () => expect(service.state.context).toBe(9));
    });

    describe('#03 => should access previous guards via _legacy on service.addOptions', () => {
      const machine = _machine9;
      const service = interpret(machine, { context: 5 });

      test('#01 => provideOptions with isPositive', () => {
        service.provideOptions(() => ({
          guards: { isPositive: ({ context }) => context > 0 },
        }));
      });

      test('#02 => provideOptions with isNegative', () => {
        service.provideOptions((_, { _legacy }) => {
          const previousPredicates = (_legacy as any).guards;
          expect(previousPredicates?.isPositive).toBeDefined();

          return { guards: { isNegative: ({ context }) => context < 0 } };
        });
      });

      test('#03 => start', service.start);
      test('#04 => value is idle', () => expect(service.state.value).toBe('idle'));

      test('#05 => send CHECK', async () => {
        await service.send('CHECK');
      });

      test('#06 => value is positive', () =>
        expect(service.state.value).toBe('positive'));
    });

    describe('#04 => should handle cumulative legacy on service.addOptions', () => {
      const machine = _machine10;
      const service = interpret(machine, { context: 0 });

      test('#01 => provideOptions with first', () => {
        service.provideOptions(({ assign }) => ({
          actions: { first: assign(({ context }) => context + 5) },
        }));
      });

      test('#02 => provideOptions with second', () => {
        service.provideOptions(({ assign }, { _legacy }) => {
          const _actions = (_legacy as any).actions;
          expect(_actions.first).toBeDefined();
          expect(_actions.second).toBeUndefined();

          return { actions: { second: assign(({ context }) => context + 20) } };
        });
      });

      test('#03 => start', service.start);

      test('#04 => send FIRST', async () => {
        await service.send('FIRST');
      });

      test('#05 => context is 5', () => expect(service.state.context).toBe(5));

      test('#06 => send SECOND', async () => {
        await service.send('SECOND');
      });

      test('#07 => context is 25', () => expect(service.state.context).toBe(25));
    });
  });

  describe('#08 => Service (Interpreter) provideOptions', () => {
    describe('#01 => should access previous actions via _legacy on service.provideOptions', () => {
      const machine = _machine11;
      const service1 = interpret(machine, { context: 1 });

      const service2 = service1.provideOptions(({ assign }) => ({
        actions: { add: assign(({ context }) => context + 3) },
      }));

      const service3 = service2.provideOptions(({ assign }, { _legacy }) => {
        const previousAdd = _legacy.actions?.add;
        expect(previousAdd).toBeDefined();

        return { actions: { multiply: assign(({ context }) => context * 2) } };
      });

      test('#01 => start', service3.start);
      test('#02 => context is 1', () => expect(service3.state.context).toBe(1));

      test('#03 => send ADD', async () => {
        await service3.send('ADD');
      });

      test('#04 => context is 4', () => expect(service3.state.context).toBe(4));

      test('#05 => send MULTIPLY', async () => {
        await service3.send('MULTIPLY');
      });

      test('#06 => context is 8', () => expect(service3.state.context).toBe(8));
    });

    describe('#02 => should return the same service instance with provideOptions', () => {
      const machine = _machine12;
      const service1 = interpret(machine, { context: 0 });

      const service2 = service1.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 1) },
      }));

      test('#01 => same instance is returned', () =>
        expect(service2).toBe(service1));

      test('#02 => start', service1.start);

      test('#03 => send INCREMENT', async () => {
        await service1.send('INCREMENT');
      });

      test('#04 => context is 1', () => expect(service1.state.context).toBe(1));
    });

    describe('#03 => should chain provideOptions with cumulative legacy', () => {
      const machine = _machine13;
      const service1 = interpret(machine, { context: 0 });

      const service2 = service1.provideOptions(({ assign }) => ({
        actions: { op1: assign(({ context }) => context + 1) },
      }));

      const service3 = service2.provideOptions(({ assign }, { _legacy }) => {
        const _actions = (_legacy as any).actions;
        expect(_actions.op1).toBeDefined();
        expect(_actions.op2).toBeUndefined();

        return { actions: { op2: assign(({ context }) => context + 10) } };
      });

      const service4 = service3.provideOptions(({ assign }, { _legacy }) => {
        const _actions = (_legacy as any).actions;
        expect(_actions.op1).toBeDefined();
        expect(_actions.op2).toBeDefined();
        expect(_actions.op3).toBeUndefined();

        return { actions: { op3: assign(({ context }) => context + 100) } };
      });

      test('#01 => start', service4.start);

      test('#02 => send OP1', async () => {
        await service4.send('OP1');
      });

      test('#03 => context is 1', () => expect(service4.state.context).toBe(1));

      test('#04 => send OP2', async () => {
        await service4.send('OP2');
      });

      test('#05 => context is 11', () => expect(service4.state.context).toBe(11));

      test('#06 => send OP3', async () => {
        await service4.send('OP3');
      });

      test('#07 => context is 111', () => expect(service4.state.context).toBe(111));
    });

    describe('#04 => should preserve context and pContext across provideOptions', () => {
      const machine = _machine14;
      const service1 = interpret(machine, { context: 10 });

      const service2 = service1.provideOptions(({ assign }) => ({
        actions: { increment: assign(({ context }) => context + 5) },
      }));

      test('#01 => start', service2.start);
      test('#02 => context is 10', () => expect(service2.state.context).toBe(10));

      test('#03 => send INCREMENT', async () => {
        await service2.send('INCREMENT');
      });

      test('#04 => context is 15', () => expect(service2.state.context).toBe(15));
    });
  });
});
