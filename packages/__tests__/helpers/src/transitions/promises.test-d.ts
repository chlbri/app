import type {
  EventArgAll,
  PromiseConfig,
  ToEvents,
  TransitionsConfig,
} from '@bemedev/app-contract';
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
