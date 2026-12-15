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
      <div className='relative px-4 py-10 sm:px-8 sm:py-14'>
        <div
          aria-hidden='true'
          className='parallax-scene pointer-events-none absolute inset-0 overflow-clip'
        >
          <div className='parallax-deep bg-mono-orange-light/5 absolute top-1/4 -right-32 size-96 rounded-full blur-3xl' />
          <div className='parallax-medium bg-mono-cyan/5 absolute top-1/2 -left-40 size-80 rounded-full blur-3xl' />
          <div className='parallax-deep bg-mono-green/5 absolute top-2/3 -right-28 size-96 rounded-full blur-3xl' />
          <div className='parallax-medium bg-mono-purple/5 absolute bottom-10 left-1/4 size-80 rounded-full blur-3xl' />
        </div>

        <div className='relative mx-auto max-w-7xl space-y-24 sm:space-y-32'>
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
