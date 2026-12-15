import { Link } from '@tanstack/react-router';
import { ArrowLeft, FileQuestion } from 'lucide-react';

import { useLocale } from '#locale';
import type { FC } from '#types';

import { translate } from '../-i18n/docs.i18n';

/**
 * Shared 404 body for guide routes whose document is missing.
 */
export const DocsNotFound: FC = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <div className='border-mono-line bg-mono-panel/40 rounded-2xl border px-6 py-14 text-center sm:px-10'>
          <FileQuestion className='text-mono-orange-light mx-auto h-8 w-8' />
          <p className='text-mono-orange-light mt-4 font-mono text-xs'>{'// 404'}</p>
          <h1 className='text-mono-fg mt-2 font-sans text-2xl font-bold tracking-tight'>
            {translate('notFound.title').to(locale)}
          </h1>
          <p className='text-mono-dim mx-auto mt-3 max-w-md font-sans text-sm leading-relaxed'>
            {translate('notFound.description').to(locale)}
          </p>
          <Link
            to='/docs'
            className='border-mono-line bg-mono-bg text-mono-fg hover:bg-mono-raise mt-6 inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm transition-colors'
          >
            <ArrowLeft className='h-4 w-4' /> {translate('notFound.back').to(locale)}
          </Link>
        </div>
      )}
    </LocaleC>
  );
};
