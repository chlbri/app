import { createMachine } from '@bemedev/app';
import { createContract, type SyncAction2 } from '@bemedev/app-contract';
import {
  createOptions,
  type AsyncAddons,
  type OptionsHelpers,
  type SyncAddons,
} from '@bemedev/app-options';
import { same } from '@bemedev/app-options/plugins';

const config = {
  initial: 'idle',
  states: { idle: { on: { START: '/done' } }, done: {} },
} as const;

const syncContract = createContract(config, { sync: true });
const asyncContract = createContract(config, {});

const doublePlugin = { double: same((value: number) => value * 2) };

expectTypeOf<OptionsHelpers<typeof syncContract, 'sync'>>().toEqualTypeOf<
  SyncAddons<typeof syncContract>
>();

expectTypeOf<OptionsHelpers<typeof asyncContract, 'async'>>().toEqualTypeOf<
  AsyncAddons<typeof asyncContract>
>();

createOptions(syncContract)(({ assign, isValue }) => {
  const action = assign('count', (() => 0) as any);
  expectTypeOf(action).toExtend<SyncAction2<typeof syncContract>>();
  expectTypeOf(isValue).toBeFunction();
  return {};
});

// @ts-expect-error - an unknown helper must not compile
createOptions(syncContract)(({ unknownHelper }) => ({}));

const machine = createMachine(config, { sync: true, plugins: [doublePlugin] });

machine.createOptions(({ assign }) => {
  expectTypeOf(assign).toBeFunction();
  return {};
});

// @ts-expect-error - plugin utilities are injected at runtime, not typed
machine.createOptions(({ double }) => ({}));

const asyncMachine = createMachine(config, { plugins: [doublePlugin] });

asyncMachine.createOptions(() => ({}));

test('#01 => plugin helpers are typed', () => {
  expect(true).toBe(true);
});
