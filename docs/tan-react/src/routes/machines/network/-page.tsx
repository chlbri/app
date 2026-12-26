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

import { translate } from '#/routes/machines/-i18n/machine-network.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { NetworkService } from './-service';

/**
 * Props for the {@linkcode NetworkPage} component.
 *
 * @property service - Interpreter of type {@linkcode NetworkService} that drives the handshake.
 */
type Props = { service: NetworkService };

/**
 * Signal-bar heights used to render the handshake strength indicator.
 */
const SIGNAL = [26, 40, 54, 68, 82, 96];

/**
 * Renders the network example page: a topology diagram, a signal-strength
 * meter, socket controls and live attempt, packet and latency counters.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode NetworkService} provided by the route.
 *
 * @returns The interactive network handshake page.
 */
export const NetworkPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#071110] text-[#dbfff5]'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 opacity-20'
            style={{
              backgroundImage:
                'linear-gradient(rgba(102,217,239,0.15) 1px, transparent 1px), linear-gradient(90deg, rgba(102,217,239,0.15) 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <Link
                to='/machines'
                className='hover:text-mono-cyan inline-flex items-center gap-2 font-mono text-xs text-[#6f958f] transition-colors'
              >
                <ArrowLeft className='h-3.5 w-3.5' />{' '}
                {translate('common.allMachines').to(locale)}
              </Link>
              <Wrapper selector={s => String(s.value)}>
                {state => (
                  <span className='text-2xs rounded-full border border-[#243d3b] bg-[#0c1a19] px-3 py-1 font-mono tracking-widest text-[#8fbdb5] uppercase'>
                    {translate('header.handshake', { state }).to(locale)}
                  </span>
                )}
              </Wrapper>
            </div>

            <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
              <div>
                <p className='text-mono-cyan font-mono text-xs tracking-[0.3em] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-7xl'>
                  {translate('hero.titleLead').to(locale)}
                  <br />
                  {translate('hero.titleArticle').to(locale)}
                  <span className='text-mono-cyan'>
                    {translate('hero.titleAccent').to(locale)}
                  </span>
                </h1>
                <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#8fbdb5]'>
                  {translate('hero.description').to(locale)}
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
                          className={`w-2 rounded-sm transition-colors ${
                            active ? 'bg-mono-green' : 'bg-[#243d3b]'
                          }`}
                          style={{ height: `${height * 0.4}px` }}
                        />
                      );
                    })}
                    <span className='ml-2 font-mono text-xs text-[#8fbdb5]'>
                      {translate(
                        online
                          ? 'signal.excellent'
                          : connecting
                            ? 'signal.searching'
                            : 'signal.none',
                      ).to(locale)}
                    </span>
                  </div>
                )}
              </Wrapper>
            </header>

            <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]'>
              <div className='relative flex min-h-108 items-center justify-center overflow-hidden rounded-3xl border border-[#243d3b] bg-linear-to-b from-[#0b1b1a] to-[#071110] p-6'>
                <svg
                  aria-hidden='true'
                  viewBox='0 0 400 240'
                  className='absolute inset-0 h-full w-full'
                >
                  <Wrapper selector={s => String(s.value)}>
                    {state => {
                      const online = state === 'online';
                      const connecting = state === 'connecting';
                      const error = state === 'error';
                      return (
                        <>
                          {/* Base physical cable topology */}
                          <path
                            d='M66 120 H164 M236 120 H326 M200 66 V94 M200 146 V174'
                            stroke={
                              error ? '#5a3038' : online ? '#1f4e52' : '#1c3331'
                            }
                            strokeWidth='3'
                            strokeLinecap='round'
                          />
                          {/* Animated flowing data packets when online */}
                          {online ? (
                            <path
                              d='M66 120 H164 M236 120 H326 M200 66 V94 M200 146 V174'
                              stroke='#66d9ef'
                              strokeWidth='2.4'
                              strokeDasharray='6 14'
                              strokeLinecap='round'
                              className='motion-safe:animate-packet-dash'
                            />
                          ) : null}
                          {/* Handshake probe pulse when connecting */}
                          {connecting ? (
                            <path
                              d='M66 120 H164'
                              stroke='#e6db74'
                              strokeWidth='2.8'
                              strokeDasharray='5 12'
                              strokeLinecap='round'
                              className='motion-safe:animate-packet-dash'
                            />
                          ) : null}
                          {/* Broken red link indicator on error */}
                          {error ? (
                            <path
                              d='M110 112 L122 128 M122 112 L110 128'
                              stroke='#ff7b9c'
                              strokeWidth='2.5'
                              strokeLinecap='round'
                            />
                          ) : null}
                        </>
                      );
                    }}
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
                    (
                      [
                        {
                          x: '14%',
                          y: '50%',
                          label: 'nodes.laptop',
                          kind: 'laptop',
                          on: !offline,
                        },
                        {
                          x: '50%',
                          y: '50%',
                          label: 'nodes.router',
                          kind: 'router',
                          on: online || connecting,
                        },
                        {
                          x: '84%',
                          y: '50%',
                          label: 'nodes.edge',
                          kind: 'edge',
                          on: online,
                        },
                        {
                          x: '50%',
                          y: '22%',
                          label: 'nodes.dns',
                          kind: 'dns',
                          on: online,
                        },
                        {
                          x: '50%',
                          y: '78%',
                          label: 'nodes.cdn',
                          kind: 'cdn',
                          on: online,
                        },
                      ] as const
                    ).map(node => (
                      <div
                        key={node.label}
                        className='absolute -translate-x-1/2 -translate-y-1/2 text-center'
                        style={{ left: node.x, top: node.y }}
                      >
                        <div className='relative flex items-center justify-center'>
                          {node.on &&
                          (online || (connecting && node.kind === 'router')) ? (
                            <span
                              aria-hidden='true'
                              className='border-mono-cyan/40 motion-safe:animate-radar-ping pointer-events-none absolute inset-0 rounded-2xl border'
                            />
                          ) : null}
                          <div
                            className={`relative flex h-16 w-16 items-center justify-center rounded-2xl border transition-[background-color,border-color,color,box-shadow] duration-500 ${
                              node.on
                                ? 'border-mono-cyan/60 text-mono-cyan shadow-mono-cyan/15 bg-[#0f2928] shadow-lg'
                                : 'border-[#243d3b] bg-[#0a1716] text-[#46635f]'
                            }`}
                          >
                            {node.kind === 'router' ? (
                              <Wifi className='h-6 w-6' />
                            ) : node.kind === 'dns' ? (
                              <Radio className='h-6 w-6' />
                            ) : node.kind === 'edge' ? (
                              <Activity className='h-6 w-6' />
                            ) : (
                              <Cable className='h-6 w-6' />
                            )}
                            {/* Hardware status LED */}
                            <span
                              className={`absolute top-2 right-2 h-1.5 w-1.5 rounded-full ${
                                node.on
                                  ? 'bg-mono-green shadow-[0_0_6px_#a6e22e]'
                                  : 'bg-[#2a423f]'
                              }`}
                            />
                          </div>
                        </div>
                        <p className='text-3xs mt-2 font-mono text-[#6f958f] uppercase'>
                          {translate(node.label).to(locale)}
                        </p>
                      </div>
                    ))
                  }
                </Wrapper>

                <Wrapper selector={s => String(s.value) === 'error'}>
                  {error =>
                    error ? (
                      <div className='absolute inset-x-5 bottom-5 flex items-center gap-2 rounded-xl border border-[#5a3038] bg-[#1c0f13] p-3'>
                        <TimerOff className='text-mono-red h-4 w-4' />
                        <p className='text-2xs font-mono text-[#ff9db5]'>
                          {translate('diagram.error').to(locale)}
                        </p>
                      </div>
                    ) : null
                  }
                </Wrapper>
              </div>

              <aside className='space-y-4'>
                <div className='rounded-2xl border border-[#243d3b] bg-[#0c1a19] p-5'>
                  <p className='text-2xs font-mono tracking-widest text-[#6f958f] uppercase'>
                    {translate('controls.title').to(locale)}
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
                          className='bg-mono-cyan inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 font-mono text-xs font-bold text-[#071110] transition hover:bg-[#8be4f4] disabled:cursor-not-allowed disabled:opacity-30'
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
                          className='border-mono-green/40 bg-mono-green/10 text-mono-green hover:bg-mono-green/20 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-2.5 font-mono text-xs transition disabled:cursor-not-allowed disabled:opacity-30'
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
                          className='text-mono-red inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a3038] bg-[#1c0f13] py-2.5 font-mono text-xs transition hover:bg-[#2a161b] disabled:cursor-not-allowed disabled:opacity-30'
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
                          className='text-mono-yellow inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#243d3b] py-2.5 font-mono text-xs transition hover:bg-[#102423] disabled:cursor-not-allowed disabled:opacity-30'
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
                    <p className='text-2xs text-[#6f958f] uppercase'>
                      {translate('stats.attempts').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.attempts}>
                      {attempts => (
                        <p className='text-mono-yellow mt-1 text-xl font-bold'>
                          {attempts}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                  <div className='rounded-xl border border-[#243d3b] bg-[#0c1a19] p-3'>
                    <p className='text-2xs text-[#6f958f] uppercase'>
                      {translate('stats.packets').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.packets}>
                      {packets => (
                        <p className='text-mono-green mt-1 text-xl font-bold'>
                          {packets}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                  <div className='rounded-xl border border-[#243d3b] bg-[#0c1a19] p-3'>
                    <p className='text-2xs text-[#6f958f] uppercase'>
                      {translate('stats.latency').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.latency}>
                      {latency => (
                        <p className='text-mono-cyan mt-1 text-xl font-bold'>
                          {latency ? `${latency}ms` : '—'}
                        </p>
                      )}
                    </Wrapper>
                  </div>
                </div>

                <div className='rounded-2xl border border-[#243d3b] bg-[#0c1a19] p-5'>
                  <p className='text-2xs font-mono tracking-widest text-[#6f958f] uppercase'>
                    {translate('log.title').to(locale)}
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
                        {translate(
                          online
                            ? 'log.online'
                            : connecting
                              ? 'log.connecting'
                              : error
                                ? 'log.error'
                                : 'log.offline',
                        ).to(locale)}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}
    </LocaleC>
  );
};
