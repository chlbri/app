import { Link } from '@tanstack/react-router';
import { cn } from 'cn';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Badge } from '#/ui/components/badge';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { FAMILY, LAYERS } from '../-data';
import { LayerDot } from './Dot';
import { Kicker } from './Kicker';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

export const FamilySection: FC = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const layers = translate('family.layers').to(locale);
        const roles = translate('family.roles').to(locale);

        return (
          <section className='space-y-6'>
            <div className='flex flex-wrap items-end justify-between gap-4'>
              <div className='space-y-2'>
                <Kicker>{translate('family.kicker').to(locale)}</Kicker>
                <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
                  {translate('family.title').to(locale)}
                </h2>
              </div>

              <div className='flex flex-wrap gap-2'>
                {(Object.keys(LAYERS) as (keyof typeof LAYERS)[]).map(layer => (
                  <Badge
                    key={layer}
                    variant={LAYERS[layer].badge}
                    className='font-sans'
                  >
                    <LayerDot layer={layer} />
                    {layers[layer]}
                  </Badge>
                ))}
              </div>
            </div>

            <ul
              role='list'
              className='grid list-none grid-cols-1 gap-4 p-0 md:grid-cols-2 xl:grid-cols-3'
            >
              {FAMILY.map(pkg => (
                <li key={pkg.name}>
                  <a
                    href={pkg.href}
                    target='_blank'
                    rel='noreferrer'
                    className={cn(
                      'group block h-full rounded-2xl border border-mono-line bg-mono-panel/70 p-5 no-underline transition hover:-translate-y-0.5',
                      {
                        'hover:border-mono-green/50': pkg.layer === 'foundation',
                        'hover:border-mono-orange-light/50': pkg.layer === 'core',
                        'hover:border-mono-cyan/50': pkg.layer === 'tooling',
                      },
                    )}
                  >
                    <div className='flex items-center gap-2'>
                      <LayerDot layer={pkg.layer} />
                      <span className='text-mono-fg group-hover:text-mono-orange-light font-mono text-sm font-bold'>
                        {pkg.name}
                      </span>
                      {'support' in pkg && pkg.support && (
                        <span className='border-mono-line text-mono-comment text-2xs ml-auto rounded-full border px-2 py-0.5 font-mono'>
                          {translate('family.internal').to(locale)}
                        </span>
                      )}
                    </div>

                    <p className='text-mono-dim mt-3 font-sans text-sm leading-relaxed'>
                      {roles[pkg.id]}
                    </p>
                  </a>
                </li>
              ))}
            </ul>

            <p className='text-mono-comment font-mono text-xs'>
              {translate('family.readBottomUp').to(locale)}
              <span className='text-mono-green'>{layers.foundation}</span> →{' '}
              <span className='text-mono-orange-light'>{layers.core}</span> →{' '}
              <span className='text-mono-cyan'>{layers.tooling}</span>
              {translate('family.noteBefore').to(locale)}
              <span className='text-mono-comment'>
                {translate('family.internal').to(locale)}
              </span>
              {translate('family.noteTail').to(locale)}
            </p>

            <p className='text-mono-comment font-sans text-sm leading-relaxed'>
              {translate('family.footerLead').to(locale)}
              <Link to='/q-a' className={LINK_CLASS}>
                {translate('family.qa').to(locale)}
              </Link>
              {translate('family.footerMiddle').to(locale)}
              <Link to='/machines' className={LINK_CLASS}>
                {translate('family.gallery').to(locale)}
              </Link>
              {translate('family.footerTail').to(locale)}
            </p>
          </section>
        );
      }}
    </LocaleC>
  );
};
