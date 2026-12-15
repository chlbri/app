import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { cn } from 'cn';
import { Layers } from 'lucide-react';
import { useCallback, useState } from 'react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { useLocale } from '#locale';
import type { FC } from '#types';

interface LogEntry {
  at: number;
  state: string;
}

/** Transition log: the only piece that tracks the state value over time. */
export const TransitionLog: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <div className='border-mono-line bg-mono-bg rounded-lg border px-3 py-1'>
          <div className='text-mono-comment text-2xs mb-1.5 flex items-center gap-1.5 font-mono'>
            <Layers className='size-3' />{' '}
            {translate('playground.transitionsObserved').to(locale)}
          </div>
          <div
            role='status'
            aria-live='polite'
            aria-atomic='false'
            className='text-2xs space-y-0.5 font-mono leading-snug'
          >
            <hooks.Wrapper
              hook={() => {
                const [logs, setLogs] = useState<LogEntry[]>([]);

                hooks.effect(
                  useCallback((state: typeof service.state) => state.value, []),
                  useCallback(value => {
                    setLogs(entries => [
                      { at: Date.now(), state: String(value) },
                      ...entries,
                    ]);
                  }, []),
                );

                return logs;
              }}
            >
              {(_, logs) => {
                return logs.length === 0 ? (
                  <span className='text-mono-comment'>
                    {translate('playground.waiting').to(locale)}
                  </span>
                ) : (
                  <div className='flex flex-col md:gap-[0.2rem]'>
                    {logs.slice(0, 5).map(({ at, state }, i) => (
                      <div
                        key={`${at}-${i}`}
                        className={cn(
                          'truncate text-3xs md:text-xs',
                          i === 0 ? 'text-mono-orange-light' : 'text-mono-comment',
                        )}
                      >
                        {translate('playground.logEntry', {
                          time: new Date(at).toLocaleTimeString(locale),
                          state,
                        }).to(locale)}
                      </div>
                    ))}
                  </div>
                );
              }}
            </hooks.Wrapper>
          </div>
        </div>
      )}
    </LocaleC>
  );
};
