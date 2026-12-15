import type { CSSProperties } from 'react';

import type { FC } from '#types';

import { SvgDotPattern, useSvgId } from './shared';

const C = {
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
  reveal: [number, number];
}

interface ConnectorVisual {
  id: string;
  d: string;
  arrow: string;
  color: string;
  labelX: number;
  labelY: number;
  reveal: [number, number];
}

const STAGES: readonly StageVisual[] = [
  { index: '01', name: 'contract', x: 22, y: 56, color: C.green, reveal: [1.5, 5] },
  { index: '02', name: 'generate', x: 248, y: 186, color: C.cyan, reveal: [5, 8.5] },
  {
    index: '03',
    name: 'options',
    x: 22,
    y: 316,
    color: C.yellow,
    reveal: [8.5, 12],
  },
  {
    index: '04',
    name: 'machine',
    x: 248,
    y: 446,
    color: C.purple,
    reveal: [12, 15.5],
  },
  { index: '05', name: 'service', x: 22, y: 576, color: C.red, reveal: [15.5, 19] },
  {
    index: '06',
    name: 'app',
    x: 248,
    y: 706,
    color: C.orangeLight,
    highlight: true,
    reveal: [19, 23],
  },
];

const CONNECTORS: readonly ConnectorVisual[] = [
  {
    id: 'parse',
    d: 'M 117 120 C 117 158 343 136 343 172',
    arrow: 'M 337 172 L 349 172 L 343 184 Z',
    color: C.cyan,
    labelX: 330,
    labelY: 150,
    reveal: [3, 6.5],
  },
  {
    id: 'types',
    d: 'M 343 250 C 343 288 117 266 117 302',
    arrow: 'M 111 302 L 123 302 L 117 314 Z',
    color: C.yellow,
    labelX: 130,
    labelY: 280,
    reveal: [6.5, 10],
  },
  {
    id: 'attach',
    d: 'M 117 380 C 117 418 343 396 343 432',
    arrow: 'M 337 432 L 349 432 L 343 444 Z',
    color: C.purple,
    labelX: 330,
    labelY: 410,
    reveal: [10, 13.5],
  },
  {
    id: 'interpret',
    d: 'M 343 510 C 343 548 117 526 117 562',
    arrow: 'M 111 562 L 123 562 L 117 574 Z',
    color: C.red,
    labelX: 130,
    labelY: 540,
    reveal: [13.5, 17],
  },
  {
    id: 'bind',
    d: 'M 117 640 C 117 678 343 656 343 692',
    arrow: 'M 337 692 L 349 692 L 343 704 Z',
    color: C.orangeLight,
    labelX: 330,
    labelY: 670,
    reveal: [17, 20.5],
  },
];

const revealStyle = ([start, end]: [number, number]) =>
  ({
    '--reveal-start': `cover ${start}%`,
    '--reveal-end': `cover ${end}%`,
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
          <stop offset='0%' stopColor={C.orangeLight} stopOpacity='0.16' />
          <stop offset='100%' stopColor={C.bg} stopOpacity='0' />
        </radialGradient>
      </defs>

      <rect width='460' height='820' rx='22' fill={`url(#${glowId})`} />

      {CONNECTORS.map(connector => {
        const [start, end] = connector.reveal;
        const tipReveal = [Math.max(start, end - 2.5), end] as [number, number];

        return (
          <g key={connector.id} style={revealStyle(connector.reveal)}>
            <path
              d={connector.d}
              pathLength={100}
              fill='none'
              stroke={connector.color}
              strokeWidth='1.8'
              strokeLinecap='round'
              className='roadmap-draw'
            />
            <path
              d={connector.arrow}
              fill={connector.color}
              className='roadmap-reveal'
              style={revealStyle(tipReveal)}
            />
            <text
              x={connector.labelX}
              y={connector.labelY}
              textAnchor='middle'
              fill={connector.color}
              fillOpacity='0.9'
              className='roadmap-reveal font-mono text-[11px] font-semibold'
              style={revealStyle(tipReveal)}
            >
              {connector.id}
            </text>
          </g>
        );
      })}

      {STAGES.map(stage => (
        <g key={stage.name}>
          {/* Neutral base keeps the stage readable before its color reveals. */}
          <rect
            x={stage.x}
            y={stage.y}
            width='190'
            height='64'
            rx='16'
            fill={C.panel}
            stroke={C.line}
            strokeWidth='1.5'
          />
          <rect
            x={stage.x}
            y={stage.y + 14}
            width='3'
            height='36'
            rx='1.5'
            fill={C.line}
          />
          <circle cx={stage.x + 30} cy={stage.y + 32} r='5' fill={C.line} />
          <text
            x={stage.x + 48}
            y={stage.y + 37}
            fill={C.dim}
            className='font-mono text-[16px] font-semibold'
          >
            {stage.name}
          </text>
          <text
            x={stage.x + 176}
            y={stage.y + 22}
            textAnchor='end'
            fill={C.comment}
            className='font-mono text-[10px] font-semibold'
          >
            {stage.index}
          </text>

          {/* Colored layer revealed as the pipeline scrolls. */}
          <g
            className='roadmap-reveal'
            style={revealStyle(stage.reveal)}
            pointerEvents='none'
          >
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

      <circle cx='430' cy='34' r='3' fill={C.cyan} fillOpacity='0.45' />
      <circle cx='34' cy='398' r='2.5' fill={C.purple} fillOpacity='0.5' />
      <circle cx='120' cy='786' r='2.5' fill={C.green} fillOpacity='0.45' />
      <circle cx='414' cy='786' r='2' fill={C.yellow} fillOpacity='0.45' />
    </svg>
  );
};

export const DotGridBackdrop: FC<{ className?: string }> = ({ className }) => {
  const uid = useSvgId('dot-grid');

  return (
    <svg aria-hidden='true' className={className}>
      <defs>
        <SvgDotPattern id={uid} color={C.line} />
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
