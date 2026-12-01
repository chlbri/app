import type { FC } from '#types';
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  Activity,
  ArrowLeft,
  Cable,
  CircleOff,
  Radio,
  RotateCcw,
  TimerOff,
  Wifi,
} from 'lucide-react';
import { MachineFooter, useStartMachine } from '../-components/shared';
import type { NetworkService } from './-service';

type Props = { service: NetworkService };

const SIGNAL = [26, 40, 54, 68, 82, 96];

export const NetworkPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);

  return (
    <>
      <div className='relative overflow-hidden bg-[#071110] text-[#dbfff5]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-20'
          style={{
            backgroundImage:
              'linear-gradient(rgba(102,217,239,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(102,217,239,0.15) 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#6f958f] transition-colors hover:text-[#66d9ef]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <Wrapper selector={s => String(s.value)}>
              {state => (
                <span className='text-2xs rounded-full border border-[#243d3b] bg-[#0c1a19] px-3 py-1 font-mono tracking-widest text-[#8fbdb5] uppercase'>
                  handshake · {state}
                </span>
              )}
            </Wrapper>
          </div>

          <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='font-mono text-xs tracking-[0.3em] text-[#66d9ef] uppercase'>
                // uplink 42
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                Success
                <br />
                or <span className='text-[#66d9ef]'>timeout.</span>
              </h1>
              <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#8fbdb5]'>
                The handshake is a race. Either an event arrives before the deadline,
                or the delayed transition wins. Leaving the state cancels the loser.
              </p>
            </div>
            <Wrapper
              selector={({ value }) => {
                const state = String(value);
                return {
                  online: state === 'online',
                  connecting: state === 'connecting',
                  offline: state === 'offline',
                  error: state === 'error',
                };
              }}
            >
              {({ online, connecting, offline, error }) => (
                <div className='flex items-end gap-1.5 rounded-xl border border-[#243d3b] bg-[#0c1a19] px-4 py-3'>
                  {SIGNAL.map((height, index) => {
                    const active =
                      online ||
                      (connecting && index < 3) ||
                      (!offline && !error && index < 2);
                    return (
                      <span
                        key={index}
                        className={`w-2 rounded-sm transition-all ${
                          active ? 'bg-[#a6e22e]' : 'bg-[#243d3b]'
                        }`}
                        style={{ height: `${height * 0.4}px` }}
                      />
                    );
                  })}
                  <span className='ml-2 font-mono text-xs text-[#8fbdb5]'>
                    {online ? 'excellent' : connecting ? 'searching' : 'none'}
                  </span>
                </div>
              )}
            </Wrapper>
          </header>

          <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]'>
            <div className='relative flex min-h-[27rem] items-center justify-center overflow-hidden rounded-3xl border border-[#243d3b] bg-[#0a1716] p-6'>
              <svg
                aria-hidden='true'
                viewBox='0 0 400 240'
                className='absolute inset-0 h-full w-full'
              >
                <Wrapper selector={s => String(s.value) === 'online'}>
                  {online => (
                    <path
                      d='M70 120 H150 M250 120 H330 M200 60 V100 M200 140 V180'
                      stroke={online ? '#66d9ef' : '#243d3b'}
                      strokeWidth='1.5'
                      strokeDasharray='6 6'
                    />
                  )}
                </Wrapper>
                <Wrapper selector={s => String(s.value) === 'connecting'}>
                  {connecting =>
                    connecting ? (
                      <path
                        d='M70 120 H150'
                        stroke='#e6db74'
                        strokeWidth='2'
                        strokeDasharray='2 6'
                        className='motion-safe:animate-pulse'
                      />
                    ) : null
                  }
                </Wrapper>
              </svg>

              <Wrapper
                selector={({ value }) => {
                  const state = String(value);
                  return {
                    online: state === 'online',
                    connecting: state === 'connecting',
                    offline: state === 'offline',
                  };
                }}
              >
                {({ online, connecting, offline }) =>
                  [
                    { x: '11%', y: '50%', label: 'laptop', on: !offline },
                    {
                      x: '50%',
                      y: '50%',
                      label: 'router',
                      on: online || connecting,
                    },
                    { x: '82%', y: '50%', label: 'edge', on: online },
                    { x: '50%', y: '24%', label: 'dns', on: online },
                    { x: '50%', y: '75%', label: 'cdn', on: online },
                  ].map(node => (
                    <div
                      key={node.label}
                      className='absolute -translate-x-1/2 -translate-y-1/2 text-center'
                      style={{ left: node.x, top: node.y }}
                    >
                      <div
                        className={`flex h-16 w-16 items-center justify-center rounded-2xl border transition-all duration-500 ${
                          node.on
                            ? 'border-[#66d9ef]/50 bg-[#0f2726] text-[#66d9ef] shadow-lg shadow-[#66d9ef]/10'
                            : 'border-[#243d3b] bg-[#0a1716] text-[#46635f]'
                        }`}
                      >
                        <Cable className='h-6 w-6' />
                      </div>
                      <p className='text-3xs mt-2 font-mono text-[#6f958f] uppercase'>
                        {node.label}
                      </p>
                    </div>
                  ))
                }
              </Wrapper>

              <Wrapper selector={s => String(s.value) === 'error'}>
                {error =>
                  error ? (
                    <div className='absolute inset-x-5 bottom-5 flex items-center gap-2 rounded-xl border border-[#5a3038] bg-[#1c0f13] p-3'>
                      <TimerOff className='h-4 w-4 text-[#ff7b9c]' />
                      <p className='text-2xs font-mono text-[#ff9db5]'>
                        handshake deadline exceeded · error
                      </p>
                    </div>
                  ) : null
                }
              </Wrapper>
            </div>

            <aside className='space-y-4'>
              <div className='rounded-2xl border border-[#243d3b] bg-[#0c1a19] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#6f958f] uppercase'>
                  socket controls
                </p>
                <div className='mt-3 grid grid-cols-2 gap-2'>
                  <Wrapper
                    selector={s => {
                      const state = String(s.value);
                      return !(state === 'offline' || state === 'error');
                    }}
                  >
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('CONNECT')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#66d9ef] py-2.5 font-mono text-xs font-bold text-[#071110] transition hover:bg-[#8be4f4] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <Wifi className='h-4 w-4' /> CONNECT
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'connecting'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('SUCCESS')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#a6e22e]/40 bg-[#a6e22e]/10 py-2.5 font-mono text-xs text-[#a6e22e] transition hover:bg-[#a6e22e]/20 disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <Radio className='h-4 w-4' /> SUCCESS
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'connecting'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('TIMEOUT')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a3038] bg-[#1c0f13] py-2.5 font-mono text-xs text-[#ff7b9c] transition hover:bg-[#2a161b] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <TimerOff className='h-4 w-4' /> TIMEOUT
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'error'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('RETRY')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#243d3b] py-2.5 font-mono text-xs text-[#8fbdb5] transition hover:bg-[#102423] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <RotateCcw className='h-4 w-4' /> RETRY
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'online'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('PING')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#243d3b] py-2.5 font-mono text-xs text-[#e6db74] transition hover:bg-[#102423] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <Activity className='h-4 w-4' /> PING
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'online'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('DISCONNECT')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#243d3b] py-2.5 font-mono text-xs text-[#8fbdb5] transition hover:bg-[#102423] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <CircleOff className='h-4 w-4' /> CLOSE
                      </button>
                    )}
                  </Wrapper>
                </div>
              </div>

              <div className='grid grid-cols-3 gap-2 text-center font-mono'>
                <div className='rounded-xl border border-[#243d3b] bg-[#0c1a19] p-3'>
                  <p className='text-2xs text-[#6f958f] uppercase'>attempts</p>
                  <Wrapper selector={s => s.context.attempts}>
                    {attempts => (
                      <p className='mt-1 text-xl font-bold text-[#e6db74]'>
                        {attempts}
                      </p>
                    )}
                  </Wrapper>
                </div>
                <div className='rounded-xl border border-[#243d3b] bg-[#0c1a19] p-3'>
                  <p className='text-2xs text-[#6f958f] uppercase'>packets</p>
                  <Wrapper selector={s => s.context.packets}>
                    {packets => (
                      <p className='mt-1 text-xl font-bold text-[#a6e22e]'>
                        {packets}
                      </p>
                    )}
                  </Wrapper>
                </div>
                <div className='rounded-xl border border-[#243d3b] bg-[#0c1a19] p-3'>
                  <p className='text-2xs text-[#6f958f] uppercase'>latency</p>
                  <Wrapper selector={s => s.context.latency}>
                    {latency => (
                      <p className='mt-1 text-xl font-bold text-[#66d9ef]'>
                        {latency ? `${latency}ms` : '—'}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </div>

              <div className='rounded-2xl border border-[#243d3b] bg-[#0c1a19] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#6f958f] uppercase'>
                  socket log
                </p>
                <Wrapper selector={s => s.context.message}>
                  {message => (
                    <p className='mt-2 min-h-12 font-sans text-sm leading-relaxed text-[#b6d9d2]'>
                      {message}
                    </p>
                  )}
                </Wrapper>
                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
                    return {
                      online: state === 'online',
                      connecting: state === 'connecting',
                      error: state === 'error',
                    };
                  }}
                >
                  {({ online, connecting, error }) => (
                    <p className='text-3xs mt-3 font-mono text-[#6f958f]'>
                      {online
                        ? 'socket open · keepalive armed'
                        : connecting
                          ? 'deadline 2.8s · timer armed'
                          : error
                            ? 'timer fired · retry guarded'
                            : 'no descriptors held'}
                    </p>
                  )}
                </Wrapper>
              </div>
            </aside>
          </div>
        </div>
      </div>

      <MachineFooter slug='network' />
    </>
  );
};
