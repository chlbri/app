import { deepEqual } from '@bemedev/app';
import { cn } from 'cn';
import { ChevronLeft, ChevronRight, Pause, PlayCircle, Timer } from 'lucide-react';
import { type CSSProperties } from 'react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Badge } from '#/ui/components/badge';
import { Card, CardContent, CardHeader, CardTitle } from '#/ui/components/card';
import { CodeBlock } from '#/ui/components/CodeBlock';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { ROADMAP_STAGES, STAGE_ARC, STAGES, type StageName } from '../../../-data';
import { ROADMAP_AUTO_DELAY_MS, stageAngle, stagePosition } from '../../../-helpers';
import { InspectorCell } from './InspectorCell';
import { useHooks } from './Pipeline.hooks';

export const Pipeline: FC = () => {
  const { pause, resume, prev, next, goTo, Wrapper, switcher } = useHooks();
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const stages = translate('roadmap.stages').to(locale);

        return (
          <section className='space-y-10'>
            {/* Stage ring and active stage detail, side by side from xl */}
            <div className='flex flex-col gap-8 xl:flex-row xl:items-stretch'>
              {/* Stage ring */}
              <div className='border-mono-line bg-mono-panel/70 reveal flex items-center justify-center rounded-2xl border p-6 sm:p-8 xl:w-[42%] xl:flex-none'>
                <div className='relative mx-auto aspect-square w-full max-w-md sm:max-w-lg'>
                  {/* Solid ring the stages sit on */}
                  <svg
                    className='absolute inset-0 h-full w-full'
                    viewBox='0 0 100 100'
                    aria-hidden='true'
                  >
                    <circle
                      cx='50'
                      cy='50'
                      r='38'
                      fill='none'
                      stroke='var(--color-mono-line)'
                      strokeWidth='1'
                    />
                  </svg>

                  {/*
                   * Progress arcs, drawn in two layers so earlier stages stay filled:
                   * a static arc covering every completed stage, plus a tick arc that
                   * grows through the current stage. Both reset when the machine wraps
                   * back to the first stage ('contract').
                   */}
                  <Wrapper
                    selector={({ status, value: stage }) => {
                      const index = ROADMAP_STAGES.indexOf(stage as StageName);
                      const currentIndex = index < 0 ? 0 : index;
                      const isReady = status !== 'idle' && status !== 'stopped';
                      const paused = status === 'paused';
                      const startAngle = stageAngle(currentIndex);
                      return { isReady, paused, stage, currentIndex, startAngle };
                    }}
                  >
                    {({ isReady, paused, stage, currentIndex, startAngle }) =>
                      isReady && (
                        <>
                          {/* Completed stages: cumulative, never emptied per step. */}
                          {currentIndex > 0 && (
                            <svg
                              className='absolute inset-0 z-1 h-full w-full'
                              viewBox='0 0 100 100'
                              style={{ transform: 'rotate(-90deg)' }}
                              aria-hidden='true'
                            >
                              <circle
                                cx='50'
                                cy='50'
                                r='38'
                                fill='none'
                                stroke='var(--color-mono-orange-light)'
                                strokeWidth='1.5'
                                pathLength={100}
                                strokeDasharray={`${currentIndex * STAGE_ARC} 100`}
                                strokeLinecap='round'
                              />
                            </svg>
                          )}

                          {/*
                           * Tick arc: only the segment from the current stage to the
                           * next one. Remounted per stage (key={stage}) so it restarts
                           * on every tick, on top of the filled completed arc.
                           */}
                          <svg
                            key={String(stage)}
                            className='absolute inset-0 z-1 h-full w-full'
                            viewBox='0 0 100 100'
                            style={{ transform: `rotate(${startAngle}deg)` }}
                            aria-hidden='true'
                          >
                            <circle
                              cx='50'
                              cy='50'
                              r='38'
                              fill='none'
                              stroke='var(--color-mono-orange-light)'
                              strokeWidth='1.5'
                              pathLength={100}
                              strokeDasharray={`${STAGE_ARC} 100`}
                              className='animate-ring'
                              strokeLinecap='round'
                              data-duration={ROADMAP_AUTO_DELAY_MS}
                              style={
                                {
                                  '--stage-arc': STAGE_ARC,
                                  '--stage-duration': `${ROADMAP_AUTO_DELAY_MS}ms`,
                                  animationPlayState: paused ? 'paused' : 'running',
                                } as CSSProperties
                              }
                            />
                          </svg>
                        </>
                      )
                    }
                  </Wrapper>

                  {/* Center readout */}
                  <Wrapper
                    selector={({ value: stage, context: { ticks }, status }) => ({
                      stage,
                      ticks,
                      status,
                    })}
                  >
                    {({ stage, ticks, status }) => {
                      const isReady = status !== 'idle' && status !== 'stopped';
                      const index = ROADMAP_STAGES.indexOf(stage as StageName);
                      const delay = ROADMAP_AUTO_DELAY_MS / 1000;

                      return (
                        <div className='absolute inset-0 flex flex-col items-center justify-center px-16 text-center'>
                          {isReady ? (
                            <>
                              <span className='text-mono-comment text-2xs font-mono font-bold tracking-widest uppercase'>
                                {translate('roadmap.pipeline.stageCounter', {
                                  index: index + 1,
                                  total: ROADMAP_STAGES.length,
                                }).to(locale)}
                              </span>
                              <span className='text-mono-orange-light mt-1 font-mono text-2xl font-bold break-all'>
                                {String(stage)}
                              </span>
                              <span className='text-mono-comment text-2xs mt-3 flex items-center gap-1.5 font-mono'>
                                <Timer className='text-mono-orange-light h-3 w-3' />
                                {translate('roadmap.pipeline.afterAuto', {
                                  seconds: delay,
                                }).to(locale)}
                              </span>
                              <span className='text-mono-dim text-2xs mt-1 font-mono'>
                                {translate('roadmap.pipeline.ticks', {
                                  count: ticks,
                                }).to(locale)}
                              </span>
                            </>
                          ) : (
                            <span className='text-mono-comment font-mono text-xs'>
                              {translate('roadmap.pipeline.waiting').to(locale)}
                            </span>
                          )}
                        </div>
                      );
                    }}
                  </Wrapper>

                  {/* Stage nodes, placed around the ring */}
                  {ROADMAP_STAGES.map((name, i) => (
                    <Wrapper
                      key={name}

                      selector={({ value }) => {
                        const current = ROADMAP_STAGES.indexOf(value as StageName);
                        const done = i < current;
                        const active = value === name;
                        return { done, active };
                      }}

                      // equals={(a, b) => a.done === b.done && a.active === b.active}
                      stateEquals={(a, b) => deepEqual(a.value, b.value)}
                    >
                      {({ done, active }) => {
                        return (
                          <button
                            type='button'
                            onClick={() => goTo(name)}
                            style={stagePosition(i)}
                            className={cn(
                              'group absolute z-10 flex min-h-14 min-w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border shadow-lg shadow-black/50 transition sm:min-h-16 sm:min-w-16',
                              active
                                ? 'glow-pulse border-mono-orange-light/60 bg-mono-orange-light/10'
                                : done
                                  ? 'border-mono-green/40 bg-mono-bg/80 hover:border-mono-orange-light/30'
                                  : 'border-mono-line bg-mono-bg/70 hover:border-mono-orange-light/30',
                            )}
                          >
                            <span
                              className={cn(
                                'font-mono text-xs font-bold',
                                active
                                  ? 'text-mono-orange-light'
                                  : done
                                    ? 'text-mono-green'
                                    : 'text-mono-comment',
                              )}
                            >
                              0{i + 1}
                            </span>

                            <span
                              className={cn(
                                'font-mono text-3xs font-bold',
                                active
                                  ? 'text-mono-fg'
                                  : done
                                    ? 'text-mono-dim'
                                    : 'text-mono-comment',
                              )}
                            >
                              {name}
                            </span>
                          </button>
                        );
                      }}
                    </Wrapper>
                  ))}
                </div>
              </div>

              {/* Active stage detail — height is driven by the stage ring (xl only) */}
              <div
                className='reveal relative min-w-0 xl:flex-1'
                onPointerEnter={pause}
                onPointerLeave={resume}
              >
                <span
                  aria-hidden='true'
                  className='border-mono-orange-light/40 bg-mono-panel/90 text-mono-fg motion-safe:animate-hint-fade pointer-events-none absolute -top-4 left-1/2 z-50 w-max max-w-[90%] -translate-x-1/2 rounded-full border px-4 py-2 text-center font-mono text-xs shadow-lg'
                >
                  {translate('roadmap.pipeline.hoverHint').to(locale)}
                </span>
                <Wrapper
                  selector={({ value: stage, status }) => ({
                    stage,
                    isReady: status !== 'idle' && status !== 'stopped',
                    activeIndex: ROADMAP_STAGES.indexOf(stage as StageName),
                    content: STAGES[stage as StageName],
                  })}

                  stateEquals={(a, b) => deepEqual(a.value, b.value)}
                >
                  {({ stage, isReady, activeIndex, content }) => (
                    <div
                      key={String(stage)}
                      className='rise-in xl:absolute xl:inset-0'
                    >
                      <Card className='xl:flex xl:h-full xl:flex-col'>
                        <CardHeader className='shrink-0'>
                          <CardTitle className='flex-wrap justify-between gap-3'>
                            <span className='flex flex-wrap items-center gap-3'>
                              <span className='text-mono-orange-light font-mono text-xs font-bold tracking-widest uppercase'>
                                {translate('roadmap.pipeline.stageShort', {
                                  index: activeIndex + 1,
                                }).to(locale)}
                              </span>
                              <span className='text-mono-fg font-sans text-xl font-bold'>
                                {stages[stage as StageName].title}
                              </span>
                            </span>

                            <span className='flex flex-wrap items-center gap-2'>
                              <button
                                type='button'
                                disabled={!isReady}
                                onClick={() => prev()}
                                className='border-mono-line bg-mono-raise text-mono-dim hover:bg-mono-line hover:text-mono-fg focus-visible:outline-mono-orange-light inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg border px-3 font-mono text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-40'
                              >
                                <ChevronLeft className='size-4' />
                                {translate('roadmap.pipeline.prev').to(locale)}
                              </button>

                              <Wrapper selector={s => s.status === 'paused'}>
                                {show => {
                                  return (
                                    <button
                                      type='button'
                                      disabled={!isReady}
                                      onClick={() => switcher(show)}
                                      className={cn(
                                        'text-mono-bg inline-flex min-h-9 w-24 cursor-pointer items-center justify-center gap-1 rounded-lg bg-linear-to-r font-mono text-xs font-bold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mono-orange-light disabled:pointer-events-none disabled:opacity-40',
                                        show
                                          ? 'from-green-700 to-green-300'
                                          : 'from-orange-200 via-blue-200 to-blue-400',
                                      )}
                                    >
                                      {show
                                        ? translate('roadmap.pipeline.resume').to(
                                            locale,
                                          )
                                        : translate('roadmap.pipeline.pause').to(
                                            locale,
                                          )}
                                      {show ? (
                                        <PlayCircle className='size-4' />
                                      ) : (
                                        <Pause className='size-4' />
                                      )}
                                    </button>
                                  );
                                }}
                              </Wrapper>
                              <button
                                type='button'
                                disabled={!isReady}
                                onClick={() => next()}
                                className='from-mono-orange to-mono-orange-light text-mono-bg focus-visible:outline-mono-orange-light inline-flex min-h-9 cursor-pointer items-center gap-1 rounded-lg bg-linear-to-r px-3 font-mono text-xs font-bold transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-40'
                              >
                                {translate('roadmap.pipeline.next').to(locale)}
                                <ChevronRight className='size-4' />
                              </button>
                            </span>
                          </CardTitle>

                          <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                            {stages[stage as StageName].lead}
                          </p>
                        </CardHeader>

                        <CardContent className='space-y-5 xl:flex xl:min-h-0 xl:flex-1 xl:flex-col'>
                          <CodeBlock
                            code={content.code}
                            lang={content.lang}
                            title={content.file}
                            className='xl:flex xl:min-h-0 xl:flex-1 xl:flex-col'
                            bodyClassName='xl:min-h-0 xl:flex-1'
                          />

                          <div className='flex shrink-0 flex-wrap items-center gap-2'>
                            <span className='text-mono-comment font-mono text-xs'>
                              {translate('roadmap.pipeline.handledBy').to(locale)}
                            </span>
                            {content.packages.map(pkg => (
                              <Badge
                                key={pkg}
                                variant='secondary'
                                className='font-mono'
                              >
                                {pkg}
                              </Badge>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )}
                </Wrapper>
              </div>
            </div>

            {/* Machine inspector */}
            <Wrapper
              selector={({ value: stage, context: { ticks }, status }) =>
                [
                  {
                    label: 'service.value',
                    accent: 'text-mono-orange-light',
                    value: stage,
                  },
                  {
                    label: 'service.context.ticks',
                    accent: 'text-mono-orange-light',
                    value: ticks,
                  },
                  {
                    label: 'service.status',
                    accent: 'text-mono-orange-light',
                    value: status,
                  },
                ].map(({ accent, label, value }) => ({
                  accent,
                  label,
                  value: String(value),
                }))
              }
            >
              {CELLS => (
                <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
                  {CELLS.map(cell => (
                    <InspectorCell
                      key={JSON.stringify(cell)}
                      {...cell}
                      className='reveal'
                    />
                  ))}
                </div>
              )}
            </Wrapper>

            <p className='text-mono-comment reveal-fade font-mono text-xs leading-relaxed'>
              <span className='text-mono-red'>
                {translate('roadmap.pipeline.noteLabel').to(locale)}
              </span>
              {translate('roadmap.pipeline.noteLead').to(locale)}
              <span className='text-mono-yellow'>
                {translate('roadmap.pipeline.next').to(locale)}
              </span>
              {translate('roadmap.pipeline.noteMiddle').to(locale)}
              <span className='text-mono-yellow'>
                {translate('roadmap.pipeline.tick').to(locale)}
              </span>
              {translate('roadmap.pipeline.noteTail').to(locale)}
            </p>
          </section>
        );
      }}
    </LocaleC>
  );
};
