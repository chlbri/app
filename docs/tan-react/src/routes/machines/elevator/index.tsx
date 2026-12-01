import { createFileRoute } from '@tanstack/react-router';

import { ElevatorPage } from './-page';
import { createElevatorService } from './-service';

/**
 * File route for `/machines/elevator`, seeding the route context with a fresh
 * service from {@linkcode createElevatorService} and rendering
 * {@linkcode ElevatorPage}.
 */
export const Route = createFileRoute('/machines/elevator/')({
  context: () => ({ machineService: createElevatorService() }),
  staticData: { title: 'Elevator' },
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
