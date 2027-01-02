import { interpret } from '@bemedev/app';
import { constructTests } from '@bemedev/app-vitest';

import _machine1 from './index.1.machine';
import _machine2 from './index.2.machine';
import _machine3 from './index.3.machine';
import _machine4 from './index.4.machine';

describe('Interpret for guards', () => {
  const defaultC = { pContext: undefined, context: undefined };
  const guard1 = vi.fn().mockReturnValue(defaultC);

  describe('#01 => isDefinedS coverage', () => {
    const machine = _machine1.provideOptions(({ isDefined }) => ({
      guards: { guard1: isDefined('events.payload') },
    }));

    const service = interpret(machine);
    const { start, useStateValue } = constructTests(service);

    test(...start());
    test(...useStateValue('state2'));
  });

  describe('#02 => string', () => {
    const machine: any = _machine2;

    const service = interpret(machine, { ...defaultC, mode: 'normal' });
    const { useStateValue, start } = constructTests(service);

    test(...start(1));
    test(...useStateValue('state1', 2));

    describe('#02 => Check the warnings', () => {
      test('#01 => Length of warnings', () =>
        expect(service._warningsCollector?.size).toBe(1));

      test('#02 => Check the warning', () =>
        expect(service._warningsCollector).toContain(
          'Predicate (guard1) is not defined',
        ));
    });

    test('#03 => add guard', () => {
      service.provideOptions(() => ({ guards: { guard1 } }));
    });

    test('#04 => the guard now allows the always transition', () => {
      service.softReset();
      expect(service.value).toBe('state2');
    });

    describe('#05 => Check the action', () => {
      test('#01 => Called one time', () => expect(guard1).toHaveBeenCalledTimes(1));

      test('#02 => Called with the correct arguments', () =>
        expect(guard1).toHaveBeenCalledWith(
          expect.objectContaining({ status: 'busy', tags: [], value: 'state1' }),
        ));
    });

    afterAll(() => {
      guard1.mockClear();
    });
  });

  describe('#03 => describer', () => {
    const machine: any = _machine3;
    const service = interpret(machine, { ...defaultC, mode: 'normal' });
    const { useStateValue, start } = constructTests(service);

    test(...start(1));
    test(...useStateValue('state1', 2));

    describe('#02 => Check the warnings', () => {
      test('#01 => Length of warnings', () =>
        expect(service._warningsCollector?.size).toBe(1));

      test('#02 => Check the warning', () =>
        expect(service._warningsCollector).toContain(
          'Predicate (guard1) is not defined',
        ));
    });

    test('#03 => add guard', () => {
      service.provideOptions(() => ({ guards: { guard1 } }));
    });

    test('#04 => the guard now allows the always transition', () => {
      service.softReset();
      expect(service.value).toBe('state2');
    });

    describe('#05 => Check the action', () => {
      test('#01 => Called one time', () => expect(guard1).toHaveBeenCalledTimes(1));

      test('#02 => Called with the correct arguments', () =>
        expect(guard1).toHaveBeenCalledWith(
          expect.objectContaining({ status: 'busy', tags: [], value: 'state1' }),
        ));
    });

    afterAll(() => guard1.mockClear());
  });

  describe('#04 => And/Or', () => {
    const machine = _machine4.provideOptions(({ isDefined, isNotDefined }) => ({
      guards: {
        returnFalse: isNotDefined('events'),
        returnFalse2: isDefined('events.type'),
        returnTrue: true,
        returnTrue2: isDefined('pContext.data'),
      },
    }));

    const service = interpret(machine, {
      context: { data: 5 },
      pContext: { data: 'avion' },
    });

    const { useStateValue, start } = constructTests(service);

    test(...start(1));
    test(...useStateValue('state2', 2));
  });
});
