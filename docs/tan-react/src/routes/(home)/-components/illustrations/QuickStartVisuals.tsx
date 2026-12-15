import type { FC } from '#types';

import { SvgArrowMarker, SvgDotPattern, useSvgId } from './shared';

export const StepGlyph: FC<{ step: number }> = ({ step }) => (
  <svg
    viewBox='0 0 48 48'
    aria-hidden='true'
    className='size-9'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.7'
    strokeLinecap='round'
    strokeLinejoin='round'
  >
    {step % 4 === 0 && (
      <>
        <rect x='10' y='6' width='28' height='36' rx='5' />
        <path d='M17 17h14M17 23h14M17 29h8' />
      </>
    )}
    {step % 4 === 1 && (
      <>
        <rect x='5' y='7' width='16' height='13' rx='4' />
        <rect x='27' y='28' width='16' height='13' rx='4' />
        <path d='M21 13.5h8a6 6 0 0 1 6 6V25' />
        <path d='M31.5 22.5 35 26l3.5-3.5' />
      </>
    )}
    {step % 4 === 2 && (
      <>
        <path d='M7 23 41 8 30 40l-8-12-15-5Z' />
        <path d='M22 28 41 8' />
      </>
    )}
    {step % 4 === 3 && (
      <>
        <path d='M39 24a15 15 0 1 1-4.4-10.6' />
        <path d='M39 9v8h-8' />
        <path d='M17.5 24.5 22 29l8.5-9' />
      </>
    )}
  </svg>
);

export const EventsFlowVisual: FC<{ ariaLabel?: string; className?: string }> = ({
  ariaLabel,
  className,
}) => {
  const uid = useSvgId('events');
  const gridId = `${uid}-grid`;
  const accentArrowId = `${uid}-arrow-accent`;

  return (
    <svg
      viewBox='0 0 1200 340'
      role={ariaLabel ? 'img' : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
      className={className ?? 'h-auto w-full'}
    >
      <defs>
        <SvgDotPattern id={gridId} />
        <SvgArrowMarker id={accentArrowId} color='var(--color-mono-orange-light)' />
      </defs>

      <rect width='1200' height='340' fill={`url(#${gridId})`} />

      <g>
        <rect
          x='40'
          y='128'
          width='170'
          height='84'
          rx='20'
          fill='var(--color-mono-yellow)'
          fillOpacity='0.12'
          stroke='var(--color-mono-yellow)'
          strokeOpacity='0.7'
          strokeWidth='2'
        />
        <text
          x='125'
          y='181'
          textAnchor='middle'
          className='fill-mono-yellow font-mono text-[20px] font-bold'
        >
          START
        </text>
      </g>

      <path
        d='M 210 170 H 308'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='2.4'
        strokeDasharray='8 10'
        markerEnd={`url(#${accentArrowId})`}
        className='animate-quiz-dash motion-reduce:animate-none'
      />
      <text
        x='260'
        y='152'
        textAnchor='middle'
        className='fill-mono-comment font-mono text-[13px] font-semibold'
      >
        send
      </text>

      <rect
        x='320'
        y='50'
        width='500'
        height='240'
        rx='30'
        fill='var(--color-mono-panel)'
        fillOpacity='0.55'
        stroke='var(--color-mono-line)'
        strokeWidth='2'
      />
      <text
        x='570'
        y='86'
        textAnchor='middle'
        className='fill-mono-comment font-mono text-[13px] font-semibold tracking-[0.16em] uppercase'
      >
        machine
      </text>

      <g>
        <rect
          x='356'
          y='114'
          width='160'
          height='54'
          rx='16'
          fill='var(--color-mono-cyan)'
          fillOpacity='0.12'
          stroke='var(--color-mono-cyan)'
          strokeOpacity='0.65'
          strokeWidth='2'
        />
        <text
          x='436'
          y='149'
          textAnchor='middle'
          className='fill-mono-fg font-mono text-[19px] font-semibold'
        >
          idle
        </text>
      </g>
      <path
        d='M 490 168 C 520 186 536 196 552 204'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='2'
        markerEnd={`url(#${accentArrowId})`}
      />
      <g>
        <rect
          x='540'
          y='208'
          width='200'
          height='54'
          rx='16'
          fill='var(--color-mono-green)'
          fillOpacity='0.12'
          stroke='var(--color-mono-green)'
          strokeOpacity='0.65'
          strokeWidth='2'
        />
        <text
          x='640'
          y='243'
          textAnchor='middle'
          className='fill-mono-fg font-mono text-[19px] font-semibold'
        >
          running
        </text>
      </g>

      <path
        d='M 820 170 H 908'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='2.4'
        markerEnd={`url(#${accentArrowId})`}
      />
      <text
        x='864'
        y='152'
        textAnchor='middle'
        className='fill-mono-comment font-mono text-[12px] font-semibold'
      >
        value
      </text>

      <g>
        <rect
          x='920'
          y='102'
          width='240'
          height='136'
          rx='26'
          fill='var(--color-mono-cyan)'
          fillOpacity='0.12'
          stroke='var(--color-mono-cyan)'
          strokeOpacity='0.6'
          strokeWidth='2'
        />
        <text
          x='1040'
          y='140'
          textAnchor='middle'
          className='fill-mono-comment font-mono text-[13px] font-semibold tracking-[0.14em] uppercase'
        >
          value
        </text>
        <text
          x='1040'
          y='184'
          textAnchor='middle'
          className='fill-mono-cyan font-mono text-[24px] font-semibold'
        >
          'running'
        </text>
      </g>

      <circle
        cx='1130'
        cy='48'
        r='4'
        fill='var(--color-mono-cyan)'
        fillOpacity='0.4'
      />
      <circle
        cx='58'
        cy='286'
        r='4'
        fill='var(--color-mono-purple)'
        fillOpacity='0.45'
      />
      <circle
        cx='1150'
        cy='292'
        r='3'
        fill='var(--color-mono-yellow)'
        fillOpacity='0.4'
      />
    </svg>
  );
};
