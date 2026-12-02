import { Link } from '@tanstack/react-router';
import { ArrowLeft, FileQuestion } from 'lucide-react';

import type { FC } from '#types';

/**
 * Shared 404 body for guide routes whose document is missing.
 */
export const DocsNotFound: FC = () => {
  return (
    <div className='border-mono-line bg-mono-panel/40 rounded-2xl border px-6 py-14 text-center sm:px-10'>
      <FileQuestion className='text-mono-orange-light mx-auto h-8 w-8' />
      <p className='text-mono-orange-light mt-4 font-mono text-xs'>{'// 404'}</p>
      <h1 className='text-mono-fg mt-2 font-sans text-2xl font-bold tracking-tight'>
        This page is not in the guide
      </h1>
      <p className='text-mono-dim mx-auto mt-3 max-w-md font-sans text-sm leading-relaxed'>
        It may have been renamed, or it has not been written yet. The navigation on
        the left lists every document that currently exists.
      </p>
      <Link
        to='/docs'
        className='border-mono-line bg-mono-bg text-mono-fg hover:bg-mono-raise mt-6 inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm transition-colors'
      >
        <ArrowLeft className='h-4 w-4' /> Back to the documentation
      </Link>
    </div>
  );
};
