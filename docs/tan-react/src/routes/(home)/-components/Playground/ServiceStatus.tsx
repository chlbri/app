import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { cn } from 'cn';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { useLocale } from '#locale';
import type { FC } from '#types';

/** Status pill of the live service, subscribed in isolation. */
export const ServiceStatus: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <hooks.Wrapper selector={({ status }) => status}>
          {status => {
            const isReady = status !== 'idle' && status !== 'stopped';

            return (
              <span className='flex items-center gap-2 font-mono text-xs font-medium'>
                <span
                  className={cn(
                    'h-2.5 w-2.5 rounded-full',
                    isReady
                      ? 'motion-safe:animate-pulse bg-mono-green shadow-lg shadow-mono-green/40'
                      : 'bg-mono-comment',
                  )}
                />
                <span className='text-mono-comment'>
                  {translate('playground.serviceStatus').to(locale)}
                </span>
                <span className='text-mono-fg'>{String(status)}</span>
              </span>
            );
          }}
        </hooks.Wrapper>
      )}
    </LocaleC>
  );
};
