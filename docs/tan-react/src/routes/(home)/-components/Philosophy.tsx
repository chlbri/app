import { cn } from 'cn';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Card } from '#/ui/components/card';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { PHILOSOPHY } from '../-data';
import { PhilosophyVisual } from './illustrations';
import { Kicker } from './Kicker';

export const PhilosophySection: FC = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const items = translate('philosophy.items').to(locale);

        return (
          <section id='philosophy' className='scroll-mt-24 space-y-10'>
            <div className='reveal-fade space-y-3'>
              <Kicker>{translate('philosophy.kicker').to(locale)}</Kicker>
              <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
                {translate('philosophy.title').to(locale)}
              </h2>
            </div>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
              {PHILOSOPHY.map(item => (
                <Card key={item.id} className='reveal overflow-hidden p-0'>
                  <div className='border-mono-line/60 bg-mono-bg/40 border-b p-4'>
                    <PhilosophyVisual
                      kind={item.id}
                      ariaLabel={items[item.id].title}
                    />
                  </div>

                  <div className='space-y-3 p-6'>
                    <h3 className={cn('font-mono text-base font-bold', item.accent)}>
                      {items[item.id].title}
                    </h3>
                    <p className='text-mono-orange-light font-sans text-sm font-semibold'>
                      {items[item.id].lead}
                    </p>
                    <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                      {items[item.id].body}
                    </p>
                  </div>
                </Card>
              ))}
            </div>
          </section>
        );
      }}
    </LocaleC>
  );
};
