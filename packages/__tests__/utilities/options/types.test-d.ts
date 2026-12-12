import { createContract } from '@bemedev/app-contract';
import {
  createOptions,
  type AsyncAddons,
  type SyncAddons,
} from '@bemedev/app-options';

const config = {
  initial: 'idle',
  states: { idle: { on: { START: '/done' } }, done: {} },
} as const;

const syncContract = createContract(config, { sync: true });

expectTypeOf<SyncAddons<typeof syncContract>['assign']>().toBeFunction();

expectTypeOf<AsyncAddons<typeof syncContract>['assign']>().toBeFunction();

createOptions(syncContract)(({ assign }) => {
  expectTypeOf(assign).toBeFunction();
  return {};
});

// @ts-expect-error - unknown helper on createOptions
createOptions(syncContract)(({ unknownHelper }) => ({}));

test('#01 => utility typings', () => {
  expect(true).toBe(true);
});
