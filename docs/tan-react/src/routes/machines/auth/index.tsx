import { createFileRoute } from '@tanstack/react-router';

import { AuthPage } from './-page';
import { createAuthService } from './-service';

/**
 * File route for the authentication example.
 *
 * Exposes a fresh type {@linkcode AuthService} through route context and
 * renders {@linkcode AuthPage} with it.
 */
export const Route = createFileRoute('/machines/auth/')({
  context: () => ({ machineService: createAuthService() }),
  staticData: { title: 'Authentication' },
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
