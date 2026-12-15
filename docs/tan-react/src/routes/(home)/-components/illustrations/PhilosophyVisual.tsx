import type { FC } from '#types';

import { SvgArrowMarker, SvgDotPattern, useSvgId } from './shared';

type PhilosophyKind = 'defines' | 'names' | 'contract';

const NAME_ROWS = [
  {
    y: 42,
    token: '"fetch"',
    implementation: 'action',
    color: 'var(--color-mono-yellow)',
  },
  {
    y: 76,
    token: '"can"',
    implementation: 'guard',
    color: 'var(--color-mono-cyan)',
  },
  {
    y: 110,
    token: '"after"',
    implementation: 'delay',
    color: 'var(--color-mono-purple)',
  },
] as const;

const CONTRACT_BRANCHES = [
  { label: 'context', x: 8, y: 34, color: 'var(--color-mono-green)' },
  { label: 'events', x: 234, y: 34, color: 'var(--color-mono-cyan)' },
  { label: 'tags', x: 8, y: 90, color: 'var(--color-mono-purple)' },
  { label: 'paths', x: 234, y: 90, color: 'var(--color-mono-yellow)' },
] as const;

export const PhilosophyVisual: FC<{ kind: PhilosophyKind; ariaLabel: string }> = ({
  kind,
  ariaLabel,
}) => {
  const uid = useSvgId(`philosophy-${kind}`);
  const gridId = `${uid}-grid`;
  const arrowId = `${uid}-arrow`;
  const accentArrowId = `${uid}-arrow-accent`;

  return (
    <svg
      viewBox='0 0 320 150'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <SvgDotPattern id={gridId} />
        <SvgArrowMarker id={arrowId} />
        <SvgArrowMarker id={accentArrowId} color='var(--color-mono-orange-light)' />
      </defs>

      <rect width='320' height='150' fill={`url(#${gridId})`} />

      {kind === 'defines' && (
        <>
          <rect
            x='14'
            y='22'
            width='188'
            height='106'
            rx='16'
            fill='var(--color-mono-panel)'
            fillOpacity='0.6'
            stroke='var(--color-mono-line)'
            strokeDasharray='5 5'
          />
          <text
            x='28'
            y='44'
            className='fill-mono-comment font-mono text-[9px] font-semibold tracking-[0.14em] uppercase'
          >
            machine
          </text>

          <path
            d='M 100 85 H 128'
            fill='none'
            stroke='var(--color-mono-orange-light)'
            strokeWidth='1.5'
            markerEnd={`url(#${accentArrowId})`}
          />
          <text
            x='115'
            y='74'
            textAnchor='middle'
            className='fill-mono-orange-light font-mono text-[8px] font-semibold'
          >
            event
          </text>

          <g>
            <rect
              x='28'
              y='70'
              width='70'
              height='30'
              rx='9'
              fill='var(--color-mono-cyan)'
              fillOpacity='0.12'
              stroke='var(--color-mono-cyan)'
              strokeOpacity='0.6'
            />
            <text
              x='63'
              y='89'
              textAnchor='middle'
              className='fill-mono-fg font-mono text-[11px] font-semibold'
            >
              idle
            </text>
          </g>
          <g>
            <rect
              x='130'
              y='70'
              width='64'
              height='30'
              rx='9'
              fill='var(--color-mono-green)'
              fillOpacity='0.12'
              stroke='var(--color-mono-green)'
              strokeOpacity='0.6'
            />
            <text
              x='162'
              y='89'
              textAnchor='middle'
              className='fill-mono-fg font-mono text-[11px] font-semibold'
            >
              active
            </text>
          </g>

          <path
            d='M 202 85 H 224'
            fill='none'
            stroke='var(--color-mono-comment)'
            strokeWidth='1.2'
            strokeDasharray='3 4'
            markerEnd={`url(#${arrowId})`}
          />
          <circle
            cx='252'
            cy='85'
            r='26'
            fill='var(--color-mono-orange-light)'
            fillOpacity='0.08'
            stroke='var(--color-mono-orange-light)'
            strokeOpacity='0.55'
            strokeWidth='1.4'
            strokeDasharray='4 5'
          />
          <circle
            cx='252'
            cy='85'
            r='18'
            fill='var(--color-mono-panel)'
            stroke='var(--color-mono-line)'
          />
          <path
            d='M 247 76 L 263 85 L 247 94 Z'
            fill='var(--color-mono-orange-light)'
          />
          <text
            x='252'
            y='132'
            textAnchor='middle'
            className='fill-mono-comment font-mono text-[9px] font-semibold'
          >
            interpret
          </text>
        </>
      )}

      {kind === 'names' && (
        <>
          <text
            x='16'
            y='30'
            className='fill-mono-comment font-mono text-[9px] font-semibold tracking-[0.14em] uppercase'
          >
            config
          </text>
          <text
            x='216'
            y='30'
            className='fill-mono-comment font-mono text-[9px] font-semibold tracking-[0.14em] uppercase'
          >
            impl
          </text>

          {NAME_ROWS.map(row => (
            <g key={row.implementation}>
              <rect
                x='16'
                y={row.y}
                width='86'
                height='28'
                rx='9'
                fill={row.color}
                fillOpacity='0.1'
                stroke={row.color}
                strokeOpacity='0.55'
              />
              <text
                x='59'
                y={row.y + 19}
                textAnchor='middle'
                className='font-mono text-[10px] font-semibold'
                style={{ fill: row.color }}
              >
                {row.token}
              </text>

              <path
                d={`M 104 ${row.y + 14} H 206`}
                fill='none'
                stroke='var(--color-mono-comment)'
                strokeOpacity='0.65'
                strokeWidth='1.2'
                strokeDasharray='3 4'
                markerEnd={`url(#${arrowId})`}
              />

              <rect
                x='212'
                y={row.y}
                width='92'
                height='28'
                rx='9'
                fill='var(--color-mono-panel)'
                stroke={row.color}
                strokeOpacity='0.55'
              />
              <circle cx='226' cy={row.y + 14} r='3' fill={row.color} />
              <text
                x='262'
                y={row.y + 19}
                textAnchor='middle'
                className='font-mono text-[10px] font-semibold'
                style={{ fill: row.color }}
              >
                {row.implementation}
              </text>
            </g>
          ))}
        </>
      )}

      {kind === 'contract' && (
        <>
          {CONTRACT_BRANCHES.map(branch => {
            const isTop = branch.y < 70;
            const isLeft = branch.x < 100;
            const fromX = isLeft ? 112 : 208;
            const fromY = isTop ? 58 : 92;
            const toX = isLeft ? branch.x + 78 : branch.x;
            const toY = branch.y + 11;
            return (
              <g key={branch.label}>
                <line
                  x1={fromX}
                  y1={fromY}
                  x2={toX}
                  y2={toY}
                  stroke={branch.color}
                  strokeOpacity='0.5'
                  strokeWidth='1.2'
                  strokeDasharray='3 4'
                />
                <rect
                  x={branch.x}
                  y={branch.y}
                  width='78'
                  height='22'
                  rx='8'
                  fill={branch.color}
                  fillOpacity='0.1'
                  stroke={branch.color}
                  strokeOpacity='0.55'
                />
                <text
                  x={branch.x + 39}
                  y={branch.y + 15}
                  textAnchor='middle'
                  className='font-mono text-[9px] font-semibold'
                  style={{ fill: branch.color }}
                >
                  {branch.label}
                </text>
              </g>
            );
          })}

          <rect
            x='112'
            y='20'
            width='96'
            height='110'
            rx='14'
            fill='var(--color-mono-orange-light)'
            fillOpacity='0.08'
            stroke='var(--color-mono-orange-light)'
            strokeOpacity='0.55'
            strokeWidth='1.4'
          />
          <text
            x='160'
            y='40'
            textAnchor='middle'
            className='fill-mono-orange-light font-mono text-[10px] font-bold'
          >
            contract
          </text>
          <line
            x1='124'
            y1='48'
            x2='196'
            y2='48'
            stroke='var(--color-mono-orange-light)'
            strokeOpacity='0.3'
          />
          <line
            x1='126'
            y1='61'
            x2='190'
            y2='61'
            stroke='var(--color-mono-comment)'
            strokeOpacity='0.5'
            strokeWidth='2'
            strokeLinecap='round'
          />
          <line
            x1='126'
            y1='73'
            x2='176'
            y2='73'
            stroke='var(--color-mono-comment)'
            strokeOpacity='0.4'
            strokeWidth='2'
            strokeLinecap='round'
          />
          <line
            x1='126'
            y1='85'
            x2='184'
            y2='85'
            stroke='var(--color-mono-comment)'
            strokeOpacity='0.4'
            strokeWidth='2'
            strokeLinecap='round'
          />
          <circle
            cx='160'
            cy='106'
            r='11'
            fill='var(--color-mono-green)'
            fillOpacity='0.12'
            stroke='var(--color-mono-green)'
            strokeOpacity='0.6'
          />
          <path
            d='M 155 106 L 159 110 L 166 102'
            fill='none'
            stroke='var(--color-mono-green)'
            strokeWidth='1.6'
            strokeLinecap='round'
            strokeLinejoin='round'
          />
        </>
      )}
    </svg>
  );
};
