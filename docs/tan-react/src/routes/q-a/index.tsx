import { createFileRoute } from '@tanstack/react-router';

import { DocGrid, QaHero } from './-components';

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
      </div>
    </div>
  ),
});
