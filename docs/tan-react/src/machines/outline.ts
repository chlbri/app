import { createMachine, interpret } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';
import type { SyncInterpreterFrom } from '@bemedev/app/types';

/**
 * The scroll-spy machine of the `/docs` outline.
 *
 * It only remembers which heading of which document is being read. The article
 * of a page sends `SET` while scrolling, and the right rail and the mobile
 * outline subscribe to `active`; storing the page keeps a marker from leaking
 * into the next document before that article takes over.
 */
export const outlineMachine = createMachine(
  {
    initial: 'ready',
    states: { ready: { on: { SET: { actions: ['setPage', 'setActive'] } } } },
  },
  {
    context: type({ page: 'string', active: 'string' }),
    eventsMap: type({ SET: { page: 'string', active: 'string' } }),
    sync: true,
  },
).provideOptions(({ assign }) => ({
  actions: {
    setPage: assign('page', { SET: ({ payload }) => payload.page }),
    setActive: assign('active', { SET: ({ payload }) => payload.active }),
  },
}));

export type OutlineService = SyncInterpreterFrom<typeof outlineMachine>;

/**
 * Creates the outline machine service owned by the `/docs` layout route.
 *
 * The interpreter ignores events while idle, so the service is started right
 * away; the machine has no activities and therefore needs no stop hook.
 *
 * @returns A fresh started service, with no document and no active heading.
 */
export const createOutlineService = () => {
  const service = interpret(outlineMachine, { context: { page: '', active: '' } });

  service.start();
  return service;
};
