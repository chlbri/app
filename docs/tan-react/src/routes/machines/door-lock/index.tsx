import { createDoorLockService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { DoorLockPage } from './-page';

export const Route = createFileRoute('/machines/door-lock/')({
  context: () => ({ machineService: createDoorLockService() }),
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
