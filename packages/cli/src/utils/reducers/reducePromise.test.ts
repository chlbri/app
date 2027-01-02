import { createTests } from '@bemedev/dev-utils/vitest-extended';

import { reducePromise } from './reducePromise';

describe('reducePromise', () => {
  const { acceptation, success } = createTests(reducePromise, {
    transform: ({ actions, guards, targets }) => ({
      actions: Array.from(actions),
      guards: Array.from(guards),
      targets: Array.from(targets),
    }),
  });

  describe('#00 => acceptation', acceptation);

  describe(
    '#01 => Success',
    success(
      {
        invite: 'empty promise config',
        parameters: [{} as any],
        expected: { actions: [], guards: [], targets: [] },
      },
      {
        invite: 'then as string target',
        parameters: [{ then: '/done' }],
        expected: { actions: [], guards: [], targets: ['/done'] },
      },
      {
        invite: 'then with actions and guards',
        parameters: [
          { then: { target: '/done', actions: 'onThen', guards: 'canThen' } },
        ],
        expected: { actions: ['onThen'], guards: ['canThen'], targets: ['/done'] },
      },
      {
        invite: 'catch with array actions and guards',
        parameters: [
          {
            catch: {
              target: '/error',
              actions: ['logError', 'track'],
              guards: ['hasError', 'isRecoverable'],
            },
          },
        ],
        expected: {
          actions: ['logError', 'track'],
          guards: ['hasError', 'isRecoverable'],
          targets: ['/error'],
        },
      },
      {
        invite: 'finally as string action',
        parameters: [{ finally: 'onFinally' }],
        expected: { actions: ['onFinally'], guards: [], targets: [] },
      },
      {
        invite: 'finally as activity object',
        parameters: [{ finally: { guards: 'alwaysTrue', actions: 'onFinally' } }],
        expected: { actions: ['onFinally'], guards: ['alwaysTrue'], targets: [] },
      },
      {
        invite: 'deduplicates across then, catch and finally',
        parameters: [
          {
            then: { actions: 'shared', guards: 'sharedGuard', target: '/done' },
            catch: { actions: 'shared', guards: 'sharedGuard', target: '/done' },
            finally: { actions: 'shared', guards: 'sharedGuard' },
          },
        ],
        expected: {
          actions: ['shared'],
          guards: ['sharedGuard'],
          targets: ['/done'],
        },
      },
    ),
  );
});
