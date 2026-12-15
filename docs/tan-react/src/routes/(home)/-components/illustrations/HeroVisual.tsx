import type { FC } from '#types';

import { SvgArrowMarker, SvgDotPattern, useSvgId } from './shared';

export const HeroVisual: FC<{ ariaLabel: string }> = ({ ariaLabel }) => {
  const uid = useSvgId('hero');
  const gridId = `${uid}-grid`;
  const arrowId = `${uid}-arrow`;
  const accentArrowId = `${uid}-arrow-accent`;
  const glowId = `${uid}-glow`;

  return (
    <svg
      viewBox='0 0 560 400'
      role='img'
      aria-label={ariaLabel}
      className='h-auto w-full'
    >
      <defs>
        <SvgDotPattern id={gridId} />
        <SvgArrowMarker id={arrowId} />
        <SvgArrowMarker id={accentArrowId} color='var(--color-mono-orange-light)' />
        <radialGradient id={glowId} cx='82%' cy='8%' r='75%'>
          <stop
            offset='0%'
            stopColor='var(--color-mono-orange-light)'
            stopOpacity='0.14'
          />
          <stop offset='100%' stopColor='var(--color-mono-bg)' stopOpacity='0' />
        </radialGradient>
      </defs>

      <rect
        width='560'
        height='400'
        rx='20'
        fill='var(--color-mono-bg)'
        fillOpacity='0.35'
      />
      <rect width='560' height='400' rx='20' fill={`url(#${gridId})`} />
      <rect width='560' height='400' rx='20' fill={`url(#${glowId})`} />

      {/* Contract */}
      <g>
        <rect
          x='28'
          y='42'
          width='160'
          height='142'
          rx='16'
          fill='var(--color-mono-panel)'
          stroke='var(--color-mono-green)'
          strokeOpacity='0.5'
          strokeWidth='1.5'
        />
        <circle cx='40' cy='66' r='3.5' fill='var(--color-mono-green)' />
        <text
          x='50'
          y='70'
          className='fill-mono-green font-mono text-[12px] font-bold'
        >
          contract
        </text>
        <line x1='46' y1='86' x2='170' y2='86' stroke='var(--color-mono-line)' />
        <line
          x1='46'
          y1='102'
          x2='128'
          y2='102'
          stroke='var(--color-mono-comment)'
          strokeOpacity='0.6'
          strokeWidth='2'
          strokeLinecap='round'
        />
        <line
          x1='46'
          y1='116'
          x2='158'
          y2='116'
          stroke='var(--color-mono-comment)'
          strokeOpacity='0.45'
          strokeWidth='2'
          strokeLinecap='round'
        />
        <line
          x1='46'
          y1='130'
          x2='104'
          y2='130'
          stroke='var(--color-mono-comment)'
          strokeOpacity='0.45'
          strokeWidth='2'
          strokeLinecap='round'
        />
        <line
          x1='46'
          y1='144'
          x2='140'
          y2='144'
          stroke='var(--color-mono-comment)'
          strokeOpacity='0.45'
          strokeWidth='2'
          strokeLinecap='round'
        />
        <rect
          x='46'
          y='156'
          width='64'
          height='20'
          rx='10'
          fill='var(--color-mono-orange-light)'
          fillOpacity='0.12'
          stroke='var(--color-mono-orange-light)'
          strokeOpacity='0.5'
        />
        <text
          x='78'
          y='170'
          textAnchor='middle'
          className='fill-mono-orange-light font-mono text-[9px] font-semibold'
        >
          types
        </text>
      </g>

      <path
        d='M 192 112 H 214'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='1.6'
        markerEnd={`url(#${accentArrowId})`}
      />

      {/* Machine */}
      <g>
        <rect
          x='220'
          y='30'
          width='312'
          height='258'
          rx='20'
          fill='var(--color-mono-panel)'
          fillOpacity='0.45'
          stroke='var(--color-mono-line)'
          strokeDasharray='5 6'
        />
        <text
          x='238'
          y='54'
          className='fill-mono-orange-light font-mono text-[10px] font-bold tracking-[0.18em] uppercase'
        >
          machine
        </text>

        {/* idle -> loading */}
        <path
          d='M 342 93 C 372 93 404 100 430 130'
          fill='none'
          stroke='var(--color-mono-orange-light)'
          strokeOpacity='0.85'
          strokeWidth='1.5'
          markerEnd={`url(#${accentArrowId})`}
        />
        <text
          x='386'
          y='80'
          textAnchor='middle'
          className='fill-mono-orange-light font-mono text-[8px] font-semibold tracking-[0.12em]'
        >
          START
        </text>

        {/* loading -> success */}
        <path
          d='M 452 170 C 452 194 420 212 400 212'
          fill='none'
          stroke='var(--color-mono-comment)'
          strokeOpacity='0.75'
          strokeWidth='1.4'
          markerEnd={`url(#${arrowId})`}
        />
        <text
          x='488'
          y='196'
          textAnchor='middle'
          className='fill-mono-comment font-mono text-[8px] font-semibold tracking-[0.1em]'
        >
          RESOLVE
        </text>

        {/* loading -> error */}
        <path
          d='M 398 151 C 372 153 344 170 316 190'
          fill='none'
          stroke='var(--color-mono-comment)'
          strokeOpacity='0.75'
          strokeWidth='1.4'
          markerEnd={`url(#${arrowId})`}
        />
        <text
          x='372'
          y='143'
          textAnchor='middle'
          className='fill-mono-comment font-mono text-[8px] font-semibold'
        >
          FAIL
        </text>

        {/* error -> idle */}
        <path
          d='M 284 192 C 272 168 274 134 292 114'
          fill='none'
          stroke='var(--color-mono-comment)'
          strokeOpacity='0.75'
          strokeWidth='1.4'
          markerEnd={`url(#${arrowId})`}
        />
        <text
          x='248'
          y='150'
          textAnchor='middle'
          className='fill-mono-comment font-mono text-[8px] font-semibold'
        >
          RETRY
        </text>

        <g>
          <rect
            x='246'
            y='74'
            width='96'
            height='38'
            rx='12'
            fill='var(--color-mono-cyan)'
            fillOpacity='0.12'
            stroke='var(--color-mono-cyan)'
            strokeOpacity='0.65'
            strokeWidth='1.4'
          />
          <text
            x='294'
            y='98'
            textAnchor='middle'
            className='fill-mono-fg font-mono text-[12px] font-semibold'
          >
            idle
          </text>
        </g>
        <g>
          <rect
            x='398'
            y='132'
            width='108'
            height='38'
            rx='12'
            fill='var(--color-mono-yellow)'
            fillOpacity='0.12'
            stroke='var(--color-mono-yellow)'
            strokeOpacity='0.65'
            strokeWidth='1.4'
          />
          <text
            x='452'
            y='156'
            textAnchor='middle'
            className='fill-mono-fg font-mono text-[12px] font-semibold'
          >
            loading
          </text>
        </g>
        <g>
          <rect
            x='342'
            y='212'
            width='112'
            height='38'
            rx='12'
            fill='var(--color-mono-green)'
            fillOpacity='0.12'
            stroke='var(--color-mono-green)'
            strokeOpacity='0.65'
            strokeWidth='1.4'
          />
          <text
            x='398'
            y='236'
            textAnchor='middle'
            className='fill-mono-fg font-mono text-[12px] font-semibold'
          >
            success
          </text>
        </g>
        <g>
          <rect
            x='238'
            y='192'
            width='92'
            height='38'
            rx='12'
            fill='var(--color-mono-red)'
            fillOpacity='0.12'
            stroke='var(--color-mono-red)'
            strokeOpacity='0.65'
            strokeWidth='1.4'
          />
          <text
            x='284'
            y='216'
            textAnchor='middle'
            className='fill-mono-fg font-mono text-[12px] font-semibold'
          >
            error
          </text>
        </g>
      </g>

      <path
        d='M 376 288 V 311'
        fill='none'
        stroke='var(--color-mono-orange-light)'
        strokeWidth='1.5'
        markerEnd={`url(#${accentArrowId})`}
      />

      {/* Interpreter */}
      <g>
        <rect
          x='28'
          y='314'
          width='504'
          height='54'
          rx='16'
          fill='var(--color-mono-bg)'
          fillOpacity='0.7'
          stroke='var(--color-mono-orange-light)'
          strokeOpacity='0.45'
          strokeWidth='1.4'
        />
        <circle
          cx='58'
          cy='341'
          r='15'
          fill='var(--color-mono-orange-light)'
          fillOpacity='0.12'
          stroke='var(--color-mono-orange-light)'
          strokeOpacity='0.55'
          strokeWidth='1.4'
        />
        <path
          d='M 54 334 L 66 341 L 54 348 Z'
          fill='var(--color-mono-orange-light)'
        />
        <text
          x='84'
          y='338'
          className='fill-mono-fg font-mono text-[12px] font-semibold'
        >
          interpret(machine)
        </text>
        <text x='84' y='354' className='fill-mono-comment font-mono text-[9px]'>
          service · context · timers · actors
        </text>
        <rect
          x='408'
          y='328'
          width='104'
          height='26'
          rx='13'
          fill='var(--color-mono-green)'
          fillOpacity='0.1'
          stroke='var(--color-mono-green)'
          strokeOpacity='0.5'
        />
        <circle
          cx='422'
          cy='341'
          r='3.5'
          fill='var(--color-mono-green)'
          className='motion-safe:animate-pulse'
        />
        <text
          x='432'
          y='345'
          className='fill-mono-green font-mono text-[10px] font-bold'
        >
          running
        </text>
      </g>

      {/* Decorative accents */}
      <circle
        cx='196'
        cy='36'
        r='3'
        fill='var(--color-mono-cyan)'
        fillOpacity='0.45'
      />
      <circle
        cx='518'
        cy='300'
        r='2.5'
        fill='var(--color-mono-purple)'
        fillOpacity='0.5'
      />
      <circle
        cx='24'
        cy='204'
        r='2'
        fill='var(--color-mono-yellow)'
        fillOpacity='0.45'
      />
    </svg>
  );
};
