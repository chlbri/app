import type { FC } from '#types';

import { SvgArrowMarker, SvgDotPattern, useSvgId } from './shared';

const SLABS = [
  {
    id: 'foundation',
    x: 90,
    y: 186,
    width: 540,
    height: 50,
    color: 'var(--color-mono-green)',
  },
  {
    id: 'core',
    x: 130,
    y: 114,
    width: 460,
    height: 50,
    color: 'var(--color-mono-orange-light)',
  },
  {
    id: 'tooling',
    x: 170,
    y: 42,
    width: 380,
    height: 50,
    color: 'var(--color-mono-cyan)',
  },
] as const;

const CHIPS = [
  {
    id: 'foundation-1',
    x: 330,
    y: 198,
    width: 70,
    color: 'var(--color-mono-green)',
  },
  {
    id: 'foundation-2',
    x: 412,
    y: 198,
    width: 70,
    color: 'var(--color-mono-green)',
  },
  {
    id: 'foundation-3',
    x: 494,
    y: 198,
    width: 70,
    color: 'var(--color-mono-green)',
  },
  {
    id: 'core-1',
    x: 330,
    y: 126,
    width: 86,
    color: 'var(--color-mono-orange-light)',
  },
  {
    id: 'core-2',
    x: 428,
    y: 126,
    width: 86,
    color: 'var(--color-mono-orange-light)',
  },
  { id: 'tooling-1', x: 328, y: 54, width: 36, color: 'var(--color-mono-cyan)' },
  { id: 'tooling-2', x: 372, y: 54, width: 36, color: 'var(--color-mono-cyan)' },
  { id: 'tooling-3', x: 416, y: 54, width: 36, color: 'var(--color-mono-cyan)' },
  { id: 'tooling-4', x: 460, y: 54, width: 36, color: 'var(--color-mono-cyan)' },
  { id: 'tooling-5', x: 504, y: 54, width: 36, color: 'var(--color-mono-cyan)' },
] as const;

export const FamilyDiagram: FC<{ ariaLabel: string }> = ({ ariaLabel }) => {
  const uid = useSvgId('family');
  const gridId = `${uid}-grid`;
  const arrowId = `${uid}-arrow`;

  return (
    <svg
      viewBox='0 0 720 270'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <SvgDotPattern id={gridId} />
        <SvgArrowMarker id={arrowId} color='var(--color-mono-orange-light)' />
      </defs>

      <rect width='720' height='270' fill={`url(#${gridId})`} />

      {/* Upward dependency spine */}
      <line
        x1='58'
        y1='211'
        x2='58'
        y2='72'
        stroke='var(--color-mono-comment)'
        strokeOpacity='0.5'
        strokeWidth='1.5'
        strokeDasharray='4 5'
        markerEnd={`url(#${arrowId})`}
      />
      <line
        x1='64'
        y1='211'
        x2='90'
        y2='211'
        stroke='var(--color-mono-green)'
        strokeOpacity='0.5'
        strokeWidth='1.2'
      />
      <line
        x1='64'
        y1='139'
        x2='130'
        y2='139'
        stroke='var(--color-mono-orange-light)'
        strokeOpacity='0.5'
        strokeWidth='1.2'
      />
      <line
        x1='64'
        y1='67'
        x2='170'
        y2='67'
        stroke='var(--color-mono-cyan)'
        strokeOpacity='0.5'
        strokeWidth='1.2'
      />
      <circle
        cx='58'
        cy='211'
        r='6'
        fill='var(--color-mono-bg)'
        stroke='var(--color-mono-green)'
        strokeWidth='1.6'
      />
      <circle
        cx='58'
        cy='139'
        r='6'
        fill='var(--color-mono-bg)'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='1.6'
      />
      <circle
        cx='58'
        cy='67'
        r='6'
        fill='var(--color-mono-bg)'
        stroke='var(--color-mono-cyan)'
        strokeWidth='1.6'
      />

      {/* Layer slabs */}
      {SLABS.map(slab => (
        <g key={slab.id}>
          <rect
            x={slab.x}
            y={slab.y}
            width={slab.width}
            height={slab.height}
            rx='16'
            fill={slab.color}
            fillOpacity='0.08'
            stroke={slab.color}
            strokeOpacity='0.5'
            strokeWidth='1.5'
          />
          <rect
            x={slab.x + 12}
            y={slab.y + 12}
            width='4'
            height={slab.height - 24}
            rx='2'
            fill={slab.color}
            fillOpacity='0.55'
          />
        </g>
      ))}

      {/* Package blocks */}
      {CHIPS.map(chip => {
        const isCore = chip.id.startsWith('core');
        return (
          <g key={chip.id}>
            <rect
              x={chip.x}
              y={chip.y}
              width={chip.width}
              height='26'
              rx='8'
              fill={isCore ? chip.color : 'var(--color-mono-bg)'}
              fillOpacity={isCore ? '0.14' : '0.62'}
              stroke={chip.color}
              strokeOpacity={isCore ? '0.65' : '0.4'}
            />
            <circle
              cx={chip.x + 12}
              cy={chip.y + 13}
              r='3'
              fill={chip.color}
              fillOpacity='0.8'
            />
            <line
              x1={chip.x + 20}
              y1={chip.y + 13}
              x2={chip.x + chip.width - 9}
              y2={chip.y + 13}
              stroke={chip.color}
              strokeOpacity='0.45'
              strokeWidth='1.6'
              strokeLinecap='round'
            />
          </g>
        );
      })}

      {/* Decorative accents */}
      <circle
        cx='652'
        cy='52'
        r='4'
        fill='var(--color-mono-orange-light)'
        fillOpacity='0.35'
      />
      <circle
        cx='682'
        cy='86'
        r='2.5'
        fill='var(--color-mono-cyan)'
        fillOpacity='0.5'
      />
      <circle
        cx='38'
        cy='42'
        r='3'
        fill='var(--color-mono-purple)'
        fillOpacity='0.45'
      />
      <circle
        cx='664'
        cy='222'
        r='3'
        fill='var(--color-mono-green)'
        fillOpacity='0.4'
      />
    </svg>
  );
};
