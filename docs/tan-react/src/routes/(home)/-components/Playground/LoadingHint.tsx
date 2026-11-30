import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { Timer } from 'lucide-react';

/** Delay warning, rendered only while the machine sits in `loading`. */
export const LoadingHint: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);

  return (
    <hooks.Wrapper selector={({ value }) => value === 'loading'}>
      {loading =>
        loading ? (
          <div className='border-mono-yellow/30 bg-mono-yellow/5 text-mono-yellow flex items-center justify-center gap-2 rounded-xl border p-3 font-mono text-xs'>
            <Timer className='h-4 w-4 animate-pulse' />
            after RESOLVE → /success in 1.6s — leave now and the timer is discarded
          </div>
        ) : null
      }
    </hooks.Wrapper>
  );
};
