import { Link } from '@tanstack/react-router';
import { BookOpen, FileText, HelpCircle } from 'lucide-react';

import { CONTENT } from '#/content/qa';
import { Badge } from '#/ui/components/badge';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

/**
 * Hero of the Q&A section. The document count comes from the content
 * collection, so adding a markdown file is enough to update the page.
 */
export function QaHero() {
  return (
    <section className='border-mono-line from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-b p-8 shadow-2xl sm:p-12'>
      <div className='bg-mono-orange-light/10 absolute top-0 right-0 -mt-24 -mr-24 h-72 w-72 rounded-full blur-3xl' />
      <div className='bg-mono-cyan/10 absolute bottom-0 left-1/4 -mb-24 h-72 w-72 rounded-full blur-3xl' />

      <div className='rise-in relative z-10 space-y-6'>
        <p className='text-mono-orange-light font-mono text-xs tracking-wider'>
          {'// 05 — q&a'}
        </p>

        <div className='flex flex-wrap items-center gap-2'>
          <Badge variant='blue'>
            <FileText className='h-3.5 w-3.5' /> markdown-backed
          </Badge>
          <Badge variant='purple'>
            <BookOpen className='h-3.5 w-3.5' /> {CONTENT.length} documents
          </Badge>
          <Badge variant='active'>
            <HelpCircle className='h-3.5 w-3.5' /> answers, not guesses
          </Badge>
        </div>

        <h1 className='max-w-4xl font-sans text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl'>
          <span className='text-mono-fg'>Questions </span>
          <span className='text-mono-green'>&amp;</span>
          <span className='text-mono-fg'> Answers</span>
        </h1>

        <p className='text-mono-dim max-w-2xl font-sans text-base leading-relaxed'>
          The written documentation of the{' '}
          <span className='text-mono-fg'>@bemedev/app*</span> family, rendered
          straight from the markdown source. Every document is a plain{' '}
          <code className='text-mono-yellow font-mono'>.md</code> file with
          frontmatter, compiled at build time by content-collections — the same setup
          as beme.dev, adapted to this documentation site.
        </p>

        <p className='text-mono-comment max-w-2xl font-sans text-sm leading-relaxed'>
          If you would rather start at the top, the{' '}
          <Link to='/' className={LINK_CLASS}>
            overview
          </Link>{' '}
          gives the philosophy and the pipeline in one page; the{' '}
          <Link to='/docs' className={LINK_CLASS}>
            handbook
          </Link>{' '}
          turns the same material into a guided course.
        </p>

        <div className='text-mono-comment flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs'>
          <span>
            <span className='text-mono-fg'>{CONTENT.length}</span> documents
          </span>
          <span className='text-mono-green'>// frontmatter → html → route</span>
        </div>
      </div>
    </section>
  );
}
