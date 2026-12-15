import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { cn } from 'cn';
import { useEffect, useState } from 'react';

import { translate } from '#/routes/(home)/-i18n/home.i18n';
import { useLocale } from '#locale';
import type { FC } from '#types';

import { NODES, RING_RADIUS } from '../../-data';
import { nodePosition } from '../../-helpers';

const RING_VERTICES = [
  { x: 50, y: 50 - RING_RADIUS },
  { x: 50 + RING_RADIUS, y: 50 },
  { x: 50, y: 50 + RING_RADIUS },
  { x: 50 - RING_RADIUS, y: 50 },
] as const;

/**
 * Distance along each side where the ring stops, leaving a small gap before
 * the state circle. The circles visually close the removed square corners.
 */
const RING_TRIM = 12;

const RING_PATH = RING_VERTICES.map((start, index) => {
  const end = RING_VERTICES[(index + 1) % RING_VERTICES.length];
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const x1 = start.x + ux * RING_TRIM;
  const y1 = start.y + uy * RING_TRIM;
  const x2 = end.x - ux * RING_TRIM;
  const y2 = end.y - uy * RING_TRIM;
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}).join(' ');

const Signal: FC<{ cannotRetry: boolean }> = ({ cannotRetry }) => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const [wiggle, setWiggle] = useState(false);
  const { Locale: LocaleC } = useLocale();

  useEffect(() => {
    if (!cannotRetry) setWiggle(false);
  }, [cannotRetry]);

  service.provide(({ action }) => ({
    actions: { signal: action(() => setWiggle(true)) },
  }));

  return (
    <LocaleC>
      {locale =>
        cannotRetry && (
          <span
            className={cn(
              'text-2xs font-mono font-thin text-yellow-300 underline underline-offset-2',
              wiggle && 'motion-safe:animate-wiggle',
            )}
          >
            {translate('playground.retryGuarded').to(locale)}
          </span>
        )
      }
    </LocaleC>
  );
};

export const StateRing: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <div className='border-mono-line bg-mono-bg/40 relative mx-auto aspect-square w-full max-w-80 rounded-xl border p-2 md:max-w-100 lg:max-w-80 xl:max-w-96'>
          <svg
            className='absolute inset-0 h-full w-full'
            viewBox='0 0 100 100'
            aria-hidden='true'
          >
            <path
              d={RING_PATH}
              fill='none'
              stroke='var(--color-mono-line)'
              strokeWidth='1'
              strokeLinecap='round'
            />
          </svg>

          {/* Dashed ring flows only while the delayed RESOLVE timer is pending. */}
          <hooks.Wrapper selector={({ value }) => value === 'loading'}>
            {loading =>
              loading && (
                <svg
                  className='absolute inset-0 h-full w-full'
                  viewBox='0 0 100 100'
                  aria-hidden='true'
                >
                  <path
                    d={RING_PATH}
                    fill='none'
                    stroke='var(--color-mono-yellow)'
                    strokeWidth='1.5'
                    strokeDasharray='3 9'
                    strokeLinecap='round'
                    className='motion-safe:animate-ring-dash'
                  />
                </svg>
              )
            }
          </hooks.Wrapper>

          {NODES.map((node, index) => (
            <hooks.Wrapper
              key={node.name}
              selector={({ value }) => value === node.name}
            >
              {active => (
                <div
                  style={nodePosition(index)}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'absolute flex size-14 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-0 rounded-full border text-center shadow-md shadow-black/40 transition sm:size-16',
                    active
                      ? cn(
                          'z-10',
                          node.border,
                          // Pulse only while work is in flight; idle/success/error
                          // keep a static highlight.
                          node.name === 'loading' && 'glow-pulse',
                        )
                      : 'border-mono-line bg-mono-bg/70',
                  )}
                >
                  <span
                    className={cn(
                      'font-mono text-2xs font-bold sm:text-xs',
                      active ? node.cls : 'text-mono-comment',
                    )}
                  >
                    {node.name}
                  </span>
                </div>
              )}
            </hooks.Wrapper>
          ))}

          <hooks.Wrapper
            selector={({ value, tags, status, context: { attempts } }) => ({
              value,
              tags,
              status,
              attempts,
              cannotRetry: attempts >= 3,
            })}
          >
            {({ value, tags, status, attempts, cannotRetry }) => {
              const activeNode = NODES.find(node => node.name === value);

              return (
                <div className='absolute inset-0 flex flex-col items-center justify-center px-9 text-center sm:px-11'>
                  <span className='text-mono-comment text-3xs font-mono font-bold tracking-widest uppercase'>
                    {translate('playground.currentState').to(locale)}
                  </span>
                  <span
                    className={cn(
                      'mt-0.5 font-mono text-base font-bold sm:text-lg',
                      activeNode?.cls ?? 'text-mono-fg',
                    )}
                  >
                    {String(value)}
                  </span>
                  <span className='mt-1 flex flex-wrap justify-center gap-1'>
                    {tags.map(tag => (
                      <span
                        key={tag}
                        className='border-mono-line text-mono-dim text-3xs rounded-full border px-1 font-mono'
                      >
                        #{tag}
                      </span>
                    ))}
                  </span>
                  <span className='text-mono-dim mt-1 font-mono text-xs'>
                    {translate('playground.attempts').to(locale)}{' '}
                    <span
                      className={cn(
                        'font-bold',
                        cannotRetry ? 'text-red-300' : 'text-mono-purple',
                      )}
                    >
                      {attempts}
                    </span>{' '}
                    / 3
                  </span>
                  <span className='text-mono-comment text-3xs mt-0.5 font-mono'>
                    {translate('playground.statusInline').to(locale)}{' '}
                    <span className='text-mono-cyan'>{String(status)}</span>
                  </span>
                  <Signal cannotRetry={cannotRetry} />
                </div>
              );
            }}
          </hooks.Wrapper>
        </div>
      )}
    </LocaleC>
  );
};
