import { deepEqual } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { cn } from 'cn';
import { Layers } from 'lucide-react';
import { useCallback, useState } from 'react';

import type { FC } from '#types';

/** Transition log: the only piece that tracks the state value over time. */
export const TransitionLog: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const [logs, setLogs] = useState<string[]>([]);

  hooks.effect({
    fn: useCallback(({ value }) => {
      setLogs(entries => [
        `${new Date().toLocaleTimeString()} — state: ${value}`,
        ...entries,
      ]);
    }, []),

    equals: useCallback((a, b) => deepEqual(a.value, b.value), []),
  });

  return (
    <div className='border-mono-line bg-mono-bg rounded-lg border p-3'>
      <div className='text-mono-comment text-2xs mb-1.5 flex items-center gap-1.5 font-mono'>
        <Layers className='size-3' /> transitions observed
      </div>
      <div
        role='status'
        aria-live='polite'
        aria-atomic='false'
        className='text-2xs space-y-0.5 font-mono leading-snug'
      >
        {logs.length === 0 && (
          <span className='text-mono-comment'>waiting for events…</span>
        )}
        {logs.slice(0, 5).map((entry, i) => (
          <div
            key={`${entry}-${i}`}
            className={cn(
              'truncate text-3xs md:text-xs',
              i === 0 ? 'text-mono-orange-light' : 'text-mono-comment',
            )}
          >
            {entry}
          </div>
        ))}
      </div>
    </div>
  );
};
