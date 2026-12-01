import { cn } from 'cn';

import type { FC } from '#types';

import { CONTROL_VARIANTS, type ControlVariant } from '../../-data';

export const ControlButton: FC<{
  label: string;
  variant?: ControlVariant;
  disabled?: boolean;
  onClick: () => void;
  guarded?: boolean;
}> = ({ label, variant = 'default', disabled, onClick, guarded }) => {
  const _guarded = !disabled && guarded;
  return (
    <button
      type='button'
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'relative max-w-max flex cursor-pointer flex-col items-center gap-0.5 overflow-hidden rounded-lg border py-2 px-3 xs:px-5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mono-orange-light active:scale-[0.98] disabled:cursor-not-allowed',
        disabled ? 'border-mono-line/60 bg-mono-bg/50' : CONTROL_VARIANTS[variant],
      )}
    >
      <span
        className={cn(
          'text-mono-fg font-mono font-bold',
          disabled && 'opacity-40',
          _guarded && 'text-yellow-500 opacity-75',
        )}
      >
        {label}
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
      {_guarded && (
        <div className='absolute inset-0 z-5 flex items-center justify-center'>
          <svg
            className='pointer-events-none size-8/12 text-yellow-500 opacity-30'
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
};
