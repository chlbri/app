import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { KanbanPage } from './-page';
import { createKanbanService } from './-service';

/**
 * File-based route for the kanban example, mounting {@linkcode KanbanPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/kanban/')({
  context: () => ({ machineService: createKanbanService() }),
  staticData: { title: 'Kanban ticket' },
  head: () => ({
    meta: [
      { title: 'Kanban ticket — machine examples' },
      {
        name: 'description',
        content:
          'A kanban ticket workflow where the board columns are the legal transitions.',
      },
    ],
  }),
  component: function KanbanRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <KanbanPage service={service} />
      </>
    );
  },
});
