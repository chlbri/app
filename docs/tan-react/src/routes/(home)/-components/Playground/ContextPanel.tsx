import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { FileJson } from 'lucide-react';

export const ContextPanel: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);

  return (
    <hooks.Wrapper selector={({ context }) => context}>
      {({ attempts, result, startedAt }) => (
        <div className='border-mono-line bg-mono-bg rounded-xl border p-4'>
          <div className='text-mono-comment mb-2 flex items-center gap-1.5 font-mono text-xs'>
            <FileJson className='h-3.5 w-3.5' /> context (assign only)
          </div>
          <pre className='text-mono-fg overflow-x-auto font-mono text-xs leading-relaxed'>
            {JSON.stringify({ attempts, result, startedAt }, null, 2)}
          </pre>
        </div>
      )}
    </hooks.Wrapper>
  );
};
