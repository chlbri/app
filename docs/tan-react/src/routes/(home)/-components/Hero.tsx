import { ArrowRight, Cpu, GitBranch } from 'lucide-react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Badge } from '#/ui/components/badge';
import { useLocale } from '#locale';

import { HeroVisual } from './illustrations';

export const HeroSection = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <section className='parallax-scene border-mono-line from-mono-panel to-mono-bg relative overflow-hidden rounded-3xl border bg-linear-to-b p-8 shadow-2xl sm:p-10 lg:p-12'>
          <div className='parallax-medium bg-mono-orange-light/10 absolute top-0 right-0 -mt-24 -mr-24 h-72 w-72 rounded-full blur-3xl' />
          <div className='parallax-deep bg-mono-green/10 absolute bottom-0 left-1/4 -mb-24 h-72 w-72 rounded-full blur-3xl' />

          <div className='relative z-10 grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12'>
            <div className='rise-in space-y-7'>
              <div className='flex flex-wrap items-center gap-2'>
                <Badge variant='blue'>
                  <Cpu className='h-3.5 w-3.5' /> TypeScript ≥ 6.0
                </Badge>
                <Badge variant='purple'>Node ≥ 24</Badge>
                <Badge variant='secondary'>
                  {translate('hero.esmOnly').to(locale)}
                </Badge>
                <Badge variant='active'>MIT</Badge>
              </div>

              <h1 className='max-w-xl font-sans text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl xl:text-[3.4rem]'>
                <span className='text-mono-fg'>
                  {translate('hero.titleLead').to(locale)}
                </span>
                <span className='text-mono-red'>
                  {translate('hero.titleData').to(locale)}
                </span>
                <span className='text-mono-fg'>
                  {translate('hero.titleJoin').to(locale)}
                </span>
                <span className='text-mono-orange-light'>
                  {translate('hero.titleContract').to(locale)}
                </span>
                <span className='text-mono-fg'>
                  {translate('hero.titleTail').to(locale)}
                </span>
              </h1>

              <p className='text-mono-dim max-w-xl font-sans text-base leading-relaxed'>
                {translate('hero.descriptionLead').to(locale)}
                <code className='text-mono-green font-mono'>bemedev/app*</code>
                {translate('hero.descriptionBody').to(locale)}
                <em className='text-mono-fg'>
                  {translate('hero.descriptionWhat').to(locale)}
                </em>
                {translate('hero.descriptionMiddle').to(locale)}
                <em className='text-mono-fg'>
                  {translate('hero.descriptionHow').to(locale)}
                </em>
                {translate('hero.descriptionTail').to(locale)}
              </p>

              <div className='flex flex-wrap items-center gap-3'>
                <a
                  href='#roadmap'
                  className='from-mono-orange to-mono-orange-light text-mono-bg shadow-mono-orange-light/25 inline-flex min-h-12 items-center gap-2 rounded-xl bg-linear-to-r px-6 text-base font-bold shadow-lg transition hover:brightness-110'
                >
                  <GitBranch className='h-5 w-5' />
                  {translate('hero.primaryCta').to(locale)}
                  <ArrowRight className='h-5 w-5' />
                </a>

                <a
                  href='https://github.com/chlbri/app'
                  target='_blank'
                  rel='noreferrer'
                  className='text-mono-comment hover:bg-mono-raise hover:text-mono-fg inline-flex min-h-12 items-center gap-2 rounded-xl px-4 text-base font-medium transition'
                >
                  <svg
                    viewBox='0 0 16 16'
                    aria-hidden='true'
                    className='h-5 w-5 fill-current'
                  >
                    <path d='M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.012 8.012 0 0 0 16 8c0-4.42-3.58-8-8-8z' />
                  </svg>
                  {translate('hero.repository').to(locale)}
                </a>
              </div>

              <p className='text-mono-comment border-mono-line/70 border-t pt-5 font-mono text-xs leading-relaxed'>
                <span className='text-mono-orange-light'>@bemedev/app</span> ·{' '}
                <span className='text-mono-orange-light'>@bemedev/app-contract</span>{' '}
                · <span className='text-mono-orange-light'>@bemedev/app-cli</span> ·{' '}
                <span className='text-mono-orange-light'>
                  {translate('hero.moreLibraries').to(locale)}
                </span>
              </p>
            </div>

            <div className='rise-in relative' style={{ animationDelay: '140ms' }}>
              <div className='parallax-soft border-mono-line/70 bg-mono-bg/40 rounded-2xl border p-3 shadow-xl shadow-black/30 sm:p-4'>
                <HeroVisual ariaLabel={translate('hero.visualAria').to(locale)} />
              </div>
            </div>
          </div>
        </section>
      )}
    </LocaleC>
  );
};
