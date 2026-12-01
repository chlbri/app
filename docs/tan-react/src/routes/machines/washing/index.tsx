import { createWashingService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { WashingPage } from './-page';

export const Route = createFileRoute('/machines/washing/')({
  context: () => ({ machineService: createWashingService() }),
  head: () => ({
    meta: [
      { title: 'Washing machine — machine examples' },
      {
        name: 'description',
        content:
          'A washing machine cycle with linear phases and a door-closed guard.',
      },
    ],
  }),
  component: function WashingRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <WashingPage service={service} />;
  },
});
