import { cn } from 'cn';

import { Card, CardContent, CardHeader, CardTitle } from '#/ui/components/card';
import type { FC } from '#types';

import { PHILOSOPHY } from '../-data';
import { Kicker } from './Kicker';

export const PhilosophySection: FC = () => {
  return (
    <section className='space-y-6'>
      <Kicker>// 01 — the philosophy</Kicker>
      <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
        Three rules the whole family follows
      </h2>

      <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
        {PHILOSOPHY.map(item => (
          <Card key={item.title}>
            <CardHeader>
              <CardTitle className={cn('font-mono text-base', item.accent)}>
                {item.title}
              </CardTitle>
            </CardHeader>
            <CardContent className='space-y-3'>
              <p className='text-mono-orange-light font-sans text-sm font-semibold'>
                {item.lead}
              </p>
              <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                {item.body}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};
