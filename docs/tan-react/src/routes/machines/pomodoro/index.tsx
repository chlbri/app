import { createPomodoroService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { PomodoroPage } from './-page';

export const Route = createFileRoute('/machines/pomodoro/')({
  context: () => ({ machineService: createPomodoroService() }),
  head: () => ({
    meta: [
      { title: 'Pomodoro — machine examples' },
      {
        name: 'description',
        content:
          'A pomodoro timer with a real self-transition countdown and pause as a state.',
      },
    ],
  }),
  component: function PomodoroRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <PomodoroPage service={service} />;
  },
});
