import { createKanbanService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { KanbanPage } from './-page';

export const Route = createFileRoute('/machines/kanban/')({
  context: () => ({ machineService: createKanbanService() }),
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
    return <KanbanPage service={service} />;
  },
});
