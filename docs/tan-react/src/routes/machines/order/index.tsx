import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { OrderPage } from './-page';
import { createOrderService } from './-service';

/**
 * File-based route for the order example, mounting {@linkcode OrderPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/order/')({
  context: () => ({ machineService: createOrderService() }),
  staticData: { title: 'Order fulfilment' },
  head: () => ({
    meta: [
      { title: 'Order fulfilment — machine examples' },
      {
        name: 'description',
        content:
          'An order fulfilment pipeline where progress is a chain of states, never a percentage.',
      },
    ],
  }),
  component: function OrderRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <OrderPage service={service} />
      </>
    );
  },
});
