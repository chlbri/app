import { cn } from 'cn';

import type { FC } from '#types';

export const InspectorCell: FC<{ label: string; value: string; accent: string }> = ({
  label,
  value,
  accent,
}) => (
  <div className='border-mono-line bg-mono-panel/60 rounded-xl border p-4 font-mono'>
    <div className='text-mono-comment text-xs'>{label}</div>
    <div className={cn('mt-1 text-lg font-bold', accent)}>{value}</div>
  </div>
);
