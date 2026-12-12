import { createContract } from '@bemedev/app-contract';
import { createOptions } from '@bemedev/app-options';
import { expectTypeOf } from 'vite-plus/test';

describe('#01 => utility added to options', () => {
  const config = {
    initial: 'idle',
    states: { idle: { on: { START: '/done' } }, done: {} },
  } as const;

  const syncContract = createContract(config, { sync: true });
  const asyncContract = createContract(config, {});

  test('#03 => contract helpers stay available', () => {
    createOptions(syncContract)(({ assign }) => {
      expectTypeOf(assign).toBeFunction();
      return {};
    });

    createOptions(asyncContract)(({ assign }) => {
      expectTypeOf(assign).toBeFunction();
      return {};
    });
  });
});
