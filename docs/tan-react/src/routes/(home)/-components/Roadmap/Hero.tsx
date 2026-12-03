import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { Cpu, Repeat, Workflow } from 'lucide-react';

import { Badge } from '#/ui/components/badge';
import { useStartMachine } from '#/ui/helpers';
import type { FC } from '#types';

import { ROADMAP_AUTO_DELAY_MS } from '../../-helpers';

export const RoadmapHero: FC = () => {
  const service = useRouteContext({
    from: '__root__',
    select: s => s.roadmapService,
  });

  useStartMachine(service);
  const hooks = useService(service);

  return (
    <section className='border-mono-line from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-b p-8 shadow-2xl sm:p-12'>
      <div className='bg-mono-orange-light/10 absolute top-0 right-0 -mt-24 -mr-24 size-72 rounded-full blur-3xl' />
      <div className='bg-mono-purple/10 absolute bottom-0 left-1/4 -mb-24 size-72 rounded-full blur-3xl' />

      <div className='rise-in relative z-10 space-y-6'>
        <div className='flex flex-wrap items-center gap-2'>
          <Badge variant='blue'>
            <Workflow className='size-3.5' /> live pipeline
          </Badge>
          
          <Badge variant='purple'>
            <Repeat className='size-3.5' /> auto-advancing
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
                live machine — {ticks} transition{ticks === 1 ? '' : 's'} observed
              </Badge>
            )}
          </hooks.Wrapper>
        </div>

        <h2 className='max-w-4xl font-sans text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl'>
          <span className='text-mono-fg'>From </span>
          <span className='text-mono-green'>contract</span>
          <span className='text-mono-fg'> to </span>
          <span className='text-mono-orange-light'>app</span>
          <span className='text-mono-fg'>, everything in its place</span>
        </h2>

        <p className='text-mono-dim max-w-2xl font-sans text-base leading-relaxed'>
          Six stages, one structure. This section does not animate a mockup: the
          stepper below is a <span className='text-mono-fg'>real sync machine</span>{' '}
          whose states are the stages, whose{' '}
          <code className='text-mono-yellow font-mono'>after AUTO</code> transition
          advances every {ROADMAP_AUTO_DELAY_MS / 1000} seconds, and whose{' '}
          <code className='text-mono-yellow font-mono'>NEXT</code> /{' '}
          <code className='text-mono-yellow font-mono'>PREV</code> events are bound
          to the buttons.
        </p>
      </div>
    </section>
  );
};
