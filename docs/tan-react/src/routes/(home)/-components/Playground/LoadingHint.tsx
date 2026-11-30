import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { Timer } from 'lucide-react';
import { AUTO_DELAY_MS } from '../helpers';

/** Delay warning, rendered only while the machine sits in `loading`. */
export const LoadingHint: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const DELAY = AUTO_DELAY_MS / 1000;

  return (
    <hooks.Wrapper selector={({ value }) => value === 'loading'}>
      {loading =>
        loading ? (
          <div className='absolute top-2 flex w-full items-center justify-center'>
            <div className='border-mono-yellow/30 bg-mono-yellow/5 text-mono-yellow text-2xs flex w-80 animate-bounce items-center justify-center gap-2 rounded-xl border px-3 py-1 font-mono'>
              <Timer className='size-4 animate-pulse' />
              after RESOLVE → /success in {DELAY}s — leave now and the timer is
              discarded
            </div>
          </div>
        ) : null
      }
    </hooks.Wrapper>
  );
};
