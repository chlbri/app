import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { TrafficLightPage } from './-page';
import { createTrafficLightService } from './-service';

/**
 * File-based route for the traffic-light example, mounting
 * {@linkcode TrafficLightPage} with a dedicated machine service exposed through
 * route context.
 */
export const Route = createFileRoute('/machines/traffic-light/')({
  context: () => ({ machineService: createTrafficLightService() }),
  staticData: { title: 'Traffic light' },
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
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <TrafficLightPage service={service} />
      </>
    );
  },
});
