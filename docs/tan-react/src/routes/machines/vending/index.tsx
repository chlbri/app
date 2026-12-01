import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { VendingPage } from './-page';
import { createVendingService } from './-service';

/**
 * File-based route for the vending example, mounting {@linkcode VendingPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/vending/')({
  context: () => ({ machineService: createVendingService() }),
  staticData: { title: 'Vending machine' },
  head: () => ({
    meta: [
      { title: 'Vending machine — machine examples' },
      {
        name: 'description',
        content:
          'Credit, payload guards and a delayed dispense transition in a vending machine.',
      },
    ],
  }),
  component: function VendingRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <VendingPage service={service} />
      </>
    );
  },
});
