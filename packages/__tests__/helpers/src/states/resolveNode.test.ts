import { resolveNode } from '@bemedev/app/states';

test('#01 => resolveNode -> coverage', () => {
  const inc = vi.fn();
  const options = { actions: { inc } };
  const config = { entry: 'inc', exit: 'inc' };

  const node = resolveNode(config, options);
  expect(node).toStrictEqual({
    after: [],
    always: [],
    entry: [inc],
    exit: [inc],
    children: [],
    emitters: [],
    promises: [],
    on: [],
    states: [],
    tags: [],
    type: 'atomic',
  });
});

test('#02 => resolveNode aligns emitter, child, promise and transition shapes', () => {
  const inc = vi.fn();
  const isOk = vi.fn(() => true);
  const options = { actions: { inc }, guards: { isOk } };
  const config = {
    on: { GO: '/done' },
    actors: {
      stream: { next: { actions: 'inc' }, error: '/done', complete: 'inc' },
      child: { on: { PING: '/done' } },
      load: { then: { actions: 'inc' }, catch: '/done', finally: 'inc' },
    },
  } as any;

  const node = resolveNode(config, options);

  expect(node.on[0]).toMatchObject({
    __id: 'GO',
    target: '/done',
    actions: [],
    guards: [],
  });

  expect(node.emitters[0]).toEqual({
    src: undefined,
    next: [{ target: undefined, actions: [inc], guards: [] }],
    error: [{ target: '/done', actions: [], guards: [] }],
    complete: [{ target: undefined, actions: [inc], guards: [] }],
  });

  expect(node.children[0].on[0]).toMatchObject({
    __id: 'PING',
    target: '/done',
    actions: [],
    guards: [],
  });

  expect(node.promises[0]).toEqual({
    src: undefined,
    then: [{ target: undefined, actions: [inc], guards: [] }],
    catch: [{ target: '/done', actions: [], guards: [] }],
    finally: ['inc'],
  });
});
