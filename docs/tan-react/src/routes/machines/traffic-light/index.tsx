import { createTrafficLightService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { TrafficLightPage } from './-page';

export const Route = createFileRoute('/machines/traffic-light/')({
  context: () => ({ machineService: createTrafficLightService() }),
  head: () => ({
    meta: [
      { title: 'Traffic light — machine examples' },
      {
        name: 'description',
        content:
          'A timed traffic light machine: after transitions, tags and an emergency branch.',
      },
    ],
  }),
  component: function TrafficLightRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <TrafficLightPage service={service} />;
  },
});
