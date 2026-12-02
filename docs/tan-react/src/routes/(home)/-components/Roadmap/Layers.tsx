import { cn } from 'cn';
import { ArrowRight } from 'lucide-react';

import type { FC } from '#types';

import { LAYERS_CONTENT } from '../../-data';

export const LayersSection: FC = () => {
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
