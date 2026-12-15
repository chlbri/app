import { Fn } from '@bemedev/app/bemedev';

import { QuizMachine } from './quiz.fsm';

describe('TESTS => coverage', () => {
  describe('#1 => Plugins', () => {
    const { rebatch, reveal } = QuizMachine.plugins;
    const TESTS = [rebatch, reveal] as const;
    const ORIGINALS_toString = TESTS.map(fn => fn.toString);
    TESTS.forEach(fn => (fn.toString = vi.fn(() => fn.name)));

    afterAll(() => {
      TESTS.forEach((fn, index) => (fn.toString = ORIGINALS_toString[index]));
    });

    describe.each(TESTS)('#%$ => plugin "%s"', arg => {
      it(`#1 => The machine has "${arg.name}"" plugin`, () => {
        expect(arg).toBeDefined();
      });

      it(`#2 => "${arg.name}" is a function`, () => {
        expectTypeOf(arg).toExtend<Fn>();
        expect(arg).toBeTypeOf('function');
      });
    });
  });
});
