import { createElevatorService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { ElevatorPage } from './-page';

export const Route = createFileRoute('/machines/elevator/')({
  context: () => ({ machineService: createElevatorService() }),
  head: () => ({
    meta: [
      { title: 'Elevator — machine examples' },
      {
        name: 'description',
        content:
          'An elevator with direction states, retargetable calls and delayed arrivals.',
      },
    ],
  }),
  component: function ElevatorRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <ElevatorPage service={service} />;
  },
});
