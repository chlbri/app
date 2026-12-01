import { createOrderService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { OrderPage } from './-page';

export const Route = createFileRoute('/machines/order/')({
  context: () => ({ machineService: createOrderService() }),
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
    return <OrderPage service={service} />;
  },
});
