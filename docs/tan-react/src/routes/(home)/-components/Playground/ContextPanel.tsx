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
        <div className='border-mono-line bg-mono-bg rounded-lg border p-3'>
          <div className='text-mono-comment mb-1.5 flex items-center gap-1.5 font-mono text-[11px]'>
            <FileJson className='h-3 w-3' /> context (assign only)
          </div>
          <pre className='text-mono-fg overflow-x-auto font-mono text-[10px] leading-snug'>
            {JSON.stringify({ attempts, result, startedAt }, null, 2)}
          </pre>
        </div>
      )}
    </hooks.Wrapper>
  );
};
