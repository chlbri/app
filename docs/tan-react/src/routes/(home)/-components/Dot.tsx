import { cn } from 'cn';

import type { FC } from '#types';

import type { LAYERS } from '../-data';

export const LayerDot: FC<{ layer: keyof typeof LAYERS }> = ({ layer }) => (
  <span
    className={cn('h-2 w-2 shrink-0 rounded-full', {
      'bg-mono-green': layer === 'foundation',
      'bg-mono-orange-light': layer === 'core',
      'bg-mono-cyan': layer === 'tooling',
    })}
  />
);
