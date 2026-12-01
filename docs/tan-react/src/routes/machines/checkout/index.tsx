import { createCheckoutService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { CheckoutPage } from './-page';

export const Route = createFileRoute('/machines/checkout/')({
  context: () => ({ machineService: createCheckoutService() }),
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
    return <CheckoutPage service={service} />;
  },
});
