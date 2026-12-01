import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { AtmPage } from './-page';
import { createAtmService } from './-service';

/**
 * File route for the ATM example.
 *
 * Exposes a fresh type {@linkcode AtmService} through route context and
 * renders {@linkcode AtmPage} with it.
 */
export const Route = createFileRoute('/machines/atm/')({
  context: () => ({ machineService: createAtmService() }),
  staticData: { title: 'ATM' },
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
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <AtmPage service={service} />
      </>
    );
  },
});
