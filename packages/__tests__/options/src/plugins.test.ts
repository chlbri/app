import { createContract } from '@bemedev/app-contract';
import { createOptions } from '@bemedev/app-options';

describe('#01 => TESTS', () => {
  const config = {
    initial: 'idle',
    states: { idle: { on: { START: '/done' } }, done: {} },
  } as const;

  const syncContract = createContract(config, {});
  const asyncContract = createContract(config, {});

  describe('#01 => createOptions / per call', () => {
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

    test('#01 => collects the sync helpers', () => {
      createOptions(syncContract)(helpers => {
        sync.push(...Object.keys(helpers));
        return {};
      });
    });

    test('#02 => collects the async helpers', () => {
      createOptions(asyncContract)(helpers => {
        async.push(...Object.keys(helpers));
        return {};
      });
    });

    test('#03 => sync helpers match the surface', () => {
      expect(sync.sort()).toStrictEqual(expected);
    });

    test('#04 => async helpers match the surface', () => {
      expect(async.sort()).toStrictEqual(expected);
    });
  });
});
