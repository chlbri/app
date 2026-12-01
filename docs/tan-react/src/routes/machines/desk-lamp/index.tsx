import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { DeskLampPage } from './-page';
import { createDeskLampService } from './-service';

/**
 * File route for `/machines/desk-lamp`, seeding the route context with a fresh
 * service from {@linkcode createDeskLampService} and rendering
 * {@linkcode DeskLampPage}.
 */
export const Route = createFileRoute('/machines/desk-lamp/')({
  context: () => ({ machineService: createDeskLampService() }),
  staticData: { title: 'Desk lamp' },
  head: () => ({
    meta: [
      { title: 'Desk lamp — machine examples' },
      {
        name: 'description',
        content:
          'A desk lamp with three brightness positions cycled by a single switch event.',
      },
    ],
  }),
  component: function DeskLampRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <DeskLampPage service={service} />
      </>
    );
  },
});
