import { createContract } from '@bemedev/app-contract';
import { createOptions, type Addons } from '@bemedev/app-options';

const config = {
  initial: 'idle',
  states: { idle: { on: { START: '/done' } }, done: {} },
} as const;

const syncContract = createContract(config, {});

expectTypeOf<Addons<typeof syncContract>['assign']>().toBeFunction();

createOptions(syncContract)(({ assign }) => {
  expectTypeOf(assign).toBeFunction();
  return {};
});

// @ts-expect-error - unknown helper on createOptions
createOptions(syncContract)(({ unknownHelper }) => ({}));

test('#01 => utility typings', () => {
  expect(true).toBe(true);
});
