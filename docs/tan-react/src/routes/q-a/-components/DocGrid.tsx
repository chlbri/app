import { contentIn } from '#/content/qa';
import { useLocale } from '#locale';

import { DocCard } from './DocCard';

export function DocGrid() {
  const { locale } = useLocale();
  const entries = contentIn(locale);

  return (
    <section className='w-full space-y-6'>
      <div className='flex w-full flex-wrap items-end justify-between gap-4'>
        <div className='space-y-2'>
          <p className='text-mono-orange-light font-mono text-xs'>{'// browse'}</p>
          <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
            The documentation set
          </h2>
        </div>
        <p className='text-mono-comment mr-5 max-w-xl text-xs leading-relaxed italic xl:mb-2'>
          The FAQ first, then the concepts, the pipeline and the glossary. Each card
          opens the compiled markdown.
        </p>
      </div>

      <div className='grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3'>
        {entries.map((entry, index) => (
          <DocCard key={entry.basePath} entry={entry} index={index} />
        ))}
      </div>
    </section>
  );
}
