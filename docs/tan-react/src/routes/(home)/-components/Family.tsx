import { Link } from '@tanstack/react-router';
import { cn } from 'cn';
import { ArrowUpRight } from 'lucide-react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Badge } from '#/ui/components/badge';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { FAMILY, LAYERS, type FamilyPackage } from '../-data';
import { LayerDot } from './Dot';
import { FamilyDiagram } from './illustrations';
import { Kicker } from './Kicker';

const LINK_CLASS =
  'text-mono-orange-light font-semibold underline decoration-mono-orange-light/40 decoration-2 underline-offset-4 transition-colors hover:text-mono-yellow';

const LAYER_ORDER: readonly FamilyPackage['layer'][] = [
  'foundation',
  'core',
  'tooling',
];

const LAYER_ACCENTS: Record<
  FamilyPackage['layer'],
  { heading: string; border: string; fill: string }
> = {
  foundation: {
    heading: 'text-mono-green',
    border: 'hover:border-mono-green/50',
    fill: 'bg-mono-green/20',
  },
  core: {
    heading: 'text-mono-orange-light',
    border: 'hover:border-mono-orange-light/50',
    fill: 'bg-mono-orange-light/20',
  },
  tooling: {
    heading: 'text-mono-cyan',
    border: 'hover:border-mono-cyan/50',
    fill: 'bg-mono-cyan/20',
  },
};

export const FamilySection: FC = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const layers = translate('family.layers').to(locale);
        const roles = translate('family.roles').to(locale);

        return (
          <section id='family' className='scroll-mt-24 space-y-10'>
            <div className='reveal-fade flex flex-wrap items-end justify-between gap-4'>
              <div className='space-y-3'>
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

            <div className='parallax-scene reveal-scale border-mono-line from-mono-panel/80 to-mono-bg relative overflow-hidden rounded-2xl border bg-linear-to-b p-4 sm:p-6'>
              <div className='parallax-medium bg-mono-orange-light/10 pointer-events-none absolute -top-20 -right-12 size-56 rounded-full blur-3xl' />
              <div className='parallax-deep bg-mono-green/10 pointer-events-none absolute -bottom-24 left-1/4 size-56 rounded-full blur-3xl' />
              <div className='relative overflow-x-auto pb-1'>
                <div className='min-w-180 lg:min-w-0'>
                  <FamilyDiagram
                    ariaLabel={translate('family.visualAria').to(locale)}
                    labels={{
                      layers,
                      relations: translate('family.relations').to(locale),
                      internal: translate('family.internal').to(locale),
                    }}
                  />
                </div>
              </div>
            </div>

            <div className='grid grid-cols-1 gap-6 md:hidden'>
              {LAYER_ORDER.map(layer => {
                const packages = FAMILY.filter(pkg => pkg.layer === layer);
                const accent = LAYER_ACCENTS[layer];

                return (
                  <div key={layer} className='reveal space-y-4'>
                    <div className='flex items-center gap-2'>
                      <LayerDot layer={layer} />
                      <h3
                        className={cn(
                          'font-mono text-xs font-bold tracking-widest uppercase',
                          accent.heading,
                        )}
                      >
                        {layers[layer]}
                      </h3>
                      <span className='text-mono-comment font-mono text-xs'>
                        {packages.length}
                      </span>
                    </div>

                    <ul role='list' className='list-none space-y-3 p-0'>
                      {packages.map(pkg => (
                        <li key={pkg.name}>
                          <a
                            href={pkg.href}
                            target='_blank'
                            rel='noreferrer'
                            className={cn(
                              'group border-mono-line bg-mono-panel/60 relative block h-full overflow-hidden rounded-2xl border p-4 no-underline transition duration-200 hover:z-10 hover:scale-110 focus-visible:z-10 focus-visible:scale-110',
                              accent.border,
                            )}
                          >
                            <span
                              aria-hidden='true'
                              className={cn(
                                'pointer-events-none absolute inset-0 origin-top scale-y-0 transition-transform duration-300 ease-out group-hover:scale-y-100 group-focus-visible:scale-y-100',
                                accent.fill,
                              )}
                            />

                            <div className='relative z-10'>
                              <div className='flex items-start justify-between gap-2'>
                                <span className='text-mono-fg group-hover:text-mono-orange-light font-mono text-sm font-bold break-all'>
                                  {pkg.name}
                                </span>
                                <ArrowUpRight
                                  aria-hidden='true'
                                  className='text-mono-comment group-hover:text-mono-orange-light size-4 shrink-0 transition-colors'
                                />
                              </div>

                              <p className='text-mono-dim mt-2 font-sans text-sm leading-relaxed'>
                                {roles[pkg.id]}
                              </p>

                              {'support' in pkg && pkg.support && (
                                <span className='border-mono-line text-mono-comment text-2xs mt-3 inline-block rounded-full border px-2 py-0.5 font-mono'>
                                  {translate('family.internal').to(locale)}
                                </span>
                              )}
                            </div>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>

            <p className='text-mono-comment reveal-fade font-sans text-sm leading-relaxed'>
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
