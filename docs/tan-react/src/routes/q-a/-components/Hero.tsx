import { Link } from '@tanstack/react-router';
import { BookOpen, FileText, HelpCircle } from 'lucide-react';

import { CONTENT } from '#/content/qa';
import { Badge } from '#/ui/components/badge';
import { useLocale } from '#locale';

import { translate } from '../-i18n/qa.i18n';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

/**
 * Hero of the Q&A section. The document count comes from the content
 * collection, so adding a markdown file is enough to update the page.
 */
export function QaHero() {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <section className='border-mono-line from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-b p-8 shadow-2xl sm:p-12'>
          <div className='bg-mono-orange-light/10 absolute top-0 right-0 -mt-24 -mr-24 h-72 w-72 rounded-full blur-3xl' />
          <div className='bg-mono-cyan/10 absolute bottom-0 left-1/4 -mb-24 h-72 w-72 rounded-full blur-3xl' />

          <div className='rise-in relative z-10 space-y-6'>
            <p className='text-mono-orange-light font-mono text-xs tracking-wider'>
              {translate('hero.kicker').to(locale)}
            </p>

            <div className='flex flex-wrap items-center gap-2'>
              <Badge variant='blue'>
                <FileText className='h-3.5 w-3.5' />{' '}
                {translate('hero.markdownBacked').to(locale)}
              </Badge>
              <Badge variant='purple'>
                <BookOpen className='h-3.5 w-3.5' />{' '}
                {translate('hero.documents', { count: CONTENT.length }).to(locale)}
              </Badge>
              <Badge variant='active'>
                <HelpCircle className='h-3.5 w-3.5' />{' '}
                {translate('hero.answers').to(locale)}
              </Badge>
            </div>

            <h1 className='max-w-4xl font-sans text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl'>
              <span className='text-mono-fg'>
                {translate('hero.titleLead').to(locale)}
              </span>
              <span className='text-mono-green'>&amp;</span>
              <span className='text-mono-fg'>
                {translate('hero.titleTail').to(locale)}
              </span>
            </h1>

            <p className='text-mono-dim max-w-2xl font-sans text-base leading-relaxed'>
              {translate('hero.introLead').to(locale)}
              <span className='text-mono-fg'>@bemedev/app*</span>
              {translate('hero.introBody').to(locale)}
              <code className='text-mono-yellow font-mono'>.md</code>
              {translate('hero.introTail').to(locale)}
            </p>

            <p className='text-mono-comment max-w-2xl font-sans text-sm leading-relaxed'>
              {translate('hero.moreLead').to(locale)}
              <Link to='/' className={LINK_CLASS}>
                {translate('hero.overview').to(locale)}
              </Link>
              {translate('hero.moreMiddle').to(locale)}
              <Link to='/docs' className={LINK_CLASS}>
                {translate('hero.handbook').to(locale)}
              </Link>
              {translate('hero.moreTail').to(locale)}
            </p>

            <div className='text-mono-comment flex flex-wrap gap-x-6 gap-y-2 font-mono text-xs'>
              <span className='text-mono-fg'>
                {translate('hero.documents', { count: CONTENT.length }).to(locale)}
              </span>
              <span className='text-mono-green'>
                {translate('hero.pipeline').to(locale)}
              </span>
            </div>
          </div>
        </section>
      )}
    </LocaleC>
  );
}
