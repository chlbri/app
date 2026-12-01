import { createDroneService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { DronePage } from './-page';

export const Route = createFileRoute('/machines/drone/')({
  context: () => ({ machineService: createDroneService() }),
  head: () => ({
    meta: [
      { title: 'Delivery drone — machine examples' },
      {
        name: 'description',
        content:
          'A delivery drone whose takeoff is guarded by battery and whose altitude follows flight phases.',
      },
    ],
  }),
  component: function DroneRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <DronePage service={service} />;
  },
});
