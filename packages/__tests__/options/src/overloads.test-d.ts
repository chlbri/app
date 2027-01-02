import { createMachine } from '@bemedev/app';
import {
  createContract,
  type ContractActorsMapOf,
  type ContractContextOf,
  type ContractEventsOf,
  type ContractOptionsOf,
  type ContractPContextOf,
} from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
import { createOptions } from '@bemedev/app-options';

import fetcher from './contracts/fetcher.fsm';

const config = {
  initial: 'idle',
  states: {
    idle: { on: { FETCH: '/loading' } },
    loading: {
      actors: {
        load: { then: '/done', catch: { target: '/error', actions: 'setError' } },
      },
      on: { RETRY: '/idle' },
    },
    done: {},
    error: { on: { RETRY: '/idle' } },
  },
} as const;

describe('typed overloads', () => {
  const named = createContract('fetcher', config);

  test('#01 => named createContract resolves the full registry surface', () => {
    expectTypeOf<ContractContextOf<typeof named>>().toEqualTypeOf<{
      status: string;
    }>();
    expectTypeOf<ContractPContextOf<typeof named>>().toBeAny();
    expectTypeOf<
      NonNullable<ContractActorsMapOf<typeof named>['promises']>
    >().toExtend<{ load: { then: never; catch: string } }>();
    type CatchEvent = Extract<
      ContractEventsOf<typeof named>,
      { type: 'load::catch' }
    >;
    expectTypeOf<CatchEvent['payload']>().toEqualTypeOf<string>();
    type Actions = NonNullable<ContractOptionsOf<typeof named>['actions']>;
    expectTypeOf<Actions>().toHaveProperty('setError');
  });

  test('#02 => types override only the fields they provide', () => {
    const overridden = createContract('fetcher', config, {
      context: type({ other: 'boolean' }),
    });
    expectTypeOf<ContractContextOf<typeof overridden>>().toEqualTypeOf<{
      other: boolean;
    }>();
    expectTypeOf<
      NonNullable<ContractActorsMapOf<typeof overridden>['promises']>
    >().toExtend<{ load: { then: never; catch: string } }>();
  });

  test('#03 => named createMachine resolves the full registry surface', () => {
    const machine = createMachine('fetcher', config);
    expectTypeOf(machine).not.toBeAny();
  });

  test('#04 => a fourth argument is rejected', () => {
    // @ts-expect-error - createContract accepts at most three arguments
    createContract('fetcher', config, {}, {});
    // @ts-expect-error - createMachine accepts at most three arguments
    createMachine('fetcher', config, {}, {});
  });

  test('#05 => unnamed call infers every schema field', () => {
    const unnamed = createContract(config, {
      context: type({ status: 'string' }),
      pContext: type({ token: 'string' }),
      eventsMap: type({ FETCH: 'never', RETRY: 'never' }),
      actorsMap: type({ promises: { load: { then: 'never', catch: 'string' } } }),
    });
    expectTypeOf<ContractContextOf<typeof unnamed>>().toEqualTypeOf<{
      status: string;
    }>();
    expectTypeOf<ContractPContextOf<typeof unnamed>>().toEqualTypeOf<{
      token: string;
    }>();
  });

  test('#06 => Assign keeps its two call forms and rejects options', () => {
    createOptions(fetcher)(({ assign }) => {
      assign('status', ({ context }) => context.status);
      assign(() => ({ status: 'idle' }));
      // @ts-expect-error - extra options argument is rejected
      assign('status', () => 'error', { max: 100 });
      return {};
    });
  });
});
