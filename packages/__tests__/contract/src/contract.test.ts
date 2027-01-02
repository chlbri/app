import {
  createContract,
  type ContractContextOf,
  type ContractEventArgOf,
  type ContractEventsOf,
  type ContractEventTypeOf,
  type ContractOptionsOf,
  type ContractPathsOf,
  type ContractPContextOf,
  type ContractSyncOf,
  type EventStrings,
  type MachineOptions2,
  type SimpleMachineOptions,
  type WorkingStatus,
} from '@bemedev/app-contract';
import type { StateValue } from '@bemedev/app-contract/bemedev';

import contract, { config, types } from './auth.fsm';

/** Empty object with no keys, matching the initial/after/always event payloads. */
type EmptyObject = Record<never, never>;

describe('#01 => createContract', () => {
  test('#01 => keeps the config reference', () => {
    expect(contract.config).toBe(config);
  });

  test('#02 => keeps the types reference', () => expect(contract.types).toBe(types));
  test('#03 => is frozen', () => expect(Object.isFrozen(contract)).toBe(true));

  test('#04 => does not expose options', () => {
    expect('options' in contract).toBe(false);
  });

  test('#05 => does not expose a name', () => {
    expect('name' in contract).toBe(false);
  });

  test('#06 => defaults types to an empty object', () => {
    const empty = createContract({ initial: 'idle', states: { idle: {} } });

    expect(empty.types).toEqual({});
  });

  test('#07 => accepts transitions, guarded actions and actors', () => {
    const rich = createContract({
      initial: 'idle',
      states: {
        idle: {
          on: { GO: { target: '/done', actions: 'doIt', guards: 'canGo' } },
          after: { 100: '/done' },
          actors: { child: { on: { NEXT: '/done' } } },
        },
        done: {},
      },
    });

    expect(rich.config).toMatchObject({ initial: 'idle' });
  });

  test('#08 => describe returns the machine', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });
    const descriptions = {
      general: ['A simple contract'],
      actors: { children: {}, emitters: {}, promises: {} },
      delays: {},
      actions: {},
      guards: {},
      states: { '/idle': ['The idle state'] },
    };

    const returned = described.describe(descriptions);

    expect(returned).toBe(described);
  });

  test('#09 => describe attaches the descriptions', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });
    const descriptions = {
      general: ['A simple contract'],
      actors: { children: {}, emitters: {}, promises: {} },
      delays: {},
      actions: {},
      guards: {},
      states: { '/idle': ['The idle state'] },
    };

    described.describe(descriptions);

    expect(described.descriptions).toEqual(descriptions);
  });

  test('#10 => cumulates general descriptions', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });

    described.describe({
      general: ['First'],
      actions: { first: ['First action'] },
      states: { '/idle': ['Idle'] },
    });
    described.describe({
      general: ['Second'],
      actions: { first: ['More first'], second: ['Second action'] },
      states: { '/idle': ['Still idle'] },
    });

    expect(described.descriptions?.general).toEqual(['First', 'Second']);
  });

  test('#11 => cumulates first action descriptions', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });

    described.describe({
      general: ['First'],
      actions: { first: ['First action'] },
      states: { '/idle': ['Idle'] },
    });
    described.describe({
      general: ['Second'],
      actions: { first: ['More first'], second: ['Second action'] },
      states: { '/idle': ['Still idle'] },
    });

    expect(described.descriptions?.actions?.first).toEqual([
      'First action',
      'More first',
    ]);
  });

  test('#12 => adds second action descriptions', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });

    described.describe({
      general: ['First'],
      actions: { first: ['First action'] },
      states: { '/idle': ['Idle'] },
    });
    described.describe({
      general: ['Second'],
      actions: { first: ['More first'], second: ['Second action'] },
      states: { '/idle': ['Still idle'] },
    });

    expect(described.descriptions?.actions?.second).toEqual(['Second action']);
  });

  test('#13 => cumulates idle state descriptions', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });

    described.describe({
      general: ['First'],
      actions: { first: ['First action'] },
      states: { '/idle': ['Idle'] },
    });
    described.describe({
      general: ['Second'],
      actions: { first: ['More first'], second: ['Second action'] },
      states: { '/idle': ['Still idle'] },
    });

    expect(described.descriptions?.states?.['/idle']).toEqual([
      'Idle',
      'Still idle',
    ]);
  });

  test('#14 => empty general description stays undefined', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });

    described.describe({ general: [] });

    expect(described.descriptions?.general).toBeUndefined();
  });

  test('#15 => empty state description stays undefined', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });

    described.describe({ states: { '/idle': [] } });

    expect(described.descriptions?.states?.['/idle']).toBeUndefined();
  });

  test('#16 => empty actors default to empty maps', () => {
    const described = createContract({ initial: 'idle', states: { idle: {} } });

    described.describe({ actors: {} });

    expect(described.descriptions?.actors).toStrictEqual({
      children: {},
      emitters: {},
      promises: {},
    });
  });
});

describe('#02 => contract types', () => {
  test('#01 => paths', () => {
    expectTypeOf<ContractPathsOf<typeof contract>>().toEqualTypeOf<
      '/' | '/idle' | '/authenticated' | '/authenticated/loading'
    >();
  });

  test('#02 => context', () => {
    expectTypeOf<ContractContextOf<typeof contract>>().toEqualTypeOf<{
      count: number;
    }>();
  });

  test('#03 => pContext', () => {
    expectTypeOf<ContractPContextOf<typeof contract>>().toEqualTypeOf<{
      token: string;
    }>();
  });

  test('#04 => event type', () => {
    expectTypeOf<
      Extract<ContractEventTypeOf<typeof contract>, 'LOGIN'>
    >().toEqualTypeOf<'LOGIN'>();
  });

  test('#05 => event payload', () => {
    type Login = Extract<ContractEventsOf<typeof contract>, { type: 'LOGIN' }>;
    expectTypeOf<Login['payload']>().toEqualTypeOf<never>();
  });

  test('#06 => event argument', () => {
    expectTypeOf<
      Extract<ContractEventArgOf<typeof contract>, 'LOGIN'>
    >().toEqualTypeOf<'LOGIN'>();
  });

  test('#07 => default sync flag', () => {
    expectTypeOf<ContractSyncOf<typeof contract>>().toEqualTypeOf<undefined>();
  });

  test('#08 => async options surface', () => {
    expectTypeOf<ContractOptionsOf<typeof contract>>().toExtend<
      MachineOptions2<
        typeof contract,
        {
          children: never;
          emitters: never;
          promises: never;
          tags: never;
          actions: never;
          delays: never;
          guards: never;
        }
      >
    >();
  });

  test('#09 => simple options surface', () => {
    const plain = createContract({ initial: 'idle', states: { idle: {} } });
    expectTypeOf<ContractOptionsOf<typeof plain>>().toExtend<
      SimpleMachineOptions<typeof plain>
    >();
  });

  test('#10 => describe keys come from the registry', () => {
    type Described = Parameters<typeof contract.describe>[0];
    type ActionKeys = keyof NonNullable<Described['actions']>;

    expectTypeOf<ActionKeys>().toEqualTypeOf<'dodo'>();
  });
});

declare module '@bemedev/app-contract' {
  interface Register {
    'named.contract': {
      paths: {
        map: {
          targets: '/' | '/authenticated';
          initial: 'idle';
          states: {
            idle: { targets: '/' | '/authenticated' };
            authenticated: { targets: '/' };
          };
        };
        all: '/' | '/idle' | '/authenticated';
      };
      events: 'LOGIN';
      options: {
        children: never;
        emitters: never;
        promises: never;
        tags: never;
        actions: 'login';
        guards: never;
        delays: never;
      };
      context: undefined;
      eventMap: { LOGIN: never };
      actorsMap: Record<never, never>;
      tags: never;
      pContext: { token: string };
    };
  }
}

describe('#03 => named contract', () => {
  const named = createContract('named.contract', {
    initial: 'idle',
    states: {
      idle: { on: { LOGIN: { target: '/authenticated', actions: ['login'] } } },
      authenticated: {},
    },
  });

  test('#01 => keeps the config reference', () => {
    expect(named.config).toMatchObject({ initial: 'idle' });
  });

  test('#02 => resolves paths from the registry', () => {
    expectTypeOf<ContractPathsOf<typeof named>>().toEqualTypeOf<
      '/' | '/idle' | '/authenticated'
    >();
  });

  test('#03 => resolves pContext from the registry', () => {
    expectTypeOf<ContractPContextOf<typeof named>>().toEqualTypeOf<{
      token: string;
    }>();
  });

  test('#04 => resolves events from the registry', () => {
    type Login = Extract<ContractEventsOf<typeof named>, { type: 'LOGIN' }>;
    expectTypeOf<Login['payload']>().toEqualTypeOf<never>();
  });

  test('#05 => resolves strict async options from the registry', () => {
    expectTypeOf<ContractOptionsOf<typeof named>>().toExtend<
      MachineOptions2<
        typeof named,
        {
          children: never;
          emitters: never;
          promises: never;
          tags: never;
          actions: 'login';
          guards: never;
          delays: never;
        }
      >
    >();
  });

  test('#06 => describe keys come from the registry', () => {
    type Described = Parameters<typeof named.describe>[0];
    type ActionKeys = keyof NonNullable<Described['actions']>;

    expectTypeOf<ActionKeys>().toEqualTypeOf<'login'>();
  });

  describe('#07 => Params of an option', () => {
    type LoginAction = NonNullable<
      NonNullable<ContractOptionsOf<typeof named>['actions']>['login']
    >;
    type Params = Parameters<Extract<LoginAction, (...args: any[]) => any>>[0];

    test('#01 => keyof State', () => {
      type KeyParams = keyof Params;
      expectTypeOf<KeyParams>().toEqualTypeOf<
        'event' | 'pContext' | 'context' | 'status' | 'value' | 'tags'
      >();
    });

    test('#02 => event', () => {
      expectTypeOf<Params['event']>().toEqualTypeOf<
        | { type: 'LOGIN'; payload: never; __internal?: EventStrings }
        | { type: 'machine$$init'; payload: EmptyObject; __internal?: EventStrings }
        | {
            type: `${string}/machine$$after`;
            payload: EmptyObject;
            __internal?: EventStrings;
          }
        | {
            type: `${string}/machine$$always`;
            payload: EmptyObject;
            __internal?: EventStrings;
          }
      >();
    });

    test('#03 => pContext', () => {
      expectTypeOf<Params['pContext']>().toEqualTypeOf<{ token: string }>();
    });

    test('#04 => context', () => {
      expectTypeOf<Params['context']>().toEqualTypeOf<undefined>();
    });

    test('#05 => status', () => {
      expectTypeOf<Params['status']>().toEqualTypeOf<WorkingStatus>();
    });

    test('#06 => tags', () => {
      expectTypeOf<Params['tags']>().toEqualTypeOf<never[]>();
    });

    test('#07 => value', () => {
      expectTypeOf<Params['value']>().toEqualTypeOf<StateValue>();
    });
  });
});
