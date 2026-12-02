import { createFileRoute } from '@tanstack/react-router';

import { PlaygroundSection } from './-components';
import { FamilySection } from './-components/Family';
import { HeroSection } from './-components/Hero';
import { Kicker } from './-components/Kicker';
import { PhilosophySection } from './-components/Philosophy';
import { QuickStartSection } from './-components/QuickStart';
import { RoadmapHero } from './-components/Roadmap/Hero';
import { LayersSection } from './-components/Roadmap/Layers';
import { Pipeline } from './-components/Roadmap/Pipeline';

export const Route = createFileRoute('/(home)/')({
  component: () => {
    const service = Route.useRouteContext({ select: s => s.docsService });

    return (
      <div className='px-4 py-8 sm:px-8'>
        <div className='mx-auto max-w-7xl space-y-20'>
          <HeroSection />
          <PhilosophySection />
          <QuickStartSection />
          <FamilySection />
          {service ? <PlaygroundSection /> : null}

          <section id='roadmap' className='scroll-mt-24 space-y-8'>
            <Kicker>// 05 — the pipeline</Kicker>

            <div className='space-y-16'>
              <RoadmapHero />
              <Pipeline />
              <LayersSection />
            </div>
          </section>
        </div>
      </div>
    );
  },
});
