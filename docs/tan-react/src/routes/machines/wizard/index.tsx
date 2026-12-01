import { createWizardService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { WizardPage } from './-page';

export const Route = createFileRoute('/machines/wizard/')({
  context: () => ({ machineService: createWizardService() }),
  head: () => ({
    meta: [
      { title: 'Form wizard — machine examples' },
      {
        name: 'description',
        content:
          'A multi-step form where every step is a state and every validator is a guard.',
      },
    ],
  }),
  component: function WizardRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <WizardPage service={service} />;
  },
});
