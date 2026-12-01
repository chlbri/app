import { createAtmService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { AtmPage } from './-page';

export const Route = createFileRoute('/machines/atm/')({
  context: () => ({ machineService: createAtmService() }),
  head: () => ({
    meta: [
      { title: 'ATM — machine examples' },
      {
        name: 'description',
        content:
          'A guarded ATM session: PIN attempts, lockout and balance-checked withdrawals.',
      },
    ],
  }),
  component: function AtmRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <AtmPage service={service} />;
  },
});
