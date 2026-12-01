import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { NetworkPage } from './-page';
import { createNetworkService } from './-service';

/**
 * File-based route for the network example, mounting {@linkcode NetworkPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/network/')({
  context: () => ({ machineService: createNetworkService() }),
  staticData: { title: 'Network handshake' },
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
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <NetworkPage service={service} />
      </>
    );
  },
});
