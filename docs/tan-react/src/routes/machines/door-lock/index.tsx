import { createFileRoute } from '@tanstack/react-router';

import { DoorLockPage } from './-page';
import { createDoorLockService } from './-service';

/**
 * File route for `/machines/door-lock`, seeding the route context with a fresh
 * service from {@linkcode createDoorLockService} and rendering
 * {@linkcode DoorLockPage}.
 */
export const Route = createFileRoute('/machines/door-lock/')({
  context: () => ({ machineService: createDoorLockService() }),
  staticData: { title: 'Door lock' },
  head: () => ({
    meta: [
      { title: 'Door lock — machine examples' },
      {
        name: 'description',
        content:
          'A keypad door lock with payload guards, attempt tracking and an alarm state.',
      },
    ],
  }),
  component: function DoorLockRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <DoorLockPage service={service} />;
  },
});
