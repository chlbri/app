import { cn } from 'cn';
import type { ReactNode } from 'react';

import type { FC } from '#types';

export const Kicker: FC<{ children: ReactNode; className?: string }> = ({
  children,
  className,
}) => (
  <div
    className={cn(
      'font-mono text-xs font-semibold tracking-widest text-mono-comment uppercase',
      className,
    )}
  >
    {children}
  </div>
);
