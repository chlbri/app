import { createFileRoute } from '@tanstack/react-router';
import { RoadmapHero } from './-components/Hero';
import { LayersSection } from './-components/Layers';
import { Pipeline } from './-components/Pipeline';

export const Route = createFileRoute('/roadmap/')({
  component: () => {
    const service = Route.useRouteContext({ select: s => s.roadmapService });

    if (!service) return null;

    return (
      <div className='px-4 py-8 sm:px-8'>
        <div className='mx-auto max-w-7xl space-y-16'>
          <RoadmapHero />
          <Pipeline />
          <LayersSection />
        </div>
      </div>
    );
  },
});
