import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';

export const config = {
  initial: 'idle',
  entry: ['dodo'],
  states: {
    idle: { on: { LOGIN: '/authenticated' } },
    authenticated: { initial: 'loading', states: { loading: {} } },
  },
} as const;

export const types = {
  context: type({ count: 'number' }),
  pContext: type({ token: 'string' }),
  eventsMap: type({ LOGIN: 'never' }),
} as const;

/**
 * Named contract registered by the CLI-generated `app.gen.ts`.
 *
 * Its paths, events and `pContext` are resolved from the register entry, so the
 * type tests in `contract.test.ts` only pass when the CLI generated the file
 * from this `*.fsm.ts` source.
 */
export default createContract('auth', config, types).describe({
  actions: { dodo: ['fine'] },
});
