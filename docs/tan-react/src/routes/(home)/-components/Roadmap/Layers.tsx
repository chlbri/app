import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { ArrowRight } from 'lucide-react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { LAYERS_CONTENT } from '../../-data';
import { LayerGlyph } from '../illustrations';
import { Kicker } from '../Kicker';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

export const LayersSection: FC = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const labels = translate('family.layers').to(locale);
        const roles = translate('roadmap.layers.roles').to(locale);

        return (
          <section className='space-y-10'>
            <div className='reveal space-y-3'>
              <Kicker>{translate('roadmap.layers.kicker').to(locale)}</Kicker>
              <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
                {translate('roadmap.layers.title').to(locale)}
              </h2>
            </div>

            <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
              {LAYERS_CONTENT.map(layer => (
                <div
                  key={layer.id}
                  className={cn(
                    'reveal bg-mono-panel/70 rounded-2xl border p-6',
                    layer.border,
                  )}
                >
                  <div className='flex items-center gap-3'>
                    <span
                      className={cn(
                        'border-mono-line bg-mono-bg/60 flex size-10 shrink-0 items-center justify-center rounded-xl border',
                        layer.accent,
                      )}
                    >
                      <LayerGlyph layer={layer.id} />
                    </span>
                    <h3
                      className={cn(
                        'font-sans text-lg font-bold tracking-tight',
                        layer.accent,
                      )}
                    >
                      {labels[layer.id]}
                    </h3>
                  </div>

                  <div className='mt-5 space-y-3'>
                    {layer.packages.map((name, index) => (
                      <div
                        key={name}
                        className='border-mono-line bg-mono-bg/60 rounded-xl border p-3'
                      >
                        <div className='text-mono-fg font-mono text-sm font-bold'>
                          {name}
                        </div>
                        <div className='text-mono-dim mt-1 font-sans text-xs leading-relaxed'>
                          {roles[layer.id][index]}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className='text-mono-comment reveal-fade flex flex-wrap items-center justify-center gap-3 font-mono text-xs'>
              <span className='text-mono-green'>{labels.foundation}</span>
              <ArrowRight className='h-3.5 w-3.5' />
              <span className='text-mono-orange-light'>{labels.core}</span>
              <ArrowRight className='h-3.5 w-3.5' />
              <span className='text-mono-cyan'>{labels.tooling}</span>
              <span className='hidden sm:inline'>
                {translate('roadmap.layers.singleDependency').to(locale)}
              </span>
            </div>

            <p className='text-mono-comment reveal-fade font-sans text-sm leading-relaxed'>
              {translate('roadmap.layers.footerLead').to(locale)}
              <Link to='/quiz' className={LINK_CLASS}>
                {translate('roadmap.layers.quiz').to(locale)}
              </Link>
              {translate('roadmap.layers.footerTail').to(locale)}
            </p>
          </section>
        );
      }}
    </LocaleC>
  );
};
