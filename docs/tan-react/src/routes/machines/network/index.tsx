import { createNetworkService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { NetworkPage } from './-page';

export const Route = createFileRoute('/machines/network/')({
  context: () => ({ machineService: createNetworkService() }),
  head: () => ({
    meta: [
      { title: 'Network handshake — machine examples' },
      {
        name: 'description',
        content:
          'A network handshake that races a success event against a delayed timeout.',
      },
    ],
  }),
  component: function NetworkRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <NetworkPage service={service} />;
  },
});
