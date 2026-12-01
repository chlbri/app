import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { RocketPage } from './-page';
import { createRocketService } from './-service';

/**
 * File-based route for the rocket example, mounting {@linkcode RocketPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/rocket/')({
  context: () => ({ machineService: createRocketService() }),
  staticData: { title: 'Rocket launch' },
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
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <RocketPage service={service} />
      </>
    );
  },
});
