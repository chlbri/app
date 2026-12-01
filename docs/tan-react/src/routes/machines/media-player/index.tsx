import { createFileRoute } from '@tanstack/react-router';

import { MachineConfigAccordion } from '../-components/MachineConfigAccordion';
import { MediaPlayerPage } from './-page';
import { createMediaPlayerService } from './-service';

/**
 * File-based route for the media player example, mounting {@linkcode MediaPlayerPage}
 * with a dedicated machine service exposed through route context.
 */
export const Route = createFileRoute('/machines/media-player/')({
  context: () => ({ machineService: createMediaPlayerService() }),
  staticData: { title: 'Media player' },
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
    return (
      <>
        <MachineConfigAccordion config={service.machine.config} />
        <MediaPlayerPage service={service} />
      </>
    );
  },
});
