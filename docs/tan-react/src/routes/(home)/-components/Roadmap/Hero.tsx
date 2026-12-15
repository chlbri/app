import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { Cpu, Repeat, Workflow } from 'lucide-react';
import { useEffect, useRef } from 'react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Badge } from '#/ui/components/badge';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { ROADMAP_AUTO_DELAY_MS } from '../../-helpers';
import { DotGridBackdrop, RoadmapHeroVisual } from '../illustrations';

const STICKY_TOP = 80;

const usePipelineScrollProgress = (ref: { current: HTMLDivElement | null }) => {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const sticky = element.firstElementChild as HTMLElement | null;
    if (!sticky) return;

    let frame = 0;

    const update = () => {
      frame = 0;
      const range = element.offsetHeight - sticky.offsetHeight;
      const top = element.getBoundingClientRect().top;
      const raw = range > 0 ? (STICKY_TOP - top) / range : 0;
      const progress = Math.min(1, Math.max(0, raw));
      element.style.setProperty('--pipeline-progress', progress.toFixed(4));
    };

    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule);
    observer?.observe(element);
    observer?.observe(sticky);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      observer?.disconnect();
    };
  }, [ref]);
};

export const RoadmapHero: FC = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.roadmapService,
  });

  useStartMachine(service);
  const hooks = useService(service);
  const { Locale: LocaleC } = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  usePipelineScrollProgress(scrollRef);

  return (
    <LocaleC>
      {locale => (
        <div ref={scrollRef} className='relative motion-safe:h-[320vh]'>
          <div className='motion-safe:sticky motion-safe:top-20'>
            <section className='parallax-scene border-mono-line from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-b px-8 py-6 shadow-2xl sm:px-10 sm:py-8 lg:px-12 lg:py-10'>
              <div className='parallax-medium bg-mono-orange-light/10 absolute top-0 right-0 -mt-24 -mr-24 size-72 rounded-full blur-3xl' />
              <div className='parallax-deep bg-mono-purple/10 absolute bottom-0 left-1/4 -mb-24 size-72 rounded-full blur-3xl' />

              <DotGridBackdrop className='dot-grid-fade pointer-events-none absolute inset-0 h-full w-full' />

              <div
                aria-hidden='true'
                className='pointer-events-none absolute top-1/2 right-2 w-[min(86%,19rem)] -translate-y-1/2 opacity-20 sm:right-6 sm:w-[min(62%,20rem)] sm:opacity-45 lg:right-8 lg:w-76 lg:opacity-100 xl:w-[20rem]'
              >
                <div className='parallax-soft'>
                  <RoadmapHeroVisual
                    ariaLabel={translate('roadmap.hero.visualAria').to(locale)}
                  />
                </div>
              </div>

              <div className='relative z-10 flex min-h-80 flex-col justify-center sm:min-h-96 lg:min-h-136'>
                <div className='reveal max-w-xl space-y-6 lg:max-w-120 xl:max-w-136'>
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

                  <p className='text-mono-dim max-w-xl font-sans text-base leading-relaxed'>
                    {translate('roadmap.hero.bodyLead').to(locale)}
                    <span className='text-mono-fg'>
                      {translate('roadmap.hero.realMachine').to(locale)}
                    </span>
                    {translate('roadmap.hero.bodyAfterMachine').to(locale)}
                    <code className='text-mono-yellow font-mono'>after AUTO</code>
                    {translate('roadmap.hero.bodyAfterAuto', {
                      seconds: ROADMAP_AUTO_DELAY_MS / 1000,
                    }).to(locale)}
                    <code className='text-mono-yellow font-mono'>NEXT</code> /{' '}
                    <code className='text-mono-yellow font-mono'>PREV</code>
                    {translate('roadmap.hero.bodyTail').to(locale)}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}
    </LocaleC>
  );
};
