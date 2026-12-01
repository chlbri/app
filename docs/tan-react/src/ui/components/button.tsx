import { cva, type VariantProps } from 'class-variance-authority';
import React from 'react';

import { cn } from '../cn';

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mono-orange-light disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-gradient-to-r from-mono-orange to-mono-orange-light text-mono-bg font-bold shadow-lg shadow-mono-orange-light/25 hover:brightness-110',
        secondary:
          'bg-mono-raise text-mono-fg border border-mono-line hover:bg-mono-line shadow-sm',
        outline:
          'border border-mono-line bg-mono-panel/50 text-mono-dim hover:bg-mono-raise hover:text-mono-fg',
        destructive:
          'bg-gradient-to-r from-mono-red/80 to-mono-red/60 text-mono-fg shadow-lg shadow-mono-red/20 hover:brightness-110',
        ghost: 'text-mono-dim hover:bg-mono-raise hover:text-mono-fg',
      },
      size: {
        default: 'min-h-10 px-4 py-2',
        sm: 'min-h-8 rounded-lg px-3 text-xs',
        lg: 'min-h-12 rounded-xl px-6 text-base',
        icon: 'h-10 w-10 p-0',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
);

export interface ButtonProps
  extends
    React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';
