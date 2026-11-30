import type { FC } from '#types';
import type { ReactNode } from 'react';

export const LearnCard: FC<{ icon: ReactNode; title: string; body: string }> = ({
  icon,
  title,
  body,
}) => (
  <div className='border-mono-line bg-mono-panel/60 rounded-xl border p-4'>
    <div className='flex items-center gap-2'>
      {icon}
      <span className='text-mono-fg font-sans text-sm font-semibold'>{title}</span>
    </div>
    <p className='text-mono-dim mt-2 font-sans text-xs leading-relaxed'>{body}</p>
  </div>
);
