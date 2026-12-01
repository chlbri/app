import { useRouteContext } from '@tanstack/react-router';
import { Boxes, CheckCircle2, Play, RotateCcw, Timer, XCircle } from 'lucide-react';
import { useEffect } from 'react';

import { CodeBlock } from '#/ui/components/CodeBlock';
import type { FC } from '#types';

import { PLAYGROUND_CONFIG } from '../../-data';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../../../../ui/components/card';
import { ContextPanel } from './ContextPanel';
import { Controls } from './Controls';
import { LearnCard } from './LearnCard';
import { LoadingHint } from './LoadingHint';
import { ServiceStatus } from './ServiceStatus';
import { StateRing } from './StateRing';
import { TransitionLog } from './TransitionLog';

export const Playground: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  useEffect(() => {
    if (service.status === 'idle') service.start();
  }, [service]);

  return (
    <div className='grid grid-cols-1 gap-4 lg:grid-cols-[1.15fr_1fr]'>
      {/* Live machine panel */}
      <Card className='space-y-4 p-4'>
        <CardHeader className='pb-2'>
          <CardTitle className='justify-between text-base'>
            <span className='flex items-center gap-2'>
              <Boxes className='text-mono-orange-light h-5 w-5' /> docsMachine
            </span>

            <ServiceStatus />
          </CardTitle>
        </CardHeader>

        <CardContent className='relative space-y-4'>
          <StateRing />
          <LoadingHint />
          <Controls />

          {/* Context + log */}
          <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
            <ContextPanel />
            <TransitionLog />
          </div>
        </CardContent>
      </Card>

      {/* Declared config panel */}
      <div className='space-y-3'>
        <div className='text-mono-dim flex items-center gap-2 font-sans text-xs leading-snug'>
          <Play className='text-mono-orange-light h-4 w-4' />
          The panel on the left is driven by this exact declaration — config (data) +
          options (implementations) + interpreter (runtime):
        </div>
        <CodeBlock
          code={PLAYGROUND_CONFIG}
          title='docs.machine.ts'
          bodyClassName='max-h-96 overflow-y-auto leading-snug'
        />

        <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
          <LearnCard
            icon={<CheckCircle2 className='text-mono-green h-4 w-4' />}
            title='Impossible by construction'
            body='idle and loading can never be true at once — the state is one value, not a set of flags.'
          />
          <LearnCard
            icon={<XCircle className='text-mono-red h-4 w-4' />}
            title='Guards decide silently'
            body='can(FETCH) stays true — it is structural. After 3 attempts the guard refuses the event: nothing changes, no action runs, no crash.'
          />
          <LearnCard
            icon={<Timer className='text-mono-yellow h-4 w-4' />}
            title='Delays are transitions'
            body='after RESOLVE fires by itself; CANCEL or FAIL leaving loading discards the timer.'
          />
          <LearnCard
            icon={<RotateCcw className='text-mono-cyan h-4 w-4' />}
            title='Context is assigned'
            body='attempts, result and startedAt change only through assign actions — never mutated.'
          />
        </div>
      </div>
    </div>
  );
};
