import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { PomodoroPage } from './-page';
import { createPomodoroService } from './-service';

/**
 * File-based route for the pomodoro example, mounting {@linkcode PomodoroPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/pomodoro/')({
  context: () => ({ machineService: createPomodoroService() }),
  staticData: { title: 'Pomodoro' },
  head: () => ({
    meta: [
      { title: 'Pomodoro — machine examples' },
      {
        name: 'description',
        content:
          'A pomodoro timer with a real re-entering countdown and pause as a state.',
      },
    ],
  }),
  component: function PomodoroRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <PomodoroPage service={service} />
      </>
    );
  },
});
