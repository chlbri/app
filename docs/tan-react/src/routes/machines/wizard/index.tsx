import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { WizardPage } from './-page';
import { createWizardService } from './-service';

/**
 * File-based route for the wizard example, mounting {@linkcode WizardPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/wizard/')({
  context: () => ({ machineService: createWizardService() }),
  staticData: { title: 'Form wizard' },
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
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <WizardPage service={service} />
      </>
    );
  },
});
