import { createMachine, type } from '@bemedev/app';

import { editorEvents, editorMachineContext } from '../core/types';

const pContext = type({
  simulation: {
    service: 'any',
    document: 'any',
    previousPaths: 'any',
    unsubscribe: 'any',
    snapshot: 'any',
    notify: 'any',
  },
});

const base = createMachine('editor', {} as any, {
  context: editorMachineContext,
  pContext,
  eventsMap: editorEvents,
  sync: true,
});

// D: trivial provideOptions
export const D = base.provideOptions(() => ({}));

// E: one assign action
export const E = base.provideOptions(({ assign }) => ({
  actions: { x: assign(({ context }) => context) },
}));

// F: any-returning provideOptions
export const F = base.provideOptions(({ assign }) => {
  const reduce = assign(({ context }) => context);
  return { actions: { x: reduce } } as any;
});
