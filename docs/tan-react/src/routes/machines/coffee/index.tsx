import { createCoffeeService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { CoffeePage } from './-page';

export const Route = createFileRoute('/machines/coffee/')({
  context: () => ({ machineService: createCoffeeService() }),
  head: () => ({
    meta: [
      { title: 'Coffee machine — machine examples' },
      {
        name: 'description',
        content:
          'A compound coffee machine: grinding, extracting and pouring nested under brewing.',
      },
    ],
  }),
  component: function CoffeeRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <CoffeePage service={service} />;
  },
});
