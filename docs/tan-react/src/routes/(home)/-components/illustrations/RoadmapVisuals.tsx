import type { FC } from '#types';

import { SvgArrowMarker, SvgDotPattern, useSvgId } from './shared';

const STAGES = [
  { index: '01', name: 'contract', x: 20, y: 46, color: 'var(--color-mono-green)' },
  { index: '02', name: 'generate', x: 214, y: 46, color: 'var(--color-mono-cyan)' },
  { index: '03', name: 'options', x: 408, y: 46, color: 'var(--color-mono-yellow)' },
  {
    index: '04',
    name: 'machine',
    x: 408,
    y: 206,
    color: 'var(--color-mono-purple)',
  },
  { index: '05', name: 'service', x: 214, y: 206, color: 'var(--color-mono-red)' },
  {
    index: '06',
    name: 'app',
    x: 20,
    y: 206,
    color: 'var(--color-mono-orange-light)',
    highlight: true,
  },
] as const;

const CONNECTORS = [
  { id: 'parse', d: 'M 152 72 H 208', labelX: 183, labelY: 62, anchor: 'middle' },
  { id: 'types', d: 'M 346 72 H 402', labelX: 377, labelY: 62, anchor: 'middle' },
  { id: 'attach', d: 'M 474 98 V 202', labelX: 486, labelY: 152, anchor: 'start' },
  {
    id: 'interpret',
    d: 'M 408 232 H 354',
    labelX: 379,
    labelY: 222,
    anchor: 'middle',
  },
  { id: 'bind', d: 'M 214 232 H 160', labelX: 185, labelY: 222, anchor: 'middle' },
] as const;

export const RoadmapHeroVisual: FC<{ ariaLabel: string }> = ({ ariaLabel }) => {
  const uid = useSvgId('roadmap-hero');
  const gridId = `${uid}-grid`;
  const arrowId = `${uid}-arrow`;
  const glowId = `${uid}-glow`;

  return (
    <svg
      viewBox='0 0 560 330'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <SvgDotPattern id={gridId} />
        <SvgArrowMarker id={arrowId} />
        <radialGradient id={glowId} cx='14%' cy='78%' r='62%'>
          <stop
            offset='0%'
            stopColor='var(--color-mono-orange-light)'
            stopOpacity='0.15'
          />
          <stop offset='100%' stopColor='var(--color-mono-bg)' stopOpacity='0' />
        </radialGradient>
      </defs>

      <rect
        width='560'
        height='330'
        rx='20'
        fill='var(--color-mono-bg)'
        fillOpacity='0.35'
      />
      <rect width='560' height='330' rx='20' fill={`url(#${gridId})`} />
      <rect width='560' height='330' rx='20' fill={`url(#${glowId})`} />

      {CONNECTORS.map(connector => (
        <g key={connector.id}>
          <path
            d={connector.d}
            fill='none'
            stroke='var(--color-mono-comment)'
            strokeOpacity='0.25'
            strokeWidth='1.2'
          />
          <path
            d={connector.d}
            fill='none'
            stroke='var(--color-mono-comment)'
            strokeOpacity='0.85'
            strokeWidth='1.4'
            strokeDasharray='4 6'
            markerEnd={`url(#${arrowId})`}
            className='animate-quiz-dash motion-reduce:animate-none'
          />
          <text
            x={connector.labelX}
            y={connector.labelY}
            textAnchor={connector.anchor}
            className='fill-mono-comment hidden font-mono text-[10px] font-semibold sm:block'
          >
            {connector.id}
          </text>
        </g>
      ))}

      {STAGES.map(stage => (
        <g key={stage.name}>
          {'highlight' in stage && stage.highlight && (
            <rect
              x={stage.x - 4}
              y={stage.y - 4}
              width='140'
              height='60'
              rx='17'
              fill='none'
              stroke={stage.color}
              strokeOpacity='0.22'
              strokeWidth='6'
            />
          )}
          <rect
            x={stage.x}
            y={stage.y}
            width='132'
            height='52'
            rx='14'
            fill={stage.color}
            fillOpacity='0.1'
            stroke={stage.color}
            strokeOpacity='0.62'
            strokeWidth='1.5'
          />
          <circle cx={stage.x + 18} cy={stage.y + 26} r='4' fill={stage.color} />
          <text
            x={stage.x + 32}
            y={stage.y + 32}
            className='fill-mono-fg font-mono text-[15px] font-semibold'
          >
            {stage.name}
          </text>
          <text
            x={stage.x + 120}
            y={stage.y + 18}
            textAnchor='end'
            className='fill-mono-comment font-mono text-[9px] font-semibold'
          >
            {stage.index}
          </text>
        </g>
      ))}

      <circle
        cx='196'
        cy='292'
        r='3'
        fill='var(--color-mono-cyan)'
        fillOpacity='0.45'
      />
      <circle
        cx='530'
        cy='120'
        r='2.5'
        fill='var(--color-mono-purple)'
        fillOpacity='0.5'
      />
      <circle
        cx='42'
        cy='286'
        r='2'
        fill='var(--color-mono-yellow)'
        fillOpacity='0.45'
      />
    </svg>
  );
};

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
  </svg>
);
