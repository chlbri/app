import { createContract } from '@bemedev/app-contract';
import { createOptions } from '@bemedev/app-options';

describe('TESTS', () => {
  const config = {
    initial: 'idle',
    states: { idle: { on: { START: '/done' } }, done: {} },
  } as const;

  const syncContract = createContract(config, { sync: true });
  const asyncContract = createContract(config, {});

  describe('#01 => createOptions / per call', () => {
    test('#01 => exposes a stable helper surface in both modes', () => {
      const expected = [
        '_doWhile',
        '_for',
        '_while',
        'action',
        'assign',
        'batch',
        'erase',
        'filter',
        'forceSend',
        'guardBatch',
        'isDefined',
        'isNotDefined',
        'isNotValue',
        'isValue',
        'pauseActivity',
        'pauseTimer',
        'resend',
        'resumeActivity',
        'resumeTimer',
        'sendTo',
        'stopActivity',
        'stopTimer',
      ];

      const sync: string[] = [];
      const async: string[] = [];

      createOptions(syncContract)(helpers => {
        sync.push(...Object.keys(helpers));
        return {};
      });

      createOptions(asyncContract)(helpers => {
        async.push(...Object.keys(helpers));
        return {};
      });

      expect(sync.sort()).toStrictEqual(expected);
      expect(async.sort()).toStrictEqual(expected);
    });
  });
});
