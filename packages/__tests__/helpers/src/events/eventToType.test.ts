import { INIT_EVENT } from '@bemedev/app-options/plugins/internal';
import { eventToType } from '@bemedev/app/events';
import { createTests } from '@bemedev/dev-utils/vitest-extended';

describe('eventToType', () => {
  const { acceptation, success } = createTests(eventToType);

  describe('#00 => Acceptation', acceptation);

  describe(
    '#01 => success',
    success(
      { invite: 'string', parameters: INIT_EVENT, expected: INIT_EVENT },
      {
        invite: 'undefined payload',
        parameters: { type: 'NEXT', payload: {} },
        expected: 'NEXT',
      },
      {
        invite: 'empty payload',
        parameters: { type: 'NEXT', payload: {} },
        expected: 'NEXT',
      },
      {
        invite: 'number payload',
        parameters: { type: 'NEXT2', payload: 67 },
        expected: 'NEXT2',
      },
      {
        invite: 'empty object payload',
        parameters: { type: 'NEXT2', payload: {} },
        expected: 'NEXT2',
      },
      {
        invite: 'object payload',
        parameters: { type: 'DATA', payload: { data: 23 } },
        expected: 'DATA',
      },
    ),
  );
});
