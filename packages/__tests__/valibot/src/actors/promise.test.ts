import { PromiseConfig_Schema } from '@bemedev/app-valibot';

import { createValibotTests } from '../fixtures';

describe('TESTS', () => {
  const schema = PromiseConfig_Schema('target1', 'target2');
  const { acceptation, success } = createValibotTests(schema);

  describe('#01 => Acceptation', acceptation);

  describe(
    '#02 => CASES',
    success(
      {
        invite: 'then as target string => true',
        parameters: [{ then: 'target1' }],
        expected: true,
      },
      {
        invite: 'then as transition object => true',
        parameters: [{ then: { target: 'target1', actions: 'action1' } }],
        expected: true,
      },
      {
        invite: 'catch as transition object => true',
        parameters: [
          {
            catch: {
              target: 'target2',
              actions: ['action1', 'action2'],
              guards: 'guard1',
            },
          },
        ],
        expected: true,
      },
      {
        invite: 'finally as action string => true',
        parameters: [{ finally: 'action1' }],
        expected: true,
      },
      {
        invite: 'finally as guarded array => true',
        parameters: [
          { finally: [{ guards: 'guard1', actions: 'action1' }, 'action2'] },
        ],
        expected: true,
      },
      {
        invite: 'then, catch and finally together => true',
        parameters: [{ then: 'target1', catch: 'target2', finally: 'action1' }],
        expected: true,
      },
      { invite: 'empty promise config => false', parameters: [{}], expected: false },
      {
        invite: 'invalid then target => false',
        parameters: [{ then: 'invalid' }],
        expected: false,
      },
      {
        invite: 'then cannot be an array => false',
        parameters: [{ then: ['target1'] }],
        expected: false,
      },
      {
        invite: 'invalid extra property => false',
        parameters: [{ then: 'target1', extra: 123 }],
        expected: false,
      },
    ),
  );
});
