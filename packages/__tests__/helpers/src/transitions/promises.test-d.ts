import type {
  EventArgAll,
  PromiseConfig,
  PromiseError,
  PromiseReturn,
  ToEvents,
  TransitionsConfig,
} from '@bemedev/app-contract';
import { createContract, type ContractActorsMapOf } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
import { createOptions } from '@bemedev/app-options';
import type { GetEventKeysFromTransitions } from '@bemedev/app/transitions';
import { describe, expectTypeOf, test } from 'vitest';

const promiseConfig = {
  actors: {
    fetch: {
      then: '/done',
      catch: { guards: 'log', actions: 'track', target: '/idle' },
      finally: [{ guards: 'g', actions: 'a' }],
    },
  },
} as const satisfies TransitionsConfig;

describe('Promise actors', () => {
  test('#01 => PromiseConfig satisfies TransitionsConfig', () => {
    expectTypeOf(promiseConfig).toExtend<TransitionsConfig>();
  });

  test('#02 => extracts then/catch event keys', () => {
    type Keys = GetEventKeysFromTransitions<typeof promiseConfig>;
    expectTypeOf<Keys>().toEqualTypeOf<'actors.fetch.then' | 'actors.fetch.catch'>();
  });

  test('#03 => derives then/catch events and payloads', () => {
    type EventsMap = { LOGIN: 'never' };
    type Actors = { promises: { fetch: { then: number; catch: string } } };
    type Events = ToEvents<EventsMap, Actors>;
    type Args = EventArgAll<Events>;

    type ThenEvent = Extract<Args, { type: 'fetch::then' }>;
    type CatchEvent = Extract<Args, { type: 'fetch::catch' }>;

    expectTypeOf<ThenEvent['payload']>().toEqualTypeOf<number>();
    expectTypeOf<CatchEvent['payload']>().toEqualTypeOf<string>();
  });

  test('#04 => PromiseConfig is an ActorConfig', () => {
    type P = PromiseConfig;
    expectTypeOf<{ actors: { fetch: P } }>().toExtend<TransitionsConfig>();
  });
});

describe('Promise source typing', () => {
  const contract = createContract(
    {
      initial: 'idle',
      states: { idle: { actors: { load: { then: '/done' } } }, done: {} },
    },
    { actorsMap: type({ promises: { load: { then: 'number', catch: 'string' } } }) },
  );

  type Actors = ContractActorsMapOf<typeof contract>;

  test('#01 => PromiseReturn and PromiseError extract the payloads', () => {
    expectTypeOf<PromiseReturn<'load', Actors>>().toEqualTypeOf<number>();
    expectTypeOf<PromiseError<'load', Actors>>().toEqualTypeOf<string>();
  });

  test('#02 => a promise source matches its then payload', () => {
    const options = createOptions(contract)(() => ({
      actors: { promises: { load: async () => 1 } },
    }));
    expectTypeOf(options).not.toBeAny();
  });

  test('#03 => a mismatched promise source return type is rejected', () => {
    createOptions(contract)(() => ({
      actors: {
        promises: {
          // @ts-expect-error - the source must resolve to a number
          load: async () => 'wrong',
        },
      },
    }));
  });
});

describe('Promise event edges', () => {
  test('#01 => a catch-less promise only emits its then event', () => {
    type Events = EventArgAll<
      ToEvents<{ GO: 'never' }, { promises: { load: { then: number } } }>
    >;
    type ThenEvent = Extract<Events, { type: 'load::then' }>;
    expectTypeOf<ThenEvent['payload']>().toEqualTypeOf<number>();
    expectTypeOf<Extract<Events, { type: 'load::catch' }>>().toEqualTypeOf<never>();
  });

  test('#02 => multiple promises keep their own payload unions', () => {
    type Events = EventArgAll<
      ToEvents<
        { GO: 'never' },
        { promises: { a: { then: number }; b: { then: string; catch: boolean } } }
      >
    >;
    type AThen = Extract<Events, { type: 'a::then' }>;
    type BCatch = Extract<Events, { type: 'b::catch' }>;
    expectTypeOf<AThen['payload']>().toEqualTypeOf<number>();
    expectTypeOf<BCatch['payload']>().toEqualTypeOf<boolean>();
  });

  test('#03 => an empty promise actor configuration is rejected', () => {
    const invalid = {
      actors: {
        // @ts-expect-error - a promise actor needs then, catch or finally
        fetch: {},
      },
    } satisfies TransitionsConfig;
    expectTypeOf(invalid).not.toBeAny();
  });

  test('#04 => promise finally accepts guarded tuples and string shorthand', () => {
    const config = {
      actors: {
        fetch: {
          then: '/done',
          finally: [{ guards: 'g', actions: 'a' }, 'fallback'],
        },
      },
    } as const satisfies TransitionsConfig;
    expectTypeOf(config).toExtend<TransitionsConfig>();
  });
});
