import { createFileRoute } from '@tanstack/react-router';
import { DeskLampPage } from './-page';
import { createDeskLampService } from './-service';

export const Route = createFileRoute('/machines/desk-lamp/')({
  context: () => ({ machineService: createDeskLampService() }),
  head: () => ({
    meta: [
      { title: 'Desk lamp — machine examples' },
      {
        name: 'description',
        content:
          'A desk lamp with three brightness positions cycled by a single switch event.',
      },
    ],
  }),
  component: function DeskLampRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <DeskLampPage service={service} />;
  },
});
