import type {
  ContractEventsOf,
  ContractPathsOf,
  ContractPContextOf,
  ContractSyncOf,
  ContractTagsOf,
} from '@bemedev/app-contract';

import asyncGuards from './contracts/asyncGuards.fsm';
import auth from './contracts/auth.fsm';
import counter from './contracts/counter.fsm';
import parallel from './contracts/parallel.fsm';
import stairs from './contracts/stairs.fsm';
import wizard from './contracts/wizard.fsm';

describe('#01 => generated contract register', () => {
  test('#01 => resolves counter paths', () => {
    expectTypeOf<ContractPathsOf<typeof counter>>().toEqualTypeOf<
      '/' | '/idle' | '/active'
    >();
  });

  test('#02 => resolves nested compound paths', () => {
    expectTypeOf<ContractPathsOf<typeof stairs>>().toEqualTypeOf<
      '/' | '/ground' | '/first' | '/first/landing' | '/first/closet' | '/second'
    >();
  });

  test('#03 => resolves parallel region paths', () => {
    expectTypeOf<ContractPathsOf<typeof parallel>>().toEqualTypeOf<
      | '/'
      | '/left'
      | '/left/off'
      | '/left/on'
      | '/right'
      | '/right/idle'
      | '/right/advanced'
    >();
  });

  test('#04 => resolves typed event payloads', () => {
    expectTypeOf<
      Extract<ContractEventsOf<typeof wizard>, { type: 'SET_NAME' }>['payload']
    >().toEqualTypeOf<{ name: string }>();
  });

  test('#05 => counter sync is undefined', () => {
    expectTypeOf<ContractSyncOf<typeof counter>>().toEqualTypeOf<undefined>();
  });

  test('#06 => parallel sync is undefined', () => {
    expectTypeOf<ContractSyncOf<typeof parallel>>().toEqualTypeOf<undefined>();
  });

  test('#07 => auth sync is undefined', () => {
    expectTypeOf<ContractSyncOf<typeof auth>>().toEqualTypeOf<undefined>();
  });

  test('#08 => asyncGuards sync is undefined', () => {
    expectTypeOf<ContractSyncOf<typeof asyncGuards>>().toEqualTypeOf<undefined>();
  });

  test('#09 => resolves the private context', () => {
    expectTypeOf<ContractPContextOf<typeof auth>>().toEqualTypeOf<{
      token: string;
    }>();
  });

  test('#10 => counter declares the counting tag', () => {
    expectTypeOf<ContractTagsOf<typeof counter>>().toEqualTypeOf<'counting'>();
  });

  test('#11 => auth declares no tags', () => {
    expectTypeOf<ContractTagsOf<typeof auth>>().toEqualTypeOf<never>();
  });

  test('#12 => counter is frozen', () => {
    expect(Object.isFrozen(counter)).toBe(true);
  });

  test('#13 => auth is frozen', () => expect(Object.isFrozen(auth)).toBe(true));
});
