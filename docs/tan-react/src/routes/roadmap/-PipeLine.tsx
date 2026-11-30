import { roadmapMachine } from '#/machines/roadmap';
import { Badge } from '#/ui/components/badge';
import { Card, CardContent, CardHeader, CardTitle } from '#/ui/components/card';
import { CodeBlock } from '#/ui/components/CodeBlock';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { cn } from 'cn';
import { ChevronLeft, ChevronRight, Pause, PlayCircle, Timer } from 'lucide-react';
import { type CSSProperties, type FC } from 'react';
import {
  NODE_RADIUS,
  ROADMAP_STAGES,
  STAGE_ANGLE,
  STAGE_ARC,
  STAGES,
  type StageName,
} from './-data';

/** Screen angle of stage `index`, clockwise from 3 o'clock. */
const stageAngle = (index: number) => -90 + STAGE_ANGLE * index;

/**
 * Duration of the auto-advance delay declared on the machine, in milliseconds.
 * The tick arc uses it exactly so the arc completes when the transition fires.
 */
const AUTO_DELAY_MS = (() => {
  const delay = roadmapMachine.delays?.AUTO?.valueOf();
  return typeof delay === 'number' ? delay : 6000;
})();

/** Position of stage `index` on the ring, starting at 12 o'clock. */
const nodePosition = (index: number) => {
  const angle = stageAngle(index) * (Math.PI / 180);

  return {
    left: `${50 + NODE_RADIUS * Math.cos(angle)}%`,
    top: `${50 + NODE_RADIUS * Math.sin(angle)}%`,
  };
};

const InspectorCell: FC<{ label: string; value: string; accent: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className='border-mono-line bg-mono-panel/60 rounded-xl border p-4 font-mono'>
    <div className='text-mono-comment text-xs'>{label}</div>
    <div className={cn('mt-1 text-lg font-bold', accent)}>{value}</div>
  </div>
);

export const Pipeline: FC = () => {
  const service = useRouteContext({
    from: '/roadmap/',
    select: s => s.roadmapService,
  });
  const hooks = useService(service);

  return (
    <section className='space-y-8'>
      {/* Stage ring and active stage detail, side by side from xl */}
      <div className='flex flex-col gap-8 xl:flex-row xl:items-stretch'>
        {/* Stage ring */}
        <div className='border-mono-line bg-mono-panel/70 flex items-center justify-center rounded-2xl border p-6 sm:p-8 xl:w-[42%] xl:flex-none'>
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
            <hooks.Wrapper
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
                        className='stage-progress-ring'
                        strokeLinecap='round'
                        data-duration={AUTO_DELAY_MS}
                        style={
                          {
                            '--stage-arc': STAGE_ARC,
                            '--stage-duration': `${AUTO_DELAY_MS}ms`,
                            animationPlayState: paused ? 'paused' : 'running',
                          } as CSSProperties
                        }
                      />
                    </svg>
                  </>
                )
              }
            </hooks.Wrapper>

            {/* Center readout */}
            <hooks.Wrapper
              selector={({ value: stage, context: { ticks }, status }) => ({
                stage,
                ticks,
                status,
              })}
            >
              {({ stage, ticks, status }) => {
                const isReady = status !== 'idle' && status !== 'stopped';
                const index = ROADMAP_STAGES.indexOf(stage as StageName);
                const delay = AUTO_DELAY_MS / 1000;

                return (
                  <div className='absolute inset-0 flex flex-col items-center justify-center px-16 text-center'>
                    {isReady ? (
                      <>
                        <span className='text-mono-comment font-mono text-[10px] font-bold tracking-widest uppercase'>
                          stage 0{index + 1} / 0{ROADMAP_STAGES.length}
                        </span>
                        <span className='text-mono-orange-light mt-1 font-mono text-2xl font-bold break-all'>
                          {String(stage)}
                        </span>
                        <span className='text-mono-comment mt-3 flex items-center gap-1.5 font-mono text-[10px]'>
                          <Timer className='text-mono-orange-light h-3 w-3' />
                          after AUTO — advancing in {delay}s
                        </span>
                        <span className='text-mono-dim mt-1 font-mono text-[10px]'>
                          ticks: <span className='text-mono-purple'>{ticks}</span>
                        </span>
                      </>
                    ) : (
                      <span className='text-mono-comment font-mono text-xs'>
                        waiting for the service…
                      </span>
                    )}
                  </div>
                );
              }}
            </hooks.Wrapper>

            {/* Stage nodes, placed around the ring */}
            {ROADMAP_STAGES.map((name, i) => (
              <hooks.Wrapper
                key={name}

                selector={({ value: stage, status }) => {
                  const current = ROADMAP_STAGES.indexOf(stage as StageName);
                  const isReady = status !== 'idle' && status !== 'stopped';
                  const done = i < current;
                  const active = i === current;
                  const len = ROADMAP_STAGES.length;

                  const goTo = (target: StageName) => {
                    if (!isReady) return;

                    const to = ROADMAP_STAGES.indexOf(target);
                    const steps = (to - current + len) % len;
                    for (let step = 0; step < steps; step++) service.send('NEXT');
                  };

                  return { done, active, goTo };
                }}

                equals={(a, b) => a.done === b.done && a.active === b.active}
              >
                {({ done, active, goTo }) => (
                  <button
                    type='button'
                    onClick={() => goTo(name)}
                    style={nodePosition(i)}
                    className={cn(
                      'group absolute z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-full border shadow-lg shadow-black/50 transition-all sm:h-16 sm:w-16',
                      active
                        ? 'glow-pulse border-mono-orange-light/60 bg-mono-orange-light/10'
                        : done
                          ? 'border-mono-green/40 bg-mono-bg/80 hover:border-mono-orange-light/30'
                          : 'border-mono-line bg-mono-bg/70 opacity-60 hover:border-mono-orange-light/30 hover:opacity-100',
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
                        'font-mono text-[9px] font-bold',
                        active
                          ? 'text-mono-fg'
                          : done
                            ? 'text-mono-dim'
                            : 'text-mono-comment/70',
                      )}
                    >
                      {name}
                    </span>
                  </button>
                )}
              </hooks.Wrapper>
            ))}
          </div>
        </div>

        {/* Active stage detail — height is driven by the stage ring (xl only) */}
        <div className='min-w-0 xl:relative xl:flex-1'>
          <hooks.Wrapper
            selector={({ value: stage, status }) => ({
              stage,
              isReady: status !== 'idle' && status !== 'stopped',
              activeIndex: ROADMAP_STAGES.indexOf(stage as StageName),
              content: STAGES[stage as StageName],
            })}
          >
            {({ stage, isReady, activeIndex, content }) => (
              <div key={String(stage)} className='rise-in xl:absolute xl:inset-0'>
                <Card className='xl:flex xl:h-full xl:flex-col'>
                  <CardHeader className='shrink-0'>
                    <CardTitle className='flex-wrap justify-between gap-3'>
                      <span className='flex flex-wrap items-center gap-3'>
                        <span className='text-mono-orange-light font-mono text-xs font-bold tracking-widest uppercase'>
                          stage 0{activeIndex + 1}
                        </span>
                        <span className='text-mono-fg font-sans text-xl font-bold'>
                          {content.title}
                        </span>
                      </span>

                      <span className='flex flex-wrap items-center gap-2'>
                        <button
                          type='button'
                          disabled={!isReady}
                          onClick={() => service.send('PREV')}
                          className='border-mono-line bg-mono-raise text-mono-dim hover:bg-mono-line hover:text-mono-fg inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg border px-3 font-mono text-xs font-bold transition disabled:pointer-events-none disabled:opacity-40'
                        >
                          <ChevronLeft className='size-4' />
                          PREV
                        </button>

                        <hooks.Wrapper selector={s => s.status === 'paused'}>
                          {show => {
                            return (
                              <button
                                type='button'
                                disabled={!isReady}
                                onClick={show ? service.resume : service.pause}
                                className={cn(
                                  'text-mono-bg inline-flex h-9 w-24 cursor-pointer items-center justify-center gap-1 rounded-lg bg-linear-to-r font-mono text-xs font-bold transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-40',
                                  show
                                    ? 'from-green-700 to-green-300'
                                    : 'from-orange-200 via-blue-200 to-blue-400',
                                )}
                              >
                                {show ? 'RESUME' : 'PAUSE'}
                                {show ? (
                                  <PlayCircle className='size-4' />
                                ) : (
                                  <Pause className='size-4' />
                                )}
                              </button>
                            );
                          }}
                        </hooks.Wrapper>
                        <button
                          type='button'
                          disabled={!isReady}
                          onClick={() => service.send('NEXT')}
                          className='from-mono-orange to-mono-orange-light text-mono-bg inline-flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-linear-to-r px-3 font-mono text-xs font-bold transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-40'
                        >
                          NEXT
                          <ChevronRight className='size-4' />
                        </button>
                      </span>
                    </CardTitle>

                    <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                      {content.lead}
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
                        handled by:
                      </span>
                      {content.packages.map(pkg => (
                        <Badge key={pkg} variant='secondary' className='font-mono'>
                          {pkg}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </hooks.Wrapper>
        </div>
      </div>

      {/* Machine inspector */}
      <hooks.Wrapper
        selector={({ value: stage, context: { ticks }, status }) => ({
          stage,
          ticks,
          status,
        })}
      >
        {({ stage, ticks, status }) => (
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <InspectorCell
              label='service.value'
              value={String(stage)}
              accent='text-mono-orange-light'
            />
            <InspectorCell
              label='service.context.ticks'
              value={String(ticks)}
              accent='text-mono-purple'
            />
            <InspectorCell
              label='service.status'
              value={String(status)}
              accent='text-mono-cyan'
            />
          </div>
        )}
      </hooks.Wrapper>

      <p className='text-mono-comment font-mono text-xs leading-relaxed'>
        <span className='text-mono-red'>note</span> — clicking a stage sends repeated{' '}
        <span className='text-mono-yellow'>NEXT</span> events through the machine;
        the buttons send single ones. There is no hidden carousel state: every move
        you see is a transition, counted by the{' '}
        <span className='text-mono-yellow'>tick</span> assign action.
      </p>
    </section>
  );
};
