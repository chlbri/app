import { createTurnstileService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { TurnstilePage } from './-page';

export const Route = createFileRoute('/machines/turnstile/')({
  context: () => ({ machineService: createTurnstileService() }),
  head: () => ({
    meta: [
      { title: 'Turnstile — machine examples' },
      {
        name: 'description',
        content:
          'A turnstile gate with temporary unlock, automatic relock and an alarm branch.',
      },
    ],
  }),
  component: function TurnstileRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <TurnstilePage service={service} />;
  },
});
