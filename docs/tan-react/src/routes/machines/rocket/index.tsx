import { createRocketService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { RocketPage } from './-page';

export const Route = createFileRoute('/machines/rocket/')({
  context: () => ({ machineService: createRocketService() }),
  head: () => ({
    meta: [
      { title: 'Rocket launch — machine examples' },
      {
        name: 'description',
        content:
          'A launch sequence whose countdown state decrements itself and hands over through always.',
      },
    ],
  }),
  component: function RocketRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <RocketPage service={service} />;
  },
});
