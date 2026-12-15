import type { CSSProperties } from 'react';

import type { FC } from '#types';

import { SvgDotPattern, useSvgId } from './shared';

const COLORS = {
  bg: '#272822',
  panel: '#2e2f28',
  raise: '#3e3d32',
  line: '#49483e',
  fg: '#f8f8f2',
  dim: '#cfccc3',
  comment: '#a09c88',
  red: '#ff7b9c',
  orange: '#fd971f',
  orangeLight: '#ffb86c',
  yellow: '#e6db74',
  green: '#a6e22e',
  cyan: '#66d9ef',
  purple: '#ae81ff',
} as const;

interface StageVisual {
  index: string;
  name: string;
  x: number;
  y: number;
  color: string;
  highlight?: boolean;
}

interface ConnectorVisual {
  id: string;
  d: string;
  arrow: string;
  color: string;
  labelX: number;
  labelY: number;
}

const STAGES: readonly StageVisual[] = [
  { index: '01', name: 'contract', x: 22, y: 56, color: COLORS.green },
  { index: '02', name: 'generate', x: 248, y: 186, color: COLORS.cyan },
  { index: '03', name: 'options', x: 22, y: 316, color: COLORS.yellow },
  { index: '04', name: 'machine', x: 248, y: 446, color: COLORS.purple },
  { index: '05', name: 'service', x: 22, y: 576, color: COLORS.red },
  {
    index: '06',
    name: 'app',
    x: 248,
    y: 706,
    color: COLORS.orangeLight,
    highlight: true,
  },
];

const CONNECTORS: readonly ConnectorVisual[] = [
  {
    id: 'parse',
    d: 'M 117 120 C 117 158 343 136 343 172',
    arrow: 'M 337 172 L 349 172 L 343 184 Z',
    color: COLORS.cyan,
    labelX: 330,
    labelY: 150,
  },
  {
    id: 'types',
    d: 'M 343 250 C 343 288 117 266 117 302',
    arrow: 'M 111 302 L 123 302 L 117 314 Z',
    color: COLORS.yellow,
    labelX: 130,
    labelY: 280,
  },
  {
    id: 'attach',
    d: 'M 117 380 C 117 418 343 396 343 432',
    arrow: 'M 337 432 L 349 432 L 343 444 Z',
    color: COLORS.purple,
    labelX: 330,
    labelY: 410,
  },
  {
    id: 'interpret',
    d: 'M 343 510 C 343 548 117 526 117 562',
    arrow: 'M 111 562 L 123 562 L 117 574 Z',
    color: COLORS.red,
    labelX: 130,
    labelY: 540,
  },
  {
    id: 'bind',
    d: 'M 117 640 C 117 678 343 656 343 692',
    arrow: 'M 337 692 L 349 692 L 343 704 Z',
    color: COLORS.orangeLight,
    labelX: 330,
    labelY: 670,
  },
];

const STAGE_COUNT = STAGES.length;

const segmentStyle = (index: number) =>
  ({
    '--segment-start': `${index / STAGE_COUNT}`,
    '--segment-scale': `${STAGE_COUNT}`,
  }) as CSSProperties;

const tipStyle = (index: number) =>
  ({
    '--segment-start': `${(index + 0.7) / STAGE_COUNT}`,
    '--segment-scale': `${STAGE_COUNT / 0.3}`,
  }) as CSSProperties;

export const RoadmapHeroVisual: FC<{ ariaLabel: string }> = ({ ariaLabel }) => {
  const uid = useSvgId('roadmap-hero');
  const glowId = `${uid}-glow`;

  return (
    <svg
      viewBox='0 0 460 820'
      width='460'
      height='820'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <radialGradient id={glowId} cx='74%' cy='88%' r='66%'>
          <stop offset='0%' stopColor={COLORS.orangeLight} stopOpacity='0.16' />
          <stop offset='100%' stopColor={COLORS.bg} stopOpacity='0' />
        </radialGradient>
      </defs>

      <rect width='460' height='820' rx='22' fill={`url(#${glowId})`} />

      {CONNECTORS.map((connector, index) => (
        <g key={connector.id} style={segmentStyle(index)}>
          <path
            d={connector.d}
            pathLength={100}
            fill='none'
            stroke={connector.color}
            strokeWidth='1.8'
            strokeLinecap='round'
            className='pipeline-connector'
          />
          <path
            d={connector.arrow}
            fill={connector.color}
            className='pipeline-reveal'
            style={tipStyle(index)}
          />
          <text
            x={connector.labelX}
            y={connector.labelY}
            textAnchor='middle'
            fill={connector.color}
            fillOpacity='0.95'
            className='pipeline-reveal font-mono text-[16px] font-semibold'
            style={tipStyle(index)}
          >
            {connector.id}
          </text>
        </g>
      ))}

      {STAGES.map((stage, index) => (
        <g key={stage.name} style={segmentStyle(index)}>
          {/* Neutral base is dimmed until this stage becomes current. */}
          <g className='pipeline-stage-base'>
            <rect
              x={stage.x}
              y={stage.y}
              width='190'
              height='64'
              rx='16'
              fill={COLORS.panel}
              stroke={COLORS.line}
              strokeWidth='1.5'
            />
            <rect
              x={stage.x}
              y={stage.y + 14}
              width='3'
              height='36'
              rx='1.5'
              fill={COLORS.line}
            />
            <circle cx={stage.x + 30} cy={stage.y + 32} r='5' fill={COLORS.line} />
            <text
              x={stage.x + 48}
              y={stage.y + 37}
              fill={COLORS.dim}
              className='font-mono text-[16px] font-semibold'
            >
              {stage.name}
            </text>
            <text
              x={stage.x + 176}
              y={stage.y + 22}
              textAnchor='end'
              fill={COLORS.comment}
              className='font-mono text-[10px] font-semibold'
            >
              {stage.index}
            </text>
          </g>

          {/* Colored layer revealed as the pipeline scrolls. */}
          <g className='pipeline-reveal' pointerEvents='none'>
            {stage.highlight && (
              <rect
                x={stage.x - 5}
                y={stage.y - 5}
                width='200'
                height='74'
                rx='21'
                fill='none'
                stroke={stage.color}
                strokeOpacity='0.25'
                strokeWidth='6'
              />
            )}
            <rect
              x={stage.x}
              y={stage.y}
              width='190'
              height='64'
              rx='16'
              fill={stage.color}
              fillOpacity='0.14'
              stroke={stage.color}
              strokeWidth='2'
            />
            <rect
              x={stage.x}
              y={stage.y + 14}
              width='3'
              height='36'
              rx='1.5'
              fill={stage.color}
            />
            <circle cx={stage.x + 30} cy={stage.y + 32} r='5' fill={stage.color} />
            <text
              x={stage.x + 48}
              y={stage.y + 37}
              fill={stage.color}
              className='font-mono text-[16px] font-semibold'
            >
              {stage.name}
            </text>
            <text
              x={stage.x + 176}
              y={stage.y + 22}
              textAnchor='end'
              fill={stage.color}
              className='font-mono text-[10px] font-semibold'
            >
              {stage.index}
            </text>
          </g>
        </g>
      ))}

      <circle cx='430' cy='34' r='3' fill={COLORS.cyan} fillOpacity='0.45' />
      <circle cx='34' cy='398' r='2.5' fill={COLORS.purple} fillOpacity='0.5' />
      <circle cx='120' cy='786' r='2.5' fill={COLORS.green} fillOpacity='0.45' />
      <circle cx='414' cy='786' r='2' fill={COLORS.yellow} fillOpacity='0.45' />
    </svg>
  );
};

const GRID_COLUMNS = 3;
const GRID_CARD_WIDTH = 190;
const GRID_CARD_HEIGHT = 64;
const GRID_COLUMN_GAP = 44;
const GRID_ROW_GAP = 30;
const GRID_PADDING = 8;
const GRID_ROWS = Math.ceil(STAGES.length / GRID_COLUMNS);
const GRID_VIEW_WIDTH =
  GRID_COLUMNS * GRID_CARD_WIDTH +
  (GRID_COLUMNS - 1) * GRID_COLUMN_GAP +
  GRID_PADDING * 2;
const GRID_VIEW_HEIGHT =
  GRID_ROWS * GRID_CARD_HEIGHT + (GRID_ROWS - 1) * GRID_ROW_GAP + GRID_PADDING * 2;

/**
 * Compact, static rendering of the pipeline for screens below `xl`: the
 * stages are laid out in a 3-column grid (2 rows) and displayed behind the
 * hero copy as a transparent, non-interactive backdrop.
 */
export const RoadmapHeroGridVisual: FC<{ ariaLabel: string }> = ({ ariaLabel }) => {
  const uid = useSvgId('roadmap-hero-grid');
  const glowId = `${uid}-glow`;

  return (
    <svg
      viewBox={`0 0 ${GRID_VIEW_WIDTH} ${GRID_VIEW_HEIGHT}`}
      width={GRID_VIEW_WIDTH}
      height={GRID_VIEW_HEIGHT}
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <radialGradient id={glowId} cx='78%' cy='88%' r='70%'>
          <stop offset='0%' stopColor={COLORS.orangeLight} stopOpacity='0.16' />
          <stop offset='100%' stopColor={COLORS.bg} stopOpacity='0' />
        </radialGradient>
      </defs>

      <rect
        width={GRID_VIEW_WIDTH}
        height={GRID_VIEW_HEIGHT}
        rx='22'
        fill={`url(#${glowId})`}
      />

      {STAGES.map((stage, index) => {
        const column = index % GRID_COLUMNS;
        const row = Math.floor(index / GRID_COLUMNS);
        const x = GRID_PADDING + column * (GRID_CARD_WIDTH + GRID_COLUMN_GAP);
        const y = GRID_PADDING + row * (GRID_CARD_HEIGHT + GRID_ROW_GAP);
        const next = STAGES[index + 1];
        const hasConnector = column < GRID_COLUMNS - 1 && next !== undefined;
        const connectorColor = next?.color ?? stage.color;
        const midY = y + GRID_CARD_HEIGHT / 2;
        const tipX = x + GRID_CARD_WIDTH + GRID_COLUMN_GAP - 6;

        return (
          <g key={stage.name}>
            {hasConnector && (
              <g stroke={connectorColor} fill={connectorColor}>
                <line
                  x1={x + GRID_CARD_WIDTH + 8}
                  y1={midY}
                  x2={tipX - 8}
                  y2={midY}
                  strokeWidth='1.8'
                  strokeLinecap='round'
                />
                <path
                  d={`M ${tipX} ${midY} L ${tipX - 10} ${midY - 6} L ${tipX - 10} ${midY + 6} Z`}
                />
              </g>
            )}

            {stage.highlight && (
              <rect
                x={x - 5}
                y={y - 5}
                width={GRID_CARD_WIDTH + 10}
                height={GRID_CARD_HEIGHT + 10}
                rx='21'
                fill='none'
                stroke={stage.color}
                strokeOpacity='0.25'
                strokeWidth='6'
              />
            )}
            <rect
              x={x}
              y={y}
              width={GRID_CARD_WIDTH}
              height={GRID_CARD_HEIGHT}
              rx='16'
              fill={stage.color}
              fillOpacity='0.14'
              stroke={stage.color}
              strokeWidth='2'
            />
            <rect
              x={x}
              y={y + 14}
              width='3'
              height='36'
              rx='1.5'
              fill={stage.color}
            />
            <circle cx={x + 30} cy={y + 32} r='5' fill={stage.color} />
            <text
              x={x + 48}
              y={y + 37}
              fill={stage.color}
              className='font-mono text-[16px] font-semibold'
            >
              {stage.name}
            </text>
            <text
              x={x + 176}
              y={y + 22}
              textAnchor='end'
              fill={stage.color}
              className='font-mono text-[10px] font-semibold'
            >
              {stage.index}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export const DotGridBackdrop: FC<{ className?: string }> = ({ className }) => {
  const uid = useSvgId('dot-grid');

  return (
    <svg aria-hidden='true' className={className}>
      <defs>
        <SvgDotPattern id={uid} color={COLORS.line} />
      </defs>
      <rect width='100%' height='100%' fill={`url(#${uid})`} />
    </svg>
  );
};

export const LayerGlyphMark: FC<{ layer: 'foundation' | 'core' | 'tooling' }> = ({
  layer,
}) => (
  <>
    {layer === 'foundation' && (
      <>
        <path d='M12 4 3.5 8.5 12 13l8.5-4.5L12 4Z' />
        <path d='m3.5 12 8.5 4.5 8.5-4.5' />
        <path d='m3.5 15.5 8.5 4.5 8.5-4.5' />
      </>
    )}
    {layer === 'core' && (
      <>
        <rect x='6.5' y='6.5' width='11' height='11' rx='2.5' />
        <rect x='10' y='10' width='4' height='4' rx='1' />
        <path d='M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21' />
      </>
    )}
    {layer === 'tooling' && (
      <>
        <path d='M9 3v5M15 3v5M6.5 8h11v4a5.5 5.5 0 0 1-11 0V8Z' />
        <path d='M12 17.5V21' />
      </>
    )}
  </>
);

export const LayerGlyph: FC<{ layer: 'foundation' | 'core' | 'tooling' }> = ({
  layer,
}) => (
  <svg
    viewBox='0 0 24 24'
    aria-hidden='true'
    className='size-5'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.7'
    strokeLinecap='round'
    strokeLinejoin='round'
  >
    <LayerGlyphMark layer={layer} />
  </svg>
);
