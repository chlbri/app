import { cva, type VariantProps } from 'class-variance-authority';
import React from 'react';

import { cn } from '../cn';

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-semibold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mono-orange-light',
  {
    variants: {
      variant: {
        default:
          'border border-mono-orange-light/40 bg-mono-orange-light/10 text-mono-orange-light shadow-sm',
        secondary: 'border border-mono-line bg-mono-raise text-mono-dim',
        active:
          'border border-mono-green/40 bg-mono-green/10 text-mono-green motion-safe:animate-pulse',
        warning: 'border border-mono-yellow/40 bg-mono-yellow/10 text-mono-yellow',
        danger: 'border border-mono-red/40 bg-mono-red/10 text-mono-red',
        purple: 'border border-mono-purple/40 bg-mono-purple/10 text-mono-purple',
        blue: 'border border-mono-cyan/40 bg-mono-cyan/10 text-mono-cyan',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
