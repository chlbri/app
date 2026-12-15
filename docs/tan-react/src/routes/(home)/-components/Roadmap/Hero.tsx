import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { Cpu, Repeat, Workflow } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Badge } from '#/ui/components/badge';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { ROADMAP_STAGES } from '../../-data';
import {
  DotGridBackdrop,
  RoadmapHeroGridVisual,
  RoadmapHeroVisual,
} from '../illustrations';

/** Matches Tailwind's `xl` breakpoint. */
const PIPELINE_XL_QUERY = '(min-width: 1280px)';

const usePipelineScrollProgress = (
  ref: { current: HTMLDivElement | null },
  stages: number,
) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const sticky = element.firstElementChild as HTMLElement | null;
    if (!sticky) return;

    const media = window.matchMedia(PIPELINE_XL_QUERY);
    let frame = 0;
    let previousStep = 0;

    const update = () => {
      frame = 0;

      if (!media.matches) {
        element.style.removeProperty('--pipeline-progress');
        if (previousStep !== 0) {
          previousStep = 0;
          setStep(0);
        }
        return;
      }

      const range = element.offsetHeight - sticky.offsetHeight;
      const top = element.getBoundingClientRect().top;
      const raw = range > 0 ? -top / range : 0;
      const progress = Math.min(1, Math.max(0, raw));
      element.style.setProperty('--pipeline-progress', progress.toFixed(4));

      const next =
        progress <= 0
          ? 0
          : progress >= 1
            ? stages + 1
            : Math.min(stages, Math.ceil(progress * stages));

      if (next !== previousStep) {
        previousStep = next;
        setStep(next);
      }
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    media.addEventListener('change', schedule);

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(element);
    observer?.observe(sticky);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      media.removeEventListener('change', schedule);
      observer?.disconnect();
    };
  }, [ref, stages]);

  return step;
};

export const RoadmapHero: FC = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.roadmapService,
  });

  useStartMachine(service);
  const hooks = useService(service);
  const { Locale } = useLocale();
  const LocaleC = useMemo(() => Locale, []);
  const scrollRef = useRef<HTMLDivElement>(null);
  const step = usePipelineScrollProgress(scrollRef, ROADMAP_STAGES.length);

  return (
    <LocaleC>
      {locale => {
        const explanations = translate('roadmap.hero.explanations').to(locale);

        return (
          <div ref={scrollRef} className='relative xl:motion-safe:h-[360vh]'>
            <div className='xl:motion-safe:sticky xl:motion-safe:top-0 xl:motion-safe:flex xl:motion-safe:h-screen xl:motion-safe:items-center'>
              <section className='border-mono-line from-mono-panel to-mono-bg xl:parallax-scene relative w-full overflow-hidden rounded-3xl border bg-linear-to-b px-8 py-6 shadow-2xl sm:px-10 sm:py-8 lg:px-12 lg:py-10'>
                <div className='bg-mono-orange-light/10 xl:parallax-medium absolute top-0 right-0 -mt-24 -mr-24 size-72 rounded-full blur-3xl' />
                <div className='bg-mono-purple/10 xl:parallax-deep absolute bottom-0 left-1/4 -mb-24 size-72 rounded-full blur-3xl' />

                <DotGridBackdrop className='dot-grid-fade pointer-events-none absolute inset-0 h-full w-full' />

                <div
                  aria-hidden='true'
                  className='pointer-events-none absolute inset-0 flex items-center justify-center px-6 opacity-10 sm:opacity-15 xl:hidden'
                >
                  <RoadmapHeroGridVisual
                    ariaLabel={translate('roadmap.hero.visualAria').to(locale)}
                  />
                </div>

                <div
                  aria-hidden='true'
                  className='pointer-events-none absolute top-1/2 right-8 hidden w-76 -translate-y-1/2 xl:block xl:w-[20rem]'
                >
                  <div className='xl:parallax-soft'>
                    <RoadmapHeroVisual
                      ariaLabel={translate('roadmap.hero.visualAria').to(locale)}
                    />
                  </div>
                </div>

                <div className='relative z-10 flex min-h-80 flex-col justify-center sm:min-h-96 lg:min-h-136'>
                  <div className='xl:reveal max-w-xl space-y-6 lg:max-w-120 xl:max-w-136'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <Badge variant='blue'>
                        <Workflow className='size-3.5' />{' '}
                        {translate('roadmap.hero.livePipeline').to(locale)}
                      </Badge>

                      <Badge variant='purple'>
                        <Repeat className='size-3.5' />{' '}
                        {translate('roadmap.hero.autoAdvancing').to(locale)}
                      </Badge>

                      <hooks.Wrapper
                        selector={({ status, context: { ticks } }) => {
                          const isReady = status !== 'idle' && status !== 'stopped';
                          return { isReady, ticks };
                        }}
                      >
                        {({ isReady, ticks }) => (
                          <Badge variant={isReady ? 'active' : 'secondary'}>
                            <Cpu className='size-3.5' />
                            {translate('roadmap.hero.liveMachine', {
                              count: ticks,
                            }).to(locale)}
                          </Badge>
                        )}
                      </hooks.Wrapper>
                    </div>

                    <h2 className='max-w-xl font-sans text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl'>
                      <span className='text-mono-fg'>
                        {translate('roadmap.hero.titleLead').to(locale)}
                      </span>
                      <span className='text-mono-green'>
                        {translate('roadmap.hero.titleContract').to(locale)}
                      </span>
                      <span className='text-mono-fg'>
                        {translate('roadmap.hero.titleTo').to(locale)}
                      </span>
                      <span className='text-mono-orange-light'>
                        {translate('roadmap.hero.titleApp').to(locale)}
                      </span>
                      <span className='text-mono-fg'>
                        {translate('roadmap.hero.titleTail').to(locale)}
                      </span>
                    </h2>

                    <p
                      key={`${locale}-${step}`}
                      className='text-mono-dim xl:text-slide-in min-h-28 max-w-xl font-sans text-base leading-relaxed'
                    >
                      {explanations[step] ?? explanations[0]}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        );
      }}
    </LocaleC>
  );
};
