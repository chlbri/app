import type { RoadmapService } from '#/machines/roadmap';
import { cn } from '#/ui/cn';
import { useService } from '@bemedev/app-reactjs';
import { createFileRoute } from '@tanstack/react-router';
import { ArrowRight, Cpu, Repeat, Workflow } from 'lucide-react';
import { useEffect, type FC } from 'react';
import { Badge } from '../../ui/components/badge';
import { Pipeline } from './-PipeLine';
import { LAYERS_CONTENT } from './-data';

export const Route = createFileRoute('/roadmap/')({
  component: () => {
    const service = Route.useRouteContext({ select: s => s.roadmapService });

    if (!service) return null;

    return (
      <div className='px-4 py-8 sm:px-8'>
        <div className='mx-auto max-w-7xl space-y-16'>
          <RoadmapHero service={service} />
          <Pipeline />
          <LayersSection />
        </div>
      </div>
    );
  },
});

/* -------------------------------------------------------------------------- */
/*  Hero band                                                                  */
/* -------------------------------------------------------------------------- */

function RoadmapHero({ service }: { service: RoadmapService }) {
  const hooks = useService(service);

  const status = hooks.state({ selector: s => s.status });
  const ticks = hooks.state({ selector: s => s.context.ticks });

  useEffect(() => {
    if (service.status === 'idle') service.start();
  }, [service]);

  const isReady = status !== 'idle' && status !== 'stopped';

  return (
    <section className='border-mono-line from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-b p-8 shadow-2xl sm:p-12'>
      <div className='bg-mono-orange-light/10 absolute top-0 right-0 -mt-24 -mr-24 h-72 w-72 rounded-full blur-3xl' />
      <div className='bg-mono-purple/10 absolute bottom-0 left-1/4 -mb-24 h-72 w-72 rounded-full blur-3xl' />

      <div className='rise-in relative z-10 space-y-6'>
        <div className='flex flex-wrap items-center gap-2'>
          <Badge variant='blue'>
            <Workflow className='h-3.5 w-3.5' /> dynamic page
          </Badge>
          <Badge variant='purple'>
            <Repeat className='h-3.5 w-3.5' /> auto-advancing
          </Badge>
          <Badge variant={isReady ? 'active' : 'secondary'}>
            <Cpu className='h-3.5 w-3.5' />
            live machine — {ticks} transition{ticks === 1 ? '' : 's'} observed
          </Badge>
        </div>

        <h1 className='max-w-4xl font-sans text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl'>
          <span className='text-mono-fg'>From </span>
          <span className='text-mono-green'>contract</span>
          <span className='text-mono-fg'> to </span>
          <span className='text-mono-orange-light'>app</span>
          <span className='text-mono-fg'>, everything in its place</span>
        </h1>

        <p className='text-mono-dim max-w-2xl font-sans text-base leading-relaxed'>
          Six stages, one structure. This page does not animate a mockup: the stepper
          below is a <span className='text-mono-fg'>real sync machine</span> whose
          states are the stages, whose{' '}
          <code className='text-mono-yellow font-mono'>after AUTO</code> transition
          advances every 6 seconds, and whose{' '}
          <code className='text-mono-yellow font-mono'>NEXT</code> /{' '}
          <code className='text-mono-yellow font-mono'>PREV</code> events are bound
          to the buttons.
        </p>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*  The three layers                                                           */
/* -------------------------------------------------------------------------- */

const LayersSection: FC = () => {
  return (
    <section className='space-y-6'>
      <div className='space-y-2'>
        <div className='text-mono-comment font-mono text-xs font-semibold tracking-widest uppercase'>
          // the structure, read bottom-up
        </div>
        <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
          Three layers, ten published libraries
        </h2>
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {LAYERS_CONTENT.map(layer => (
          <div
            key={layer.title}
            className={cn('rounded-2xl border bg-mono-panel/70 p-6', layer.border)}
          >
            <h3
              className={cn(
                'font-sans text-lg font-bold tracking-tight',
                layer.accent,
              )}
            >
              {layer.title}
            </h3>

            <div className='mt-4 space-y-3'>
              {layer.packages.map(([name, role]) => (
                <div
                  key={name}
                  className='border-mono-line bg-mono-bg/60 rounded-xl border p-3'
                >
                  <div className='text-mono-fg font-mono text-sm font-bold'>
                    {name}
                  </div>
                  <div className='text-mono-dim mt-1 font-sans text-xs leading-relaxed'>
                    {role}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className='text-mono-comment flex items-center justify-center gap-3 font-mono text-xs'>
        <span className='text-mono-green'>foundation</span>
        <ArrowRight className='h-3.5 w-3.5' />
        <span className='text-mono-orange-light'>core</span>
        <ArrowRight className='h-3.5 w-3.5' />
        <span className='text-mono-cyan'>tooling</span>
        <span className='ml-2 hidden sm:inline'>
          — a single dependency on @bemedev/app is enough for most projects
        </span>
      </div>
    </section>
  );
};
