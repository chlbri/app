import type { FC } from '#types';
import { cn } from 'cn';
import { CONTROL_VARIANTS, type ControlVariant } from '../../-data';

export const ControlButton: FC<{
  label: string;
  hint: string;
  variant?: ControlVariant;
  disabled?: boolean;
  onClick: () => void;
}> = ({ label, hint, variant = 'default', disabled, onClick }) => (
  <button
    type='button'
    disabled={disabled}
    onClick={onClick}
    className={cn(
      'relative flex cursor-pointer flex-col items-center gap-1 overflow-hidden rounded-xl border p-3 transition-all active:scale-[0.98] disabled:cursor-not-allowed',
      disabled ? 'border-mono-line/60 bg-mono-bg/50' : CONTROL_VARIANTS[variant],
    )}
  >
    <span
      className={cn(
        'text-mono-fg font-mono text-sm font-bold',
        disabled && 'opacity-40',
      )}
    >
      {label}
    </span>
    <span
      className={cn(
        'text-mono-comment font-mono text-[10px] leading-tight',
        disabled && 'opacity-40',
      )}
    >
      {hint}
    </span>

    {disabled && (
      <div className='absolute inset-0 z-10 flex items-center justify-center'>
        <svg
          className='pointer-events-none size-8/12 text-rose-400 opacity-30'
          viewBox='0 0 100 100'
          preserveAspectRatio='none'
          aria-hidden='true'
        >
          <line
            x1='8'
            y1='8'
            x2='92'
            y2='92'
            stroke='currentColor'
            strokeWidth='3'
            strokeLinecap='round'
            vectorEffect='non-scaling-stroke'
          />
          <line
            x1='92'
            y1='8'
            x2='8'
            y2='92'
            stroke='currentColor'
            strokeWidth='3'
            strokeLinecap='round'
            vectorEffect='non-scaling-stroke'
          />
        </svg>
      </div>
    )}
  </button>
);
