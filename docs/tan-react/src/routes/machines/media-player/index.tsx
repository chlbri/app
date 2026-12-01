import { createMediaPlayerService } from './-service';
import { createFileRoute } from '@tanstack/react-router';
import { MediaPlayerPage } from './-page';

export const Route = createFileRoute('/machines/media-player/')({
  context: () => ({ machineService: createMediaPlayerService() }),
  head: () => ({
    meta: [
      { title: 'Media player — machine examples' },
      {
        name: 'description',
        content:
          'A media player where transport is a state and track metadata lives in context.',
      },
    ],
  }),
  component: function MediaPlayerRoute() {
    const service = Route.useRouteContext({ select: s => s.machineService });
    return <MediaPlayerPage service={service} />;
  },
});
