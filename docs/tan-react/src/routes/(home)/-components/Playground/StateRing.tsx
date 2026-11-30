import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { useRouteContext } from '@tanstack/react-router';
import { cn } from 'cn';
import { NODES, RING_RADIUS } from '../../-data';
import { nodePosition } from '../helpers';

export const StateRing: FC = () => {
  const service = useRouteContext({ from: '__root__', select: s => s.docsService });
  const hooks = useService(service);

  return (
    <div className='border-mono-line bg-mono-bg/40 relative mx-auto aspect-square w-full max-w-sm rounded-2xl border p-4 sm:max-w-md'>
      <svg
        className='absolute inset-0 h-full w-full'
        viewBox='0 0 100 100'
        aria-hidden='true'
      >
        <circle
          cx='50'
          cy='50'
          r={RING_RADIUS}
          fill='none'
          stroke='var(--color-mono-line)'
          strokeWidth='1'
        />
      </svg>

      {/* Dashed ring spins only while the delayed RESOLVE timer is pending. */}
      <hooks.Wrapper selector={({ value }) => value === 'loading'}>
        {loading =>
          loading && (
            <svg
              className='absolute inset-0 h-full w-full animate-[spin_3s_linear_infinite]'
              viewBox='0 0 100 100'
              aria-hidden='true'
            >
              <circle
                cx='50'
                cy='50'
                r={RING_RADIUS}
                fill='none'
                stroke='var(--color-mono-yellow)'
                strokeWidth='1.5'
                strokeDasharray='3 9'
                strokeLinecap='round'
              />
            </svg>
          )
        }
      </hooks.Wrapper>

      {NODES.map((node, index) => (
        <hooks.Wrapper key={node.name} selector={({ value }) => value === node.name}>
          {active => (
            <div
              style={nodePosition(index)}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'absolute flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center gap-0.5 rounded-full border text-center shadow-lg shadow-black/40 transition-all sm:h-24 sm:w-24',
                active
                  ? cn('glow-pulse z-10', node.border)
                  : 'border-mono-line bg-mono-bg/70 opacity-60',
              )}
            >
              <span
                className={cn(
                  'font-mono text-xs font-bold sm:text-sm',
                  active ? node.cls : 'text-mono-comment',
                )}
              >
                {node.name}
              </span>
              <span
                className={cn(
                  'font-mono text-[9px]',
                  active ? 'text-mono-fg' : 'text-mono-comment/70',
                )}
              >
                #{node.tag}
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
        })}
      >
        {({ value, tags, status, attempts }) => {
          const activeNode = NODES.find(node => node.name === value);

          return (
            <div className='absolute inset-0 flex flex-col items-center justify-center px-14 text-center sm:px-20'>
              <span className='text-mono-comment font-mono text-[10px] font-bold tracking-widest uppercase'>
                current state
              </span>
              <span
                className={cn(
                  'mt-1 font-mono text-xl font-bold sm:text-2xl',
                  activeNode?.cls ?? 'text-mono-fg',
                )}
              >
                {String(value)}
              </span>
              <span className='mt-2 flex flex-wrap justify-center gap-1'>
                {tags.map(tag => (
                  <span
                    key={tag}
                    className='border-mono-line text-mono-dim rounded-full border px-1.5 font-mono text-[9px]'
                  >
                    #{tag}
                  </span>
                ))}
              </span>
              <span className='text-mono-dim mt-2 font-mono text-[10px]'>
                attempts{' '}
                <span className='text-mono-purple font-bold'>{attempts}</span> / 3
              </span>
              <span className='text-mono-comment mt-1 font-mono text-[10px]'>
                status <span className='text-mono-cyan'>{String(status)}</span>
              </span>
            </div>
          );
        }}
      </hooks.Wrapper>
    </div>
  );
};
