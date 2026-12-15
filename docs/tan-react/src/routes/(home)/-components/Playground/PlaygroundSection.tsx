import { Zap } from 'lucide-react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { Badge } from '#/ui/components/badge';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { Kicker } from '../Kicker';
import { Playground } from './Playground';

export const PlaygroundSection: FC = () => {
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <section className='space-y-10'>
          <div className='reveal flex flex-wrap items-end justify-between gap-4'>
            <div className='space-y-2'>
              <Kicker>{translate('playground.kicker').to(locale)}</Kicker>
              <h2 className='text-mono-fg font-sans text-2xl font-bold tracking-tight sm:text-3xl'>
                {translate('playground.title').to(locale)}
              </h2>
            </div>
            <Badge variant='active'>
              <Zap className='h-3.5 w-3.5' />{' '}
              {translate('playground.badge').to(locale)}
            </Badge>
          </div>

          <Playground />
        </section>
      )}
    </LocaleC>
  );
};
