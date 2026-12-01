import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { CoffeePage } from './-page';
import { createCoffeeService } from './-service';

/**
 * File route for `/machines/coffee`, seeding the route context with a fresh
 * service from {@linkcode createCoffeeService} and rendering
 * {@linkcode CoffeePage}.
 */
export const Route = createFileRoute('/machines/coffee/')({
  context: () => ({ machineService: createCoffeeService() }),
  staticData: { title: 'Coffee machine' },
  head: () => ({
    meta: [
      { title: 'Coffee machine — machine examples' },
      {
        name: 'description',
        content:
          'A compound coffee machine: grinding, extracting and pouring nested under brewing, with a cup that can be drunk and returned.',
      },
    ],
  }),
  component: function CoffeeRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <CoffeePage service={service} />
      </>
    );
  },
});
