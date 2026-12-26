import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Banknote, Coins, PackageCheck, RotateCcw } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-vending.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { VendingService } from './-service';

/**
 * Props for the {@linkcode VendingPage} component.
 *
 * @property service - Interpreter of type {@linkcode VendingService} that drives the slot.
 */
type Props = { service: VendingService };

/**
 * Product catalogue shown in the machine grid, pairing each item with its
 * price, glyph and accent colour.
 */
const PRODUCTS = [
  {
    name: 'Neon Cola',
    price: 1.5,
    art: '◉',
    tone: 'text-mono-red border-mono-red/40',
  },
  {
    name: 'Byte Chips',
    price: 2,
    art: '▰',
    tone: 'text-mono-yellow border-mono-yellow/40',
  },
  {
    name: 'Mint Module',
    price: 2.5,
    art: '◇',
    tone: 'text-mono-green border-mono-green/40',
  },
  {
    name: 'Purple Soda',
    price: 3,
    art: '◈',
    tone: 'text-mono-purple border-mono-purple/40',
  },
] as const;

/**
 * Renders the vending example page: a product grid priced against the current
 * credit, coin buttons, and the live selection, transaction and purchase
 * readouts.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode VendingService} provided by the route.
 *
 * @returns The interactive vending machine page.
 */
export const VendingPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='text-mono-fg relative flex flex-1 flex-col justify-center overflow-hidden bg-[#120f1a]'>
            <div
              aria-hidden='true'
              className='bg-mono-purple/20 pointer-events-none absolute -top-32 left-1/2 h-96 w-2xl -translate-x-1/2 rounded-full blur-3xl'
            />

            <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='text-mono-comment hover:text-mono-purple inline-flex items-center gap-2 font-mono text-xs transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('common.allMachines').to(locale)}
                </Link>
                <span className='border-mono-purple/30 bg-mono-purple/10 text-mono-purple text-2xs rounded-full border px-3 py-1 font-mono tracking-widest uppercase'>
                  {translate('hero.badge').to(locale)}
                </span>
              </div>

              <header className='mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
                <div>
                  <p className='text-mono-purple font-mono text-xs tracking-[0.3em] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-2 font-sans text-4xl font-extrabold tracking-tight sm:text-6xl'>
                    {translate('hero.titleLead').to(locale)}
                    <span className='text-mono-purple'>
                      {translate('hero.titleTail').to(locale)}
                    </span>
                  </h1>
                  <p className='text-mono-dim mt-3 max-w-xl font-sans text-sm leading-relaxed'>
                    {translate('hero.description').to(locale)}
                  </p>
                </div>
                <div className='border-mono-purple/30 rounded-2xl border bg-[#1a1424] px-5 py-3 text-right'>
                  <p className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                    {translate('credit.label').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.credit}>
                    {credit => (
                      <p className='text-mono-yellow font-mono text-3xl font-bold'>
                        € {credit.toFixed(2)}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr]'>
                <div className='shadow-mono-purple/10 rounded-4xl border-2 border-[#3a2d52] bg-linear-to-b from-[#241a34] to-[#171020] p-4 shadow-2xl sm:p-6'>
                  <div className='flex items-center justify-between border-b border-[#3a2d52] pb-3'>
                    <span className='text-mono-purple font-mono text-sm font-bold tracking-[0.2em] uppercase'>
                      Monokai Snacks
                    </span>
                    <Wrapper
                      selector={({ value }) => {
                        const state = String(value);
                        return { dispensing: state === 'dispensing', state };
                      }}
                    >
                      {({ dispensing, state }) => (
                        <span className='text-2xs text-mono-comment flex items-center gap-1.5 font-mono'>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              dispensing
                                ? 'bg-mono-yellow motion-safe:animate-pulse'
                                : 'bg-mono-green'
                            }`}
                          />
                          {state}
                        </span>
                      )}
                    </Wrapper>
                  </div>

                  {/* Illuminated glass showcase with diagonal glare & metal spiral coils */}
                  <div className='relative mt-4 overflow-hidden rounded-2xl border-2 border-[#4a3a68] bg-linear-to-b from-[#120d1c] to-[#0a0710] p-3.5 shadow-inner'>
                    <div
                      aria-hidden='true'
                      className='pointer-events-none absolute -top-10 -left-10 h-56 w-40 rotate-12 bg-white/[0.04] blur-sm'
                    />
                    <Wrapper
                      selector={({ value, context }) => ({
                        credit: context.credit,
                        product: context.product,
                        credited: String(value) === 'credited',
                        dispensing: String(value) === 'dispensing',
                      })}
                    >
                      {({ credit, product, credited, dispensing }) => (
                        <>
                          <div className='grid grid-cols-2 gap-3'>
                            {PRODUCTS.map((item, idx) => {
                              const affordable = credit >= item.price;
                              const active = product === item.name;
                              const accentHex =
                                idx === 0
                                  ? '#ff7b9c'
                                  : idx === 1
                                    ? '#e6db74'
                                    : idx === 2
                                      ? '#a6e22e'
                                      : '#ae81ff';

                              return (
                                <button
                                  key={item.name}
                                  type='button'
                                  onClick={() =>
                                    service.send({
                                      type: 'SELECT',
                                      payload: {
                                        name: item.name,
                                        price: item.price,
                                      },
                                    })
                                  }
                                  className={`group relative flex cursor-pointer flex-col items-center gap-2 overflow-hidden rounded-xl border bg-[#171020] p-4 transition-[border-color,background-color,opacity,transform] hover:-translate-y-0.5 ${
                                    active
                                      ? 'border-mono-yellow bg-mono-yellow/10'
                                      : `${item.tone} hover:bg-white/4`
                                  } ${credited && affordable ? 'opacity-100' : 'opacity-80'}`}
                                >
                                  {/* 2D Illustrated Product Can/Pack + Spiral Coil */}
                                  <svg
                                    aria-hidden='true'
                                    viewBox='0 0 64 56'
                                    className={`h-14 w-16 ${
                                      active && dispensing
                                        ? 'motion-safe:animate-cup-shake'
                                        : ''
                                    }`}
                                  >
                                    {/* Metal vending coil */}
                                    <ellipse
                                      cx='32'
                                      cy='46'
                                      rx='20'
                                      ry='5'
                                      fill='none'
                                      stroke='#6b5d85'
                                      strokeWidth='2'
                                    />
                                    {idx === 0 || idx === 3 ? (
                                      /* Soda can / bottle */
                                      <g>
                                        <rect
                                          x='19'
                                          y='10'
                                          width='26'
                                          height='36'
                                          rx='5'
                                          fill={accentHex}
                                          fillOpacity='0.22'
                                          stroke={accentHex}
                                          strokeWidth='2'
                                        />
                                        <rect
                                          x='23'
                                          y='6'
                                          width='18'
                                          height='4'
                                          rx='1.5'
                                          fill='#cbd5e1'
                                        />
                                        <line
                                          x1='24'
                                          y1='15'
                                          x2='24'
                                          y2='40'
                                          stroke='#ffffff'
                                          strokeOpacity='0.45'
                                          strokeWidth='2'
                                          strokeLinecap='round'
                                        />
                                      </g>
                                    ) : (
                                      /* Snack / Mint foil pouch */
                                      <g>
                                        <path
                                          d='M17 10 L47 10 L44 45 L20 45 Z'
                                          fill={accentHex}
                                          fillOpacity='0.22'
                                          stroke={accentHex}
                                          strokeWidth='2'
                                          strokeLinejoin='round'
                                        />
                                        <line
                                          x1='18'
                                          y1='16'
                                          x2='46'
                                          y2='16'
                                          stroke={accentHex}
                                          strokeWidth='1.5'
                                        />
                                        <circle
                                          cx='32'
                                          cy='29'
                                          r='6'
                                          fill={accentHex}
                                          fillOpacity='0.5'
                                        />
                                      </g>
                                    )}
                                  </svg>
                                  <span className='text-mono-fg font-mono text-xs font-semibold'>
                                    {item.name}
                                  </span>
                                  <span className='text-2xs text-mono-comment font-mono'>
                                    € {item.price.toFixed(2)}
                                  </span>
                                  {/* Shelf rail */}
                                  <span className='absolute inset-x-0 bottom-0 h-1 bg-[#3a2d52]' />
                                  <span
                                    className={`absolute top-2 right-2 h-2 w-2 rounded-full ${
                                      affordable
                                        ? 'bg-mono-green shadow-[0_0_8px_#a6e22e]'
                                        : 'bg-mono-red'
                                    }`}
                                  />
                                </button>
                              );
                            })}
                          </div>

                          {/* Push-flap pickup bay with animated dispensed item */}
                          <div className='mt-3 flex h-14 items-center justify-center overflow-hidden rounded-xl border-2 border-[#3a2d52] bg-[#08050d] shadow-inner'>
                            {dispensing && product ? (
                              <div
                                key={product}
                                className='border-mono-yellow/60 bg-mono-yellow/15 text-mono-yellow motion-safe:animate-vending-drop flex items-center gap-2 rounded-lg border px-3 py-1.5 font-mono text-xs font-bold'
                              >
                                <PackageCheck className='h-4 w-4' /> {product}
                              </div>
                            ) : (
                              <span className='text-3xs font-mono tracking-[0.35em] text-[#5c4c78] uppercase'>
                                PUSH · PICKUP BAY
                              </span>
                            )}
                          </div>
                        </>
                      )}
                    </Wrapper>
                  </div>

                  <div className='mt-4 flex items-center justify-between rounded-xl border border-[#3a2d52] bg-[#0f0b16] px-4 py-3'>
                    <div>
                      <p className='text-mono-comment text-2xs font-mono uppercase'>
                        {translate('selection.label').to(locale)}
                      </p>
                      <Wrapper selector={s => s.context.product}>
                        {product => (
                          <p className='text-mono-fg font-mono text-sm'>
                            {product || '—'}
                          </p>
                        )}
                      </Wrapper>
                    </div>
                    <div className='flex items-center gap-2'>
                      {[2, 1, 0.5].map(coin => (
                        <button
                          key={coin}
                          type='button'
                          onClick={() =>
                            service.send({ type: 'INSERT', payload: coin })
                          }
                          className='border-mono-yellow/40 bg-mono-yellow/10 text-mono-yellow hover:bg-mono-yellow/20 cursor-pointer rounded-full border px-3 py-2 font-mono text-xs transition-colors'
                        >
                          +{coin.toFixed(2)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <aside className='space-y-4'>
                  <div className='rounded-2xl border border-[#3a2d52] bg-[#1a1424] p-5'>
                    <div className='text-mono-yellow flex items-center gap-2'>
                      <Coins className='h-4 w-4' />
                      <span className='text-2xs font-mono tracking-widest uppercase'>
                        {translate('transaction.label').to(locale)}
                      </span>
                    </div>
                    <Wrapper selector={s => s.context.message}>
                      {message => (
                        <p className='text-mono-dim mt-3 min-h-16 font-sans text-sm leading-relaxed'>
                          {message}
                        </p>
                      )}
                    </Wrapper>
                    <div className='mt-4 flex items-center justify-between border-t border-[#3a2d52] pt-3 font-mono text-xs'>
                      <span className='text-mono-comment'>
                        {translate('transaction.purchases').to(locale)}
                      </span>
                      <Wrapper selector={s => s.context.purchases}>
                        {purchases => (
                          <span className='text-mono-green inline-flex items-center gap-1.5'>
                            <PackageCheck className='h-4 w-4' /> {purchases}
                          </span>
                        )}
                      </Wrapper>
                    </div>
                  </div>

                  <div className='rounded-2xl border border-[#3a2d52] bg-[#1a1424] p-5'>
                    <p className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                      {translate('controls.label').to(locale)}
                    </p>
                    <div className='mt-3 space-y-2'>
                      <button
                        type='button'
                        onClick={() => service.send('ACK')}
                        className='border-mono-green/40 bg-mono-green/10 text-mono-green hover:bg-mono-green/20 flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-sm transition-colors'
                      >
                        <Banknote className='h-4 w-4' />{' '}
                        {translate('controls.ack').to(locale)}
                      </button>
                      <button
                        type='button'
                        onClick={() => service.send('CANCEL')}
                        className='border-mono-line text-mono-dim hover:bg-mono-raise flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-sm transition-colors'
                      >
                        <RotateCcw className='h-4 w-4' />{' '}
                        {translate('controls.cancel').to(locale)}
                      </button>
                    </div>
                  </div>

                  <div className='rounded-2xl border border-[#3a2d52] bg-[#1a1424]/60 p-5'>
                    <p className='text-mono-comment text-2xs font-mono tracking-widest uppercase'>
                      {translate('guard.title').to(locale)}
                    </p>
                    <p className='text-mono-dim mt-2 font-sans text-xs leading-relaxed'>
                      <code className='text-mono-yellow'>canAfford</code>
                      {translate('guard.bodyMiddle').to(locale)}
                      <code className='text-mono-red'>error</code>
                      {translate('guard.bodyTail').to(locale)}
                    </p>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </>
      )}
    </LocaleC>
  );
};
