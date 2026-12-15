import type { FC } from '#types';

import { FAMILY } from '../../-data';
import { LayerGlyphMark } from './RoadmapVisuals';
import { SvgArrowMarker, SvgDotPattern, useSvgId } from './shared';

const HREFS = new Map<string, string | undefined>(
  FAMILY.map(pkg => [pkg.id, pkg.href] as const),
);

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

const PREFIX = '@bemedev/';

const splitName = (name: string) =>
  name.startsWith(PREFIX)
    ? { prefix: PREFIX, suffix: name.slice(PREFIX.length) }
    : { prefix: '', suffix: name };

const BANDS = [
  { id: 'tooling', y: 16, height: 166, labelY: 42, color: C.cyan },
  { id: 'core', y: 235, height: 150, labelY: 261, color: C.orangeLight },
  { id: 'foundation', y: 448, height: 150, labelY: 474, color: C.green },
] as const;

const NODES = [
  {
    id: 'cli',
    name: '@bemedev/app-cli',
    x: 28,
    y: 58,
    width: 156,
    height: 64,
    color: C.cyan,
  },
  {
    id: 'valibot',
    name: '@bemedev/app-valibot',
    x: 200,
    y: 58,
    width: 156,
    height: 64,
    color: C.cyan,
  },
  {
    id: 'reactjs',
    name: '@bemedev/app-reactjs',
    x: 372,
    y: 58,
    width: 156,
    height: 64,
    color: C.cyan,
  },
  {
    id: 'solidjs',
    name: '@bemedev/app-solidjs',
    x: 544,
    y: 58,
    width: 156,
    height: 64,
    color: C.cyan,
  },
  {
    id: 'vitest',
    name: '@bemedev/app-vitest',
    x: 716,
    y: 58,
    width: 156,
    height: 64,
    color: C.cyan,
  },
  {
    id: 'options',
    name: '@bemedev/app-options',
    x: 170,
    y: 276,
    width: 190,
    height: 64,
    color: C.orangeLight,
  },
  {
    id: 'app',
    name: '@bemedev/app',
    x: 430,
    y: 276,
    width: 190,
    height: 64,
    color: C.orangeLight,
  },
  {
    id: 'utils',
    name: '@bemedev/app-utils-bemedev',
    x: 50,
    y: 488,
    width: 190,
    height: 64,
    color: C.green,
    internal: true,
  },
  {
    id: 'contract',
    name: '@bemedev/app-contract',
    x: 355,
    y: 488,
    width: 190,
    height: 64,
    color: C.green,
  },
  {
    id: 'interval3',
    name: '@bemedev/interval3',
    x: 660,
    y: 488,
    width: 190,
    height: 64,
    color: C.green,
    internal: true,
  },
] as const;

export interface FamilyDiagramLabels {
  layers: { foundation: string; core: string; tooling: string };
  relations: {
    bundled: string;
    types: string;
    options: string;
    attach: string;
    interval: string;
    contract: string;
    runtime: string;
  };
  internal: string;
}

export const FamilyDiagram: FC<{
  ariaLabel: string;
  labels: FamilyDiagramLabels;
}> = ({ ariaLabel, labels }) => {
  const uid = useSvgId('family');
  const gridId = `${uid}-grid`;
  const greenArrowId = `${uid}-green-arrow`;
  const orangeArrowId = `${uid}-orange-arrow`;
  const cyanArrowId = `${uid}-cyan-arrow`;

  return (
    <svg
      viewBox='0 0 900 620'
      width='900'
      height='620'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <SvgDotPattern id={gridId} color={C.line} />
        <SvgArrowMarker id={greenArrowId} color={C.green} />
        <SvgArrowMarker id={orangeArrowId} color={C.orangeLight} />
        <SvgArrowMarker id={cyanArrowId} color={C.cyan} />
      </defs>

      <rect width='900' height='620' rx='20' fill={C.bg} fillOpacity='0.55' />
      <rect width='900' height='620' rx='20' fill={`url(#${gridId})`} />

      {/* Layer bands */}
      {BANDS.map(band => (
        <g key={band.id}>
          <rect
            x='16'
            y={band.y}
            width='868'
            height={band.height}
            rx='18'
            fill={band.color}
            fillOpacity='0.07'
            stroke={band.color}
            strokeOpacity='0.35'
            strokeWidth='1.2'
          />
          <rect
            x='28'
            y={band.y + 14}
            width='3'
            height={band.height - 28}
            rx='1.5'
            fill={band.color}
            fillOpacity='0.75'
          />
          <svg
            x='42'
            y={band.labelY - 14}
            width='18'
            height='18'
            viewBox='0 0 24 24'
            fill='none'
            stroke={band.color}
            strokeWidth='1.7'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <LayerGlyphMark layer={band.id} />
          </svg>
          <text
            x='68'
            y={band.labelY}
            fill={band.color}
            className='font-mono text-[13px] font-bold tracking-[0.14em] uppercase'
          >
            {labels.layers[band.id]}
          </text>
        </g>
      ))}

      {/* Direct dependencies */}
      <g fill='none' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round'>
        {/* utils -> contract */}
        <path
          d='M 240 520 H 353'
          stroke={C.green}
          markerEnd={`url(#${greenArrowId})`}
        />
        {/* contract -> options */}
        <path
          d='M 375 488 C 365 425 265 420 265 342'
          stroke={C.orangeLight}
          markerEnd={`url(#${orangeArrowId})`}
        />
        {/* contract -> app */}
        <path
          d='M 470 488 V 342'
          stroke={C.orangeLight}
          markerEnd={`url(#${orangeArrowId})`}
        />
        {/* options -> app */}
        <path
          d='M 360 308 H 428'
          stroke={C.orangeLight}
          markerEnd={`url(#${orangeArrowId})`}
        />
        {/* interval3 -> app */}
        <path
          d='M 700 488 C 700 420 590 415 590 342'
          stroke={C.green}
          markerEnd={`url(#${greenArrowId})`}
        />
      </g>

      {/* Tooling buses: cli + valibot -> contract, bindings + tests -> app */}
      <g
        fill='none'
        stroke={C.cyan}
        strokeWidth='1.7'
        strokeDasharray='5 5'
        strokeLinecap='round'
        strokeLinejoin='round'
        className='animate-quiz-dash motion-reduce:animate-none'
      >
        <path
          d='M 106 122 V 190 Q 106 200 116 200 H 390 Q 400 200 400 210 V 486'
          markerEnd={`url(#${cyanArrowId})`}
        />
        <path d='M 278 122 V 200' />
        <path d='M 450 122 V 200' />
        <path d='M 622 122 V 200' />
        <path d='M 794 122 V 200' />
        <path d='M 450 200 H 794' />
        <path d='M 525 200 V 274' markerEnd={`url(#${cyanArrowId})`} />
      </g>
      <g fill={C.cyan}>
        <circle cx='278' cy='200' r='3.5' />
        <circle cx='525' cy='200' r='3.5' />
        <circle cx='622' cy='200' r='3.5' />
      </g>

      {/* Package nodes */}
      {NODES.map(node => {
        const { prefix, suffix } = splitName(node.name);
        const isApp = node.id === 'app';

        return (
          <a
            key={node.id}
            href={HREFS.get(node.id)}
            target='_blank'
            rel='noreferrer'
            aria-label={node.name}
            className='group cursor-pointer outline-none'
          >
            <g className='origin-center transition-transform duration-200 ease-out transform-fill group-hover:scale-110 group-focus-visible:scale-110'>
              {isApp && (
                <rect
                  x={node.x - 5}
                  y={node.y - 5}
                  width={node.width + 10}
                  height={node.height + 10}
                  rx='18'
                  fill='none'
                  stroke={node.color}
                  strokeOpacity='0.25'
                  strokeWidth='6'
                />
              )}
              <rect
                x={node.x}
                y={node.y}
                width={node.width}
                height={node.height}
                rx='13'
                fill={isApp ? C.raise : C.panel}
                stroke={node.color}
                strokeOpacity={isApp ? '1' : '0.75'}
                strokeWidth={isApp ? '2' : '1.5'}
              />
              <rect
                x={node.x + 1.5}
                y={node.y + 1.5}
                width={node.width - 3}
                height={node.height - 3}
                rx='12'
                fill={node.color}
                fillOpacity='0.22'
                pointerEvents='none'
                className='origin-top scale-y-0 transition-transform duration-300 ease-out transform-fill group-hover:scale-y-100 group-focus-visible:scale-y-100'
              />
              <rect
                x={node.x}
                y={node.y + 12}
                width='3'
                height={node.height - 24}
                rx='1.5'
                fill={node.color}
              />
              <text
                x={node.x + 14}
                y={node.y + 23}
                fill={C.comment}
                className='font-mono text-[9px]'
              >
                {prefix}
              </text>
              <text
                x={node.x + 14}
                y={node.y + 44}
                fill={node.color}
                className='font-mono text-[12px] font-bold'
              >
                {suffix}
              </text>

              {'internal' in node && node.internal && (
                <>
                  <rect
                    x={node.x + node.width - 62}
                    y={node.y + 10}
                    width='52'
                    height='16'
                    rx='8'
                    fill={C.bg}
                    stroke={C.line}
                  />
                  <text
                    x={node.x + node.width - 36}
                    y={node.y + 21}
                    textAnchor='middle'
                    fill={C.comment}
                    className='font-mono text-[8px]'
                  >
                    {labels.internal}
                  </text>
                </>
              )}

              <path
                d={`M ${node.x + node.width - 24} ${node.y + node.height - 14} L ${node.x + node.width - 14} ${node.y + node.height - 24} M ${node.x + node.width - 20} ${node.y + node.height - 24} H ${node.x + node.width - 14} V ${node.y + node.height - 18}`}
                fill='none'
                stroke={node.color}
                strokeOpacity='0.55'
                strokeWidth='1.5'
                strokeLinecap='round'
                strokeLinejoin='round'
                className='opacity-60 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100'
              />
            </g>
          </a>
        );
      })}

      {/* Relation labels */}
      <g className='font-mono text-[10px] font-semibold' fill={C.comment}>
        <text x='296' y='508' textAnchor='middle'>
          {labels.relations.bundled}
        </text>
        <text x='338' y='414'>
          {labels.relations.options}
        </text>
        <text x='482' y='412'>
          {labels.relations.types}
        </text>
        <text x='395' y='298' textAnchor='middle'>
          {labels.relations.attach}
        </text>
        <text x='716' y='414'>
          {labels.relations.interval}
        </text>
        <text x='388' y='222' textAnchor='end'>
          {labels.relations.contract}
        </text>
        <text x='538' y='222'>
          {labels.relations.runtime}
        </text>
      </g>
    </svg>
  );
};
