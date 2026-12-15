import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Clock } from 'lucide-react';

import { contentId, kindMeta, readingTime, type QaEntry } from '#/content/qa';
import { Badge } from '#/ui/components/badge';
import { Card } from '#/ui/components/card';
import { Tags } from '#/ui/components/Tags';
import { useLocale } from '#locale';

import { translate } from '../-i18n/qa.i18n';

export interface DocCardProps {
  entry: QaEntry;
  index: number;
}

/** One document in the Q&A grid. */
export function DocCard({ entry, index }: DocCardProps) {
  const { Locale: LocaleC } = useLocale();
  const meta = kindMeta(entry.kind);
  const id = contentId(entry);

  return (
    <LocaleC>
      {locale => {
        const kinds = translate('card.kinds').to(locale);

        return (
          <Card className='group flex flex-col gap-4 p-5'>
            <div className='flex items-center justify-between gap-3'>
              <Badge variant={meta.variant}>{kinds[entry.kind ?? 'guide']}</Badge>
              <span className='text-mono-comment text-2xs font-mono'>
                #{String(index + 1).padStart(2, '0')}
              </span>
            </div>

            <div className='space-y-2'>
              <h3 className='text-mono-fg font-sans text-lg leading-snug font-semibold tracking-tight'>
                <Link
                  to='/q-a/$docId'
                  params={{ docId: id }}
                  className='hover:text-mono-orange-light transition-colors'
                >
                  {entry.title}
                </Link>
              </h3>
              <p className='text-mono-dim line-clamp-3 font-sans text-sm leading-relaxed'>
                {entry.summary}
              </p>
            </div>

            <Tags tags={entry.tags} className='mt-auto' />

            <div className='border-mono-line/60 flex items-center justify-between gap-3 border-t pt-3'>
              <span className='text-mono-comment text-2xs inline-flex items-center gap-1.5 font-mono'>
                <Clock className='h-3 w-3' />
                {translate('card.readTime', {
                  count: readingTime(entry.content),
                }).to(locale)}
              </span>

              <Link
                to='/q-a/$docId'
                params={{ docId: id }}
                className='text-mono-orange-light hover:text-mono-yellow inline-flex items-center gap-1 font-mono text-xs font-semibold transition-colors'
              >
                {translate('card.open').to(locale)}
                <ArrowUpRight className='h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5' />
              </Link>
            </div>
          </Card>
        );
      }}
    </LocaleC>
  );
}
