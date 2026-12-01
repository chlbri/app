import type { ReactNode } from 'react';

import type { FC } from '#types';

export const LearnCard: FC<{ icon: ReactNode; title: string; body: string }> = ({
  icon,
  title,
  body,
}) => (
  <div className='border-mono-line bg-mono-panel/60 flex flex-col gap-2 rounded-lg border p-3'>
    <div className='flex items-center gap-1.5'>
      {icon}
      <span className='text-mono-fg font-sans text-xs font-semibold md:text-sm'>
        {title}
      </span>
    </div>
    <div className='flex flex-1 items-center'>
      <p className='text-mono-dim text-2xs mt-1.5 font-sans leading-snug md:text-xs'>
        {body}
      </p>
    </div>
  </div>
);
