import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
import { createOptions } from '@bemedev/app-options';

const config = {
  initial: 'idle',
  states: { idle: { on: { SEND: '/done' } }, done: {} },
} as const;

const syncContract = createContract(config, {
  context: type({ count: 'number' }),
  pContext: type({ token: 'string' }),
  eventsMap: type({ SEND: 'never' }),
});

const asyncContract = createContract(config, {
  context: type({ count: 'number' }),
  pContext: type({ token: 'string' }),
  eventsMap: type({ SEND: 'never' }),
});

const state = (count: number, token?: string) =>
  ({
    context: { count },
    pContext: { token },
    event: { type: 'SEND', payload: {} },
  }) as any;

describe('#01 => createOptions / sync', () => {
  test('#01 => assign keyed path returns a merger', () => {
    const options = createOptions(syncContract)(({ assign }) => ({
      actions: { increment: assign('count', ({ context }) => context.count + 1) },
    }));

    const result = (options.actions!.increment as any)!(state(1, 'token'));

    expect(result).toEqual({ mergers: [{ key: 'count', source: { count: 2 } }] });
  });

  test('#02 => assign keyless returns a source merger', () => {
    const options = createOptions(syncContract)(({ assign }) => ({
      actions: { reset: assign(() => ({ count: 0 })) },
    }));

    const result = (options.actions!.reset as any)!(state(3));

    expect(result).toEqual({ mergers: [{ source: { count: 0 } }] });
  });

  test('#03 => erase without keys returns an empty source', () => {
    const options = createOptions(syncContract)(({ erase }) => ({
      actions: { clear: erase() },
    }));

    expect((options.actions!.clear as any)!(state(1))).toEqual({
      mergers: [{ source: undefined }],
    });
  });

  describe('#04 => isValue and isDefined read context paths', () => {
    const options = createOptions(syncContract)(({ isValue, isDefined }) => ({
      guards: {
        isOne: isValue('context.count', 1),
        hasToken: isDefined('pContext.token'),
      },
    }));

    test('#01 => isValue matches the value', () => {
      expect(options.guards!.isOne!(state(1))).toBe(true);
    });

    test('#02 => isValue rejects another value', () => {
      expect(options.guards!.isOne!(state(2))).toBe(false);
    });

    test('#03 => isDefined accepts a defined token', () => {
      expect(options.guards!.hasToken!(state(1, 'token'))).toBe(true);
    });

    test('#04 => isDefined rejects a missing token', () => {
      expect(options.guards!.hasToken!(state(1))).toBe(false);
    });
  });

  describe('#05 => guardBatch combines guards with and/or', () => {
    const options = createOptions(syncContract)(({ isValue, guardBatch }) => ({
      guards: {
        isOneOrTwo: guardBatch({
          or: [isValue('context.count', 1), isValue('context.count', 2)],
        }),
      },
    }));

    test('#01 => accepts the first value', () => {
      expect(options.guards!.isOneOrTwo!(state(1))).toBe(true);
    });

    test('#02 => accepts the second value', () => {
      expect(options.guards!.isOneOrTwo!(state(2))).toBe(true);
    });

    test('#03 => rejects another value', () => {
      expect(options.guards!.isOneOrTwo!(state(3))).toBe(false);
    });
  });

  describe('#06 => action runs the side effect', () => {
    const spy = vi.fn();
    const options = createOptions(syncContract)(({ action }) => ({
      actions: { trace: action(spy) },
    }));

    test('#01 => trace invokes the action', () => {
      (options.actions!.trace as any)!(state(1));
    });

    test('#02 => spy is called once', () => {
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('#07 => resend and pauseActivity build plain actions', () => {
    const options = createOptions(syncContract)(({ resend, pauseActivity }) => ({
      actions: {
        again: resend({ type: 'SEND', payload: undefined } as any),
        paused: pauseActivity('trace'),
      },
    }));

    test('#01 => resend builds a resend action', () => {
      expect((options.actions!.again as any)!(state(1))).toEqual({
        resend: { type: 'SEND', payload: undefined },
      });
    });

    test('#02 => pauseActivity builds a pause action', () => {
      expect((options.actions!.paused as any)!(state(1))).toEqual({
        context: { count: 1 },
        pContext: { token: undefined },
        pauseActivity: 'trace',
      });
    });
  });
});

describe('#02 => createOptions / action helpers', () => {
  test('#01 => assign maps the function result', () => {
    const options = createOptions(asyncContract)(({ assign }) => ({
      actions: { increment: assign('count', ({ context }) => context.count + 1) },
    }));

    const result = (options.actions!.increment as any)!(state(1, 'token'));

    expect(result).toEqual({ mergers: [{ key: 'count', source: { count: 2 } }] });
  });

  describe('#02 => action runs the side effect', () => {
    const spy = vi.fn();
    const options = createOptions(asyncContract)(({ action }) => ({
      actions: { trace: action(spy) },
    }));
    let result: any;

    test('#01 => trace invokes the action', () => {
      result = (options.actions!.trace as any)!(state(1));
    });

    test('#02 => spy is called once', () => {
      expect(spy).toHaveBeenCalledTimes(1);
    });

    test('#03 => trace returns an empty object', () => {
      expect(result).toEqual({});
    });
  });

  test('#03 => sendTo builds a sentEvent action', () => {
    const options = createOptions(asyncContract)(({ sendTo }) => ({
      actions: {
        toChild: sendTo()(() => ({
          to: 'child',
          event: { type: 'SEND', payload: undefined } as any,
        })),
      },
    }));

    const result = (options.actions!.toChild as any)!(state(1));

    expect(result).toEqual({
      sentEvent: { to: 'child', event: { type: 'SEND', payload: undefined } },
    });
  });
});

describe('#03 => createOptions / runtime', () => {
  test('#01 => keeps sync config', () => expect(syncContract.config).toBe(config));
  test('#02 => keeps async config', () => expect(asyncContract.config).toBe(config));
});

describe('#04 => createOptions / recursive legacy', () => {
  describe('#01 => provideOptions exposes the previous options as _legacy', () => {
    let legacy: any;

    test('#01 => builds the chained options', () => {
      const builder = createOptions(syncContract)
        .provideOptions(({ assign }) => ({
          actions: {
            increment: assign('count', ({ context }) => context.count + 1),
          },
        }))
        .provideOptions(({ assign }, { _legacy }) => {
          legacy = _legacy;

          return { actions: { reset: assign('count', () => 0) } };
        });

      builder(() => ({}));
    });

    test('#02 => legacy keeps the increment action', () => {
      expect(legacy.actions.increment).toBeDefined();
    });

    test('#03 => legacy omits the reset action', () => {
      expect(legacy.actions.reset).toBeUndefined();
    });
  });

  describe('#02 => provide is an alias of provideOptions', () => {
    let legacy: any;

    test('#01 => builds through provide', () => {
      const builder = createOptions(syncContract)
        .provide(({ assign }) => ({
          actions: {
            increment: assign('count', ({ context }) => context.count + 1),
          },
        }))
        .provide((_, { _legacy }) => {
          legacy = _legacy;
          return {};
        });

      builder(() => ({}));
    });

    test('#02 => legacy keeps the increment action', () => {
      expect(legacy.actions.increment).toBeDefined();
    });
  });

  describe('#03 => the legacy is cumulative across chained calls', () => {
    const seen: string[][] = [];

    test('#01 => records each legacy through the chain', () => {
      createOptions(syncContract)
        .provideOptions(() => ({ actions: { first: () => ({}) } }))
        .provideOptions((_, { _legacy }) => {
          seen.push(Object.keys(_legacy.actions));
          return { actions: { second: () => ({}) } };
        })
        .provideOptions((_, { _legacy }) => {
          seen.push(Object.keys(_legacy.actions));
          return { actions: { third: () => ({}) } };
        })(() => ({}));
    });

    test('#02 => first level sees only first', () => {
      expect(seen[0]).toEqual(['first']);
    });

    test('#03 => second level sees first and second', () => {
      expect(seen[1]).toEqual(['first', 'second']);
    });
  });

  describe('#04 => the latest options override the previous ones', () => {
    const first = () => ({});
    const second = () => ({});
    let legacy: any;

    test('#01 => provides both overrides', () => {
      createOptions(syncContract)
        .provideOptions(() => ({ actions: { same: first } }))
        .provideOptions(() => ({ actions: { same: second } }))((_, { _legacy }) => {
        legacy = _legacy;
        return {};
      });
    });

    test('#02 => legacy keeps the latest action', () => {
      expect(legacy.actions.same).toBe(second);
    });
  });

  describe('#05 => the legacy is frozen at every level', () => {
    let legacy: any;

    test('#01 => provides the chained options', () => {
      createOptions(syncContract)
        .provideOptions(({ assign }) => ({
          actions: {
            increment: assign('count', ({ context }) => context.count + 1),
          },
        }))
        .provideOptions((_, { _legacy }) => {
          legacy = _legacy;
          return {};
        })(() => ({}));
    });

    test('#02 => legacy is frozen', () => {
      expect(Object.isFrozen(legacy)).toBe(true);
    });

    test('#03 => legacy actions are frozen', () => {
      expect(Object.isFrozen(legacy.actions)).toBe(true);
    });

    test('#04 => assigning legacy.actions throws', () => {
      expect(() => {
        legacy.actions = {};
      }).toThrow();
    });
  });

  describe('#06 => guards, delays and actors are merged in the legacy', () => {
    const guard = () => true;
    const child = () => ({});
    const emitter = () => ({});
    let legacy: any;

    test('#01 => provides the merged options', () => {
      createOptions(syncContract)
        .provideOptions(() => ({
          guards: { previous: guard },
          delays: { DELAY: 100 },
          actors: { children: { previous: child as any } },
        }))
        .provideOptions(() => ({
          guards: { current: () => false },
          delays: { OTHER: 200 },
          actors: { emitters: { current: emitter as any } },
        }))((_, { _legacy }) => {
        legacy = _legacy;
        return {};
      });
    });

    test('#02 => legacy keeps the previous guard', () => {
      expect(legacy.guards.previous).toBe(guard);
    });

    test('#03 => legacy defines the current guard', () => {
      expect(legacy.guards.current).toBeDefined();
    });

    test('#04 => legacy merges the delays', () => {
      expect(legacy.delays).toStrictEqual({ DELAY: 100, OTHER: 200 });
    });

    test('#05 => legacy keeps the previous child actor', () => {
      expect(legacy.actors.children.previous).toBe(child);
    });

    test('#06 => legacy keeps the current emitter actor', () => {
      expect(legacy.actors.emitters.current).toBe(emitter);
    });
  });

  describe('#07 => provide tolerates a callback returning undefined', () => {
    let legacy: any;

    test('#01 => provides an undefined callback result', () => {
      createOptions(syncContract).provide(() => undefined as any)(
        (_, { _legacy }) => {
          legacy = _legacy;
          return {};
        },
      );
    });

    test('#02 => legacy is empty', () => {
      expect(legacy).toStrictEqual({
        actions: {},
        guards: {},
        delays: {},
        actors: { children: {}, emitters: {}, promises: {} },
      });
    });
  });
});
