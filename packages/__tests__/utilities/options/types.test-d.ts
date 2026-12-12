import { createMachine } from '@bemedev/app';
import { createContract } from '@bemedev/app-contract';
import {
  createOptions,
  same,
  type AsyncAddons,
  type SyncAddons,
} from '@bemedev/app-options';

const config = {
  initial: 'idle',
  states: { idle: { on: { START: '/done' } }, done: {} },
} as const;

const syncContract = createContract(config, { sync: true });

const formatPlugin = { format: same((value: number) => `#${value}`) };

expectTypeOf<SyncAddons<typeof syncContract>['assign']>().toBeFunction();

expectTypeOf<AsyncAddons<typeof syncContract>['assign']>().toBeFunction();

createOptions(syncContract)(({ assign }) => {
  expectTypeOf(assign).toBeFunction();
  return {};
});

// @ts-expect-error - plugins are injected through the machine, not createOptions
createOptions(syncContract, formatPlugin);

const direct = createMachine(config, { sync: true, plugins: [formatPlugin] });

direct.createOptions(() => ({}));

// @ts-expect-error - unknown helper on createOptions
createOptions(syncContract)(({ unknownHelper }) => ({}));

// @ts-expect-error - unknown helper on a machine with a direct plugin
direct.createOptions(({ unknownHelper }) => ({}));

test('#01 => utility typings', () => {
  expect(true).toBe(true);
});
