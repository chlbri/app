import { useStartMachine } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { Boxes, CheckCircle2, Play, RotateCcw, Timer, XCircle } from 'lucide-react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { CodeBlock } from '#/ui/components/CodeBlock';
import { useLocale } from '#locale';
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
  useStartMachine(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const learn = translate('playground.learn').to(locale);

        return (
          <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_1fr]'>
            {/* Live machine panel */}
            <Card className='reveal space-y-4 p-4'>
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
            <div className='reveal space-y-3'>
              <div className='text-mono-dim flex items-center gap-2 font-sans text-xs leading-snug'>
                <Play className='text-mono-orange-light h-4 w-4' />
                {translate('playground.panelNote').to(locale)}
              </div>
              <CodeBlock
                code={PLAYGROUND_CONFIG}
                title='docs.machine.ts'
                bodyClassName='max-h-96 overflow-y-auto leading-snug'
              />

              <div className='grid grid-cols-1 gap-2 sm:grid-cols-2'>
                <LearnCard
                  icon={<CheckCircle2 className='text-mono-green h-4 w-4' />}
                  title={learn.impossible.title}
                  body={learn.impossible.body}
                />
                <LearnCard
                  icon={<XCircle className='text-mono-red h-4 w-4' />}
                  title={learn.guards.title}
                  body={learn.guards.body}
                />
                <LearnCard
                  icon={<Timer className='text-mono-yellow h-4 w-4' />}
                  title={learn.delays.title}
                  body={learn.delays.body}
                />
                <LearnCard
                  icon={<RotateCcw className='text-mono-cyan h-4 w-4' />}
                  title={learn.context.title}
                  body={learn.context.body}
                />
              </div>
            </div>
          </div>
        );
      }}
    </LocaleC>
  );
};
