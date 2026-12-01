import { ArrowRight, Link, Send } from 'lucide-react';

import { Kicker } from './Kicker';

export const RoadmapCta = () => {
  return (
    <section className='border-mono-orange-light/30 from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-r p-8 sm:p-12'>
      <div className='bg-mono-orange-light/15 absolute top-0 left-1/3 -mt-20 h-56 w-56 rounded-full blur-3xl' />

      <div className='relative z-10 flex flex-col items-start justify-between gap-6 md:flex-row md:items-center'>
        <div className='space-y-3'>
          <Kicker className='text-mono-orange-light'>// next step</Kicker>
          <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight'>
            See how the whole pipeline is structured
          </h2>
          <p className='text-mono-dim max-w-xl font-sans text-sm leading-relaxed'>
            The roadmap page walks the six stages from{' '}
            <code className='text-mono-orange-light font-mono'>contract</code> to{' '}
            <code className='text-mono-orange-light font-mono'>app</code> — and the
            walk itself is powered by a live machine, auto-advancing through delayed
            transitions.
          </p>
        </div>

        <Link
          to='/roadmap'
          className='from-mono-orange to-mono-orange-light text-mono-bg shadow-mono-orange-light/25 inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl bg-linear-to-r px-6 font-bold shadow-lg transition hover:brightness-110'
        >
          <Send className='h-5 w-5' />
          Open the roadmap
          <ArrowRight className='h-5 w-5' />
        </Link>
      </div>
    </section>
  );
};
