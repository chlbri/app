import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { CheckoutPage } from './-page';
import { createCheckoutService } from './-service';

/**
 * File route for the checkout example.
 *
 * Exposes a fresh type {@linkcode CheckoutService} through route context and
 * renders {@linkcode CheckoutPage} with it.
 */
export const Route = createFileRoute('/machines/checkout/')({
  context: () => ({ machineService: createCheckoutService() }),
  staticData: { title: 'Checkout' },
  head: () => ({
    meta: [
      { title: 'Checkout — machine examples' },
      {
        name: 'description',
        content:
          'A checkout funnel with an empty-cart guard and a processing state with one outcome.',
      },
    ],
  }),
  component: function CheckoutRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <CheckoutPage service={service} />
      </>
    );
  },
});
