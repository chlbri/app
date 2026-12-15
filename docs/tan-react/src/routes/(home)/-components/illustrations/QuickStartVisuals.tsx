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

export const EventsFlowVisual: FC<{ ariaLabel: string }> = ({ ariaLabel }) => {
  const uid = useSvgId('events');
  const gridId = `${uid}-grid`;
  const arrowId = `${uid}-arrow`;
  const accentArrowId = `${uid}-arrow-accent`;

  return (
    <svg
      viewBox='0 0 320 170'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <SvgDotPattern id={gridId} />
        <SvgArrowMarker id={arrowId} />
        <SvgArrowMarker id={accentArrowId} color='var(--color-mono-orange-light)' />
      </defs>

      <rect width='320' height='170' fill={`url(#${gridId})`} />

      <g>
        <rect
          x='12'
          y='64'
          width='64'
          height='42'
          rx='12'
          fill='var(--color-mono-yellow)'
          fillOpacity='0.1'
          stroke='var(--color-mono-yellow)'
          strokeOpacity='0.6'
          strokeWidth='1.5'
        />
        <text
          x='44'
          y='90'
          textAnchor='middle'
          className='fill-mono-yellow font-mono text-[11px] font-bold'
        >
          START
        </text>
      </g>

      <path
        d='M 78 85 H 106'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='1.5'
        strokeDasharray='4 6'
        markerEnd={`url(#${accentArrowId})`}
        className='animate-quiz-dash motion-reduce:animate-none'
      />
      <text
        x='92'
        y='74'
        textAnchor='middle'
        className='fill-mono-comment font-mono text-[8px] font-semibold'
      >
        send
      </text>

      <rect
        x='112'
        y='34'
        width='116'
        height='102'
        rx='16'
        fill='var(--color-mono-panel)'
        fillOpacity='0.65'
        stroke='var(--color-mono-line)'
      />
      <text
        x='170'
        y='54'
        textAnchor='middle'
        className='fill-mono-comment font-mono text-[9px] font-semibold tracking-[0.14em] uppercase'
      >
        machine
      </text>

      <g>
        <rect
          x='122'
          y='62'
          width='44'
          height='22'
          rx='7'
          fill='var(--color-mono-cyan)'
          fillOpacity='0.12'
          stroke='var(--color-mono-cyan)'
          strokeOpacity='0.6'
        />
        <text
          x='144'
          y='77'
          textAnchor='middle'
          className='fill-mono-fg font-mono text-[9px] font-semibold'
        >
          idle
        </text>
      </g>
      <path
        d='M 160 82 C 170 86 174 90 178 94'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='1.3'
        markerEnd={`url(#${accentArrowId})`}
      />
      <g>
        <rect
          x='166'
          y='98'
          width='52'
          height='22'
          rx='7'
          fill='var(--color-mono-green)'
          fillOpacity='0.12'
          stroke='var(--color-mono-green)'
          strokeOpacity='0.6'
        />
        <text
          x='192'
          y='113'
          textAnchor='middle'
          className='fill-mono-fg font-mono text-[9px] font-semibold'
        >
          running
        </text>
      </g>

      <path
        d='M 230 85 H 244'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='1.4'
        markerEnd={`url(#${accentArrowId})`}
      />

      <g>
        <rect
          x='250'
          y='60'
          width='58'
          height='50'
          rx='12'
          fill='var(--color-mono-cyan)'
          fillOpacity='0.1'
          stroke='var(--color-mono-cyan)'
          strokeOpacity='0.55'
          strokeWidth='1.4'
        />
        <text
          x='279'
          y='79'
          textAnchor='middle'
          className='fill-mono-comment font-mono text-[8px] font-semibold tracking-[0.12em] uppercase'
        >
          value
        </text>
        <text
          x='279'
          y='95'
          textAnchor='middle'
          className='fill-mono-cyan font-mono text-[9px] font-semibold'
        >
          'running'
        </text>
      </g>

      <circle
        cx='26'
        cy='36'
        r='3'
        fill='var(--color-mono-cyan)'
        fillOpacity='0.4'
      />
      <circle
        cx='296'
        cy='136'
        r='2.5'
        fill='var(--color-mono-purple)'
        fillOpacity='0.45'
      />
    </svg>
  );
};
