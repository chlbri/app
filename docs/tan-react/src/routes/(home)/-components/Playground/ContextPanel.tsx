import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { FileJson } from 'lucide-react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { useLocale } from '#locale';
import type { FC } from '#types';

export const ContextPanel: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <hooks.Wrapper selector={({ context }) => context}>
          {({ attempts, result, startedAt }) => (
            <div className='border-mono-line bg-mono-bg rounded-lg border p-3'>
              <div className='text-mono-comment text-2xs mb-1.5 flex items-center gap-1.5 font-mono'>
                <FileJson className='h-3 w-3' />
                {translate('playground.contextLabel').to(locale)}
              </div>
              <pre
                tabIndex={0}
                role='region'
                aria-label={translate('playground.contextAria').to(locale)}
                className='text-mono-fg text-2xs overflow-x-auto font-mono leading-snug lg:text-xs'
              >
                {JSON.stringify({ attempts, result, startedAt }, null, 2)}
              </pre>
            </div>
          )}
        </hooks.Wrapper>
      )}
    </LocaleC>
  );
};
