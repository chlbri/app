import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { WashingPage } from './-page';
import { createWashingService } from './-service';

/**
 * File-based route for the washing example, mounting {@linkcode WashingPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/washing/')({
  context: () => ({ machineService: createWashingService() }),
  staticData: { title: 'Washing machine' },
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
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <WashingPage service={service} />
      </>
    );
  },
});
