import { createFileRoute } from '@tanstack/react-router';

import { PlaygroundSection } from './-components';
import { RoadmapCta } from './-components/cta';
import { FamilySection } from './-components/Family';
import { HeroSection } from './-components/Hero';
import { PhilosophySection } from './-components/Philosophy';
import { QuickStartSection } from './-components/QuickStart';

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
          <RoadmapCta />
        </div>
      </div>
    );
  },
});
