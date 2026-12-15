import { createFileRoute } from '@tanstack/react-router';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { useLocale } from '#locale';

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
    const { Locale: LocaleC } = useLocale();

    return (
      <div className='px-4 py-10 sm:px-8 sm:py-14'>
        <div className='mx-auto max-w-7xl space-y-24 sm:space-y-32'>
          <HeroSection />
          <PhilosophySection />
          <QuickStartSection />
          <FamilySection />
          {service ? <PlaygroundSection /> : null}

          <section id='roadmap' className='scroll-mt-24 space-y-10'>
            <Kicker>
              <LocaleC>{locale => translate('roadmap.kicker').to(locale)}</LocaleC>
            </Kicker>

            <div className='space-y-20'>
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
