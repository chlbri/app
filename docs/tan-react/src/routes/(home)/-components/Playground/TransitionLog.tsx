import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { cn } from 'cn';
import { Layers } from 'lucide-react';
import { useEffect, useState } from 'react';

import type { FC } from '#types';

/** Transition log: the only piece that tracks the state value over time. */
export const TransitionLog: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const value = hooks.state({ selector: s => s.value });
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    setLog(entries => [
      `${new Date().toLocaleTimeString()} — state: ${value}`,
      ...entries,
    ]);
  }, [value]);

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
        {log.length === 0 && (
          <span className='text-mono-comment'>waiting for events…</span>
        )}
        {log.slice(0, 5).map((entry, i) => (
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
