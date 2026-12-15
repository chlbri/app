import { Link } from '@tanstack/react-router';
import { cn } from 'cn';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { CodeBlock } from '#/ui/components/CodeBlock';
import { InstallTabs } from '#/ui/components/InstallTabs';
import { useLocale } from '#locale';

import { QUICK_START } from '../-data';
import { EventsFlowVisual, StepGlyph } from './illustrations';
import { Kicker } from './Kicker';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

const STEP_ACCENTS = [
  'text-mono-orange-light',
  'text-mono-green',
  'text-mono-cyan',
  'text-mono-purple',
] as const;

export const QuickStartSection = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const steps = translate('quickStart.steps').to(locale);

        return (
          <section className='space-y-10'>
            <div className='reveal-fade space-y-3'>
              <Kicker>{translate('quickStart.kicker').to(locale)}</Kicker>
              <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
                {translate('quickStart.title').to(locale)}
              </h2>
            </div>

            <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
              <div className='reveal space-y-3'>
                <p className='text-mono-dim text-sm italic'>
                  {translate('quickStart.installReact').to(locale)}
                </p>
                <InstallTabs createProject />
              </div>
              <div className='reveal space-y-3'>
                <p className='text-mono-dim text-sm italic'>
                  {translate('quickStart.installSolid').to(locale)}
                </p>
                <InstallTabs
                  createProject
                  packages={['@bemedev/app', '@bemedev/solidjs']}
                />
              </div>
            </div>

            <ol
              role='list'
              className='grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 xl:grid-cols-4'
            >
              {steps.map((step, i) => (
                <li
                  key={i}
                  className='reveal border-mono-line bg-mono-panel/60 hover:border-mono-orange-light/30 flex flex-col gap-4 rounded-2xl border p-5 transition-colors'
                >
                  <div className='flex items-start justify-between gap-3'>
                    <span
                      className={cn(
                        'border-mono-line/70 bg-mono-bg/50 flex size-12 items-center justify-center rounded-xl border',
                        STEP_ACCENTS[i % STEP_ACCENTS.length],
                      )}
                    >
                      <StepGlyph step={i} />
                    </span>
                    <span className='text-mono-comment font-mono text-xs font-bold tracking-widest'>
                      0{i + 1}
                    </span>
                  </div>
                  <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                    {step}
                  </p>
                </li>
              ))}
            </ol>

            <div className='grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]'>
              <div className='reveal'>
                <CodeBlock code={QUICK_START} title='quickstart.ts' />
              </div>

              <div className='reveal space-y-4'>
                <div className='border-mono-line bg-mono-panel/60 rounded-2xl border p-4'>
                  <EventsFlowVisual
                    ariaLabel={translate('quickStart.visualAria').to(locale)}
                  />

                  <div className='border-mono-line/70 bg-mono-bg/60 text-mono-comment mt-3 rounded-xl border p-3 font-mono text-xs leading-relaxed'>
                    <span className='text-mono-red'>await</span>{' '}
                    <span className='text-mono-cyan'>service</span>.
                    <span className='text-mono-yellow'>send</span>(
                    <span className='text-mono-yellow'>'START'</span>)
                    {translate('quickStart.eventsOnly').to(locale)}
                  </div>
                </div>
              </div>
            </div>

            <p className='text-mono-comment reveal-fade font-sans text-sm leading-relaxed'>
              {translate('quickStart.footerLead').to(locale)}
              <Link to='/docs' className={LINK_CLASS}>
                {translate('quickStart.handbook').to(locale)}
              </Link>
              {translate('quickStart.footerTail').to(locale)}
            </p>
          </section>
        );
      }}
    </LocaleC>
  );
};
