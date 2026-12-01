import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { GarageDoorPage } from './-page';
import { createGarageDoorService } from './-service';

/**
 * File-based route for the garage door example, mounting
 * {@linkcode GarageDoorPage} with a dedicated machine service exposed through
 * route context.
 */
export const Route = createFileRoute('/machines/garage-door/')({
  context: () => ({ machineService: createGarageDoorService() }),
  staticData: { title: 'Garage door' },
  head: () => ({
    meta: [
      { title: 'Garage door — machine examples' },
      {
        name: 'description',
        content:
          'A garage door with delayed arrival and in-flight reversal, expressed as four states and two events.',
      },
    ],
  }),
  component: function GarageDoorRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <GarageDoorPage service={service} />
      </>
    );
  },
});
