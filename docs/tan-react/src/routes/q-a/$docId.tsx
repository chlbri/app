import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';

import {
  contentId,
  findContent,
  kindMeta,
  neighbours,
  readingTime,
  type QaEntry,
} from '#/content/qa';
import { cn } from '#/ui/cn';
import { Badge } from '#/ui/components/badge';
import { Markdown } from '#/ui/components/Markdown';
import { Tags } from '#/ui/components/Tags';
import type { FC } from '#/ui/components/types';
import { useLocale } from '#locale';

type NavCardProps = { direction: 'previous' | 'next'; entry: QaEntry };

const NavCard: FC<NavCardProps> = ({ direction, entry }) => {
  const isNext = direction === 'next';

  return (
    <Link
      to='/q-a/$docId'
      params={{ docId: contentId(entry) }}
      className={cn(
        'border-mono-line bg-mono-panel/60 hover:border-mono-orange-light/40 hover:bg-mono-panel group flex flex-col gap-1 rounded-xl border p-4 transition-colors',
        isNext ? 'sm:text-right' : '',
      )}
    >
      <span className='text-mono-comment text-2xs font-mono tracking-wider uppercase'>
        {isNext ? 'Next' : 'Previous'}
      </span>
      <span className='text-mono-fg group-hover:text-mono-orange-light inline-flex items-center gap-2 font-sans text-sm font-semibold transition-colors'>
        {!isNext ? <ArrowLeft className='h-4 w-4 shrink-0' /> : null}
        {entry.title}
        {isNext ? <ArrowRight className='ml-auto h-4 w-4 shrink-0' /> : null}
      </span>
    </Link>
  );
};

export const Route = createFileRoute('/q-a/$docId')({
  loader: ({ params }) => {
    const entry = findContent(params.docId);
    if (!entry) throw notFound();
    return entry;
  },

  head: ({ loaderData }) =>
    loaderData
      ? {
          meta: [
            { title: `${loaderData.title} — @bemedev/app*` },
            { name: 'description', content: loaderData.summary },
          ],
        }
      : {},

  notFoundComponent: () => (
    <div className='px-4 py-16 text-center sm:py-24'>
      <p className='text-mono-orange-light font-mono text-xs'>{'// 404'}</p>
      <h1 className='text-mono-fg mt-3 font-sans text-3xl font-bold tracking-tight'>
        This document does not exist
      </h1>
      <p className='text-mono-dim mx-auto mt-3 max-w-md text-sm leading-relaxed'>
        It may have been renamed, or it is not part of the markdown set yet.
      </p>
      <Link
        to='/q-a'
        className='border-mono-line bg-mono-panel text-mono-fg hover:bg-mono-raise mt-6 inline-flex items-center gap-2 rounded-xl border px-4 py-2 font-mono text-sm transition-colors'
      >
        <ArrowLeft className='h-4 w-4' /> Back to Q&amp;A
      </Link>
    </div>
  ),

  component: () => {
    const canonical = Route.useLoaderData();
    const { locale } = useLocale();
    const entry = findContent(contentId(canonical), locale) ?? canonical;
    const meta = kindMeta(entry.kind);
    const id = contentId(entry);
    const { previous, next } = neighbours(id, locale);

    return (
      <div className='px-4 py-8 sm:px-8'>
        <div className='mx-auto max-w-4xl space-y-10'>
          <Link
            to='/q-a'
            className='text-mono-dim hover:text-mono-orange-light inline-flex items-center gap-2 font-mono text-sm transition-colors'
          >
            <ArrowLeft className='h-4 w-4' /> Q&amp;A
          </Link>

          <header className='space-y-4'>
            <div className='flex flex-wrap items-center gap-2'>
              <Badge variant={meta.variant}>{meta.label}</Badge>
              <Tags tags={entry.tags} />
            </div>

            <h1 className='text-mono-fg font-sans text-3xl leading-tight font-extrabold tracking-tight sm:text-4xl'>
              {entry.title}
            </h1>

            <p className='text-mono-dim max-w-2xl font-sans text-base leading-relaxed'>
              {entry.summary}
            </p>

            <div className='text-mono-comment flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs'>
              <span>{entry.author}</span>
              {entry.date ? (
                <>
                  <span aria-hidden='true'>·</span>
                  <span>{entry.date}</span>
                </>
              ) : null}
              <span aria-hidden='true'>·</span>
              <span className='inline-flex items-center gap-1.5'>
                <Clock className='h-3 w-3' />
                {readingTime(entry.content)} min read
              </span>
            </div>
          </header>

          <article className='border-mono-line bg-mono-panel/40 rounded-2xl border p-6 shadow-xl shadow-black/20 sm:p-10'>
            <Markdown html={entry.html} />
          </article>

          {previous || next ? (
            <nav
              aria-label='Q&A pagination'
              className='grid grid-cols-1 gap-3 sm:grid-cols-2'
            >
              {previous ? (
                <NavCard direction='previous' entry={previous} />
              ) : (
                <div />
              )}
              {next ? <NavCard direction='next' entry={next} /> : null}
            </nav>
          ) : null}
        </div>
      </div>
    );
  },
});
