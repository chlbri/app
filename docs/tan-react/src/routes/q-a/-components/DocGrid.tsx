import { contentIn } from '#/content/qa';
import { useLocale } from '#locale';

import { translate } from '../-i18n/qa.i18n';
import { DocCard } from './DocCard';

export function DocGrid() {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const entries = contentIn(locale);

        return (
          <section className='w-full space-y-6'>
            <div className='flex w-full flex-wrap items-end justify-between gap-4'>
              <div className='space-y-2'>
                <p className='text-mono-orange-light font-mono text-xs'>
                  {translate('grid.kicker').to(locale)}
                </p>
                <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
                  {translate('grid.title').to(locale)}
                </h2>
              </div>
              <p className='text-mono-comment mr-5 max-w-xl text-xs leading-relaxed italic xl:mb-2'>
                {translate('grid.description').to(locale)}
              </p>
            </div>

            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
              {entries.map((entry, index) => (
                <DocCard key={entry.basePath} entry={entry} index={index} />
              ))}
            </div>
          </section>
        );
      }}
    </LocaleC>
  );
}
