import { Zap } from 'lucide-react';

import { Badge } from '#/ui/components/badge';
import type { FC } from '#types';

import { Kicker } from '../Kicker';
import { Playground } from './Playground';

export const PlaygroundSection: FC = () => {
  return (
    <section className='space-y-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div className='space-y-2'>
          <Kicker>// 04 — live playground</Kicker>
          <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
            Watch how a machine think
          </h2>
        </div>
        <Badge variant='active'>
          <Zap className='h-3.5 w-3.5' /> a real interpreter, no mock state
        </Badge>
      </div>

      <Playground />
    </section>
  );
};
