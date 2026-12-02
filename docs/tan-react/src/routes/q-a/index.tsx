import { createFileRoute, Link } from '@tanstack/react-router';

import { DocGrid, QaHero } from './-components';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

export const Route = createFileRoute('/q-a/')({
  head: () => ({
    meta: [
      { title: 'Q&A — @bemedev/app* documentation' },
      {
        name: 'description',
        content:
          'Questions and answers about the @bemedev/app* family, rendered from the markdown documentation set.',
      },
    ],
  }),

  component: () => (
    <div className='px-4 py-8 sm:px-8'>
      <div className='mx-auto max-w-7xl space-y-16'>
        <QaHero />
        <DocGrid />

        <section className='border-mono-line bg-mono-panel/50 rounded-2xl border p-6 sm:p-8'>
          <p className='text-mono-orange-light text-2xs font-mono tracking-widest uppercase'>
            // answers are only half the story
          </p>
          <h2 className='text-mono-fg mt-2 font-sans text-xl font-bold tracking-tight'>
            From reading to predicting
          </h2>
          <p className='text-mono-dim mt-2 max-w-3xl font-sans text-sm leading-relaxed'>
            A good answer explains a rule. A good intuition predicts what happens
            next. The{' '}
            <Link to='/machines' className={LINK_CLASS}>
              machine gallery
            </Link>{' '}
            lets you press the events and watch the rules enforce themselves; when
            you are ready, the{' '}
            <Link to='/quiz' className={LINK_CLASS}>
              quiz
            </Link>{' '}
            asks you to call the next state before the machine does.
          </p>
        </section>
      </div>
    </div>
  ),
});
