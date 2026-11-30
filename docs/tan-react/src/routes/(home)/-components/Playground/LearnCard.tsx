import type { FC } from '#types';
import type { ReactNode } from 'react';

export const LearnCard: FC<{ icon: ReactNode; title: string; body: string }> = ({
  icon,
  title,
  body,
}) => (
  <div className='border-mono-line bg-mono-panel/60 flex flex-col gap-2 rounded-lg border p-3'>
    <div className='flex items-center gap-1.5'>
      {icon}
      <span className='text-mono-fg font-sans text-xs font-semibold'>{title}</span>
    </div>
    <div className='flex flex-1 items-center'>
      <p className='text-mono-dim mt-1.5 font-sans text-[11px] leading-snug'>
        {body}
      </p>
    </div>
  </div>
);
