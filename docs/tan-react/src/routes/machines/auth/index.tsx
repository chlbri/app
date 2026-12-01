import { createAuthService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { AuthPage } from './-page';

export const Route = createFileRoute('/machines/auth/')({
  context: () => ({ machineService: createAuthService() }),
  head: () => ({
    meta: [
      { title: 'Authentication — machine examples' },
      {
        name: 'description',
        content:
          'An authentication session where signing in waits for a single typed outcome.',
      },
    ],
  }),
  component: function AuthRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <AuthPage service={service} />;
  },
});
