import { cn } from 'cn';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Card, CardContent, CardHeader, CardTitle } from '#/ui/components/card';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { PHILOSOPHY } from '../-data';
import { Kicker } from './Kicker';

export const PhilosophySection: FC = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => {
        const items = translate('philosophy.items').to(locale);

        return (
          <section className='space-y-6'>
            <Kicker>{translate('philosophy.kicker').to(locale)}</Kicker>
            <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
              {translate('philosophy.title').to(locale)}
            </h2>

            <div className='grid grid-cols-1 gap-6 md:grid-cols-3'>
              {PHILOSOPHY.map(item => (
                <Card key={item.id}>
                  <CardHeader>
                    <CardTitle className={cn('font-mono text-base', item.accent)}>
                      {items[item.id].title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className='space-y-3'>
                    <p className='text-mono-orange-light font-sans text-sm font-semibold'>
                      {items[item.id].lead}
                    </p>
                    <p className='text-mono-dim font-sans text-sm leading-relaxed'>
                      {items[item.id].body}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        );
      }}
    </LocaleC>
  );
};
