import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { Timer } from 'lucide-react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { AUTO_DELAY_MS } from '../../-helpers';

/** Delay warning, rendered only while the machine sits in `loading`. */
export const LoadingHint: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const { Locale: LocaleC } = useLocale();
  const DELAY = AUTO_DELAY_MS / 1000;

  return (
    <LocaleC>
      {locale => (
        <hooks.Wrapper selector={({ value }) => value === 'loading'}>
          {loading =>
            loading ? (
              <div className='absolute top-1 flex w-full items-center justify-center'>
                <div className='border-mono-yellow/30 bg-mono-yellow/5 text-mono-yellow text-3xs flex w-64 items-center justify-center gap-2 rounded-lg border px-2 py-1 font-mono motion-safe:animate-bounce'>
                  <Timer className='size-3 motion-safe:animate-pulse' />
                  {translate('playground.loadingHint', { seconds: DELAY }).to(
                    locale,
                  )}
                </div>
              </div>
            ) : null
          }
        </hooks.Wrapper>
      )}
    </LocaleC>
  );
};
