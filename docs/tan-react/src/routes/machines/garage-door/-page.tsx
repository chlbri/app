import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowDown, ArrowLeft, ArrowUp, Warehouse } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-garage-door.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { GarageDoorService } from './-service';

/**
 * Props for the {@linkcode GarageDoorPage} component.
 *
 * @property service - Interpreter of type {@linkcode GarageDoorService} that drives the door.
 */
type Props = { service: GarageDoorService };

/**
 * Visual description of each door state: how far the panel has travelled, the
 * translation key of its indicator label and the colour naming that position.
 */
const PANEL = {
  closed: { transform: 'translateY(0%)', label: 'panel.closed', dot: 'bg-mono-red' },
  opening: {
    transform: 'translateY(-100%)',
    label: 'panel.opening',
    dot: 'bg-mono-yellow animate-pulse motion-reduce:animate-none',
  },
  opened: {
    transform: 'translateY(-100%)',
    label: 'panel.open',
    dot: 'bg-mono-green',
  },
  closing: {
    transform: 'translateY(0%)',
    label: 'panel.closing',
    dot: 'bg-mono-yellow animate-pulse motion-reduce:animate-none',
  },
} as const;

/** Horizontal slats drawn on the moving garage panel. */
const SLATS = [1, 2, 3, 4, 5, 6, 7, 8];

/**
 * Renders the garage door example page: a panel that slides for the duration
 * of the delayed arrival, live state indicator, opening counter and a two
 * button remote.
 *
 * @param props - Component props of type {@linkcode Props}.
 * @param props.service - Interpreter of type {@linkcode GarageDoorService} provided by the route.
 *
 * @returns The interactive garage door page.
 */
export const GarageDoorPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0f141b] text-[#eef2f6]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute inset-x-0 top-0 h-40 bg-linear-to-b from-[#16324a]/60 to-transparent'
            />
            <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='hover:text-mono-cyan inline-flex items-center gap-2 font-mono text-xs text-[#8d9bab] transition-colors'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('common.allMachines').to(locale)}
                </Link>
                <Wrapper selector={s => String(s.value)}>
                  {state => (
                    <span className='text-2xs inline-flex items-center gap-2 rounded-full border border-[#2f3a47] bg-[#141b24] px-3 py-1 font-mono tracking-widest text-[#aab6c2] uppercase'>
                      <Warehouse className='text-mono-cyan h-3.5 w-3.5' />
                      {translate('header.door', { state }).to(locale)}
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
                    {translate('hero.titleUp').to(locale)}
                    <br />
                    <span className='text-mono-green'>
                      {translate('hero.titleDown').to(locale)}
                    </span>
                  </h1>
                  <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#aab6c2]'>
                    {translate('hero.description').to(locale)}
                  </p>
                </div>
                <div className='rounded-xl border border-[#2f3a47] bg-[#141b24] px-4 py-3 text-center'>
                  <p className='text-2xs font-mono tracking-widest text-[#8d9bab] uppercase'>
                    {translate('stats.openings').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.opens}>
                    {opens => (
                      <p className='text-mono-green mt-1 font-mono text-2xl font-bold'>
                        {opens}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.1fr_0.9fr]'>
                <div className='relative flex min-h-104 flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#2f3a47] bg-linear-to-b from-[#1a222d] to-[#0c1118] p-6'>
                  <div
                    aria-hidden='true'
                    className='absolute inset-x-0 bottom-0 h-16 bg-[repeating-linear-gradient(90deg,#1a222c_0_48px,#151c25_48px_96px)]'
                  />

                  <div className='relative w-full max-w-md'>
                    {/* Gable roof overhang + exterior motion lamp */}
                    <div className='relative flex items-center justify-between px-4 pb-2'>
                      <span className='h-2 w-12 rounded-full bg-[#2f3c4a]' />
                      <Wrapper selector={s => String(s.value)}>
                        {state => {
                          const active =
                            state === 'opening' ||
                            state === 'closing' ||
                            state === 'opened';
                          return (
                            <div className='flex flex-col items-center'>
                              <div className='h-2 w-14 rounded-t bg-[#3a4654]' />
                              <div
                                className={`h-2.5 w-10 rounded-b-full transition-all duration-500 ${
                                  active
                                    ? 'bg-[#fef08a] shadow-[0_6px_32px_8px_rgba(254,240,138,0.45)]'
                                    : 'bg-[#2a3440]'
                                }`}
                              />
                            </div>
                          );
                        }}
                      </Wrapper>
                      <span className='h-2 w-12 rounded-full bg-[#2f3c4a]' />
                    </div>

                    <div className='relative h-68 overflow-hidden rounded-t-2xl border-2 border-[#3a4654] bg-[#080c12] shadow-inner'>
                      {/* Garage interior wall, workbench & overhead motor */}
                      <div
                        aria-hidden='true'
                        className='absolute inset-0 bg-linear-to-b from-[#131d28] via-[#0d151e] to-[#16212c]'
                      />
                      {/* Ceiling chain-drive motor */}
                      <div className='absolute top-2 left-1/2 h-3.5 w-16 -translate-x-1/2 rounded border border-[#3a4654] bg-[#222d3a]' />

                      {/* Detailed 2D Parked Car inside garage */}
                      <Wrapper selector={s => String(s.value) === 'opened'}>
                        {opened => (
                          <svg
                            aria-hidden='true'
                            viewBox='0 0 280 120'
                            className='absolute bottom-1 left-1/2 w-64 -translate-x-1/2'
                          >
                            {/* Car ground shadow */}
                            <ellipse
                              cx='140'
                              cy='108'
                              rx='104'
                              ry='8'
                              fill='#000000'
                              opacity='0.65'
                            />
                            {/* Car cabin & windshield */}
                            <path
                              d='M66 56 L90 28 L190 28 L214 56 Z'
                              fill='#243647'
                              stroke='#455c72'
                              strokeWidth='2'
                            />
                            <path
                              d='M96 34 L184 34 L200 54 L80 54 Z'
                              fill='#0f1a24'
                              stroke='#66d9ef'
                              strokeOpacity='0.35'
                              strokeWidth='1.5'
                            />
                            {/* Side mirrors */}
                            <rect
                              x='56'
                              y='48'
                              width='12'
                              height='7'
                              rx='2'
                              fill='#33495e'
                            />
                            <rect
                              x='212'
                              y='48'
                              width='12'
                              height='7'
                              rx='2'
                              fill='#33495e'
                            />
                            {/* Main car body & hood */}
                            <rect
                              x='40'
                              y='54'
                              width='200'
                              height='42'
                              rx='12'
                              fill='#2b3f54'
                              stroke='#4c657d'
                              strokeWidth='2'
                            />
                            {/* Front grille & license plate */}
                            <rect
                              x='102'
                              y='68'
                              width='76'
                              height='14'
                              rx='4'
                              fill='#101820'
                              stroke='#3a4d60'
                              strokeWidth='1.5'
                            />
                            <rect
                              x='122'
                              y='84'
                              width='36'
                              height='8'
                              rx='1.5'
                              fill='#e2e8f0'
                            />
                            {/* Headlights glow when garage opens */}
                            <rect
                              x='50'
                              y='64'
                              width='26'
                              height='10'
                              rx='4'
                              fill={opened ? '#fef08a' : '#4a5a6a'}
                              className='transition-colors duration-500'
                            />
                            <rect
                              x='204'
                              y='64'
                              width='26'
                              height='10'
                              rx='4'
                              fill={opened ? '#fef08a' : '#4a5a6a'}
                              className='transition-colors duration-500'
                            />
                            {opened ? (
                              <g fill='#fef08a' opacity='0.22'>
                                <ellipse cx='63' cy='69' rx='28' ry='14' />
                                <ellipse cx='217' cy='69' rx='28' ry='14' />
                              </g>
                            ) : null}
                            {/* Tires */}
                            <rect
                              x='48'
                              y='88'
                              width='30'
                              height='20'
                              rx='5'
                              fill='#0b0f14'
                            />
                            <rect
                              x='202'
                              y='88'
                              width='30'
                              height='20'
                              rx='5'
                              fill='#0b0f14'
                            />
                          </svg>
                        )}
                      </Wrapper>

                      {/* Concrete floor lip */}
                      <div
                        aria-hidden='true'
                        className='absolute inset-x-0 bottom-0 h-2 bg-[#232e3a]'
                      />

                      {/* Ribbed sectional garage door with frosted top windows */}
                      <Wrapper selector={s => String(s.value)}>
                        {state => {
                          const panel =
                            PANEL[state as keyof typeof PANEL] ?? PANEL.closed;
                          return (
                            <div
                              aria-hidden='true'
                              className='absolute inset-0 z-10 flex flex-col transition-transform duration-1500 ease-in-out motion-reduce:transition-none'
                              style={{ transform: panel.transform }}
                            >
                              {SLATS.map((slat, idx) => (
                                <div
                                  key={slat}
                                  className='relative flex flex-1 items-center justify-around border-b border-[#1d252f] bg-linear-to-b from-[#3d4a59] via-[#313d4a] to-[#242e38] px-5'
                                >
                                  {idx === 1 ? (
                                    <>
                                      <span className='h-4 w-14 rounded-xs border border-[#4c5d70] bg-linear-to-b from-[#66d9ef]/25 to-[#1b2936]' />
                                      <span className='h-4 w-14 rounded-xs border border-[#4c5d70] bg-linear-to-b from-[#66d9ef]/25 to-[#1b2936]' />
                                      <span className='h-4 w-14 rounded-xs border border-[#4c5d70] bg-linear-to-b from-[#66d9ef]/25 to-[#1b2936]' />
                                      <span className='h-4 w-14 rounded-xs border border-[#4c5d70] bg-linear-to-b from-[#66d9ef]/25 to-[#1b2936]' />
                                    </>
                                  ) : null}
                                  {idx === SLATS.length - 1 ? (
                                    <span className='h-1.5 w-16 rounded-full bg-[#161d24] shadow-inner' />
                                  ) : null}
                                </div>
                              ))}
                            </div>
                          );
                        }}
                      </Wrapper>

                      <Wrapper selector={s => String(s.value)}>
                        {state => {
                          const panel =
                            PANEL[state as keyof typeof PANEL] ?? PANEL.closed;
                          return (
                            <div className='absolute top-3 left-3 z-20 flex items-center gap-2 rounded-full border border-white/10 bg-[#0c1118]/80 px-2.5 py-1 backdrop-blur-xs'>
                              <span
                                className={`h-2.5 w-2.5 rounded-full ${panel.dot}`}
                              />
                              <span className='text-2xs font-mono tracking-widest text-[#b7c2ce] uppercase'>
                                {translate(panel.label).to(locale)}
                              </span>
                            </div>
                          );
                        }}
                      </Wrapper>
                    </div>

                    <div className='mx-auto h-3 w-full rounded-b bg-[#2a3440]' />
                  </div>

                  <p className='relative mt-5 font-mono text-xs text-[#6f7d8c]'>
                    {translate('panel.note').to(locale)}
                  </p>
                </div>

                <aside className='space-y-4'>
                  <div className='rounded-2xl border border-[#2f3a47] bg-[#141b24] p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#8d9bab] uppercase'>
                      {translate('remote.title').to(locale)}
                    </p>
                    <div className='mt-3 grid grid-cols-2 gap-2'>
                      <Wrapper selector={s => s.value === 'opened'}>
                        {disabled => (
                          <button
                            type='button'
                            disabled={disabled}
                            onClick={() => service.send('OPEN')}
                            className='bg-mono-green inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl py-3 font-sans text-sm font-bold text-[#0c1118] transition hover:bg-[#8fe05a] disabled:opacity-40'
                          >
                            <ArrowUp className='h-4 w-4' /> OPEN
                          </button>
                        )}
                      </Wrapper>

                      <Wrapper selector={s => s.value === 'closed'}>
                        {disabled => (
                          <button
                            type='button'
                            disabled={disabled}
                            onClick={() => service.send('CLOSE')}
                            className='border-mono-cyan/40 bg-mono-cyan/10 text-mono-cyan hover:bg-mono-cyan/20 inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border py-3 font-sans text-sm font-bold transition disabled:opacity-40'
                          >
                            <ArrowDown className='h-4 w-4' /> CLOSE
                          </button>
                        )}
                      </Wrapper>
                    </div>
                    <p className='mt-3 font-sans text-xs leading-relaxed text-[#8d9bab]'>
                      {translate('remote.note').to(locale)}
                    </p>
                  </div>

                  <div className='rounded-2xl border border-[#2f3a47] bg-[#141b24] p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#8d9bab] uppercase'>
                      {translate('message.title').to(locale)}
                    </p>
                    <Wrapper selector={s => s.context.message}>
                      {message => (
                        <p
                          aria-live='polite'
                          className='mt-2 min-h-12 font-sans text-sm leading-relaxed text-[#c6d0da]'
                        >
                          {message}
                        </p>
                      )}
                    </Wrapper>
                  </div>

                  <div className='rounded-2xl border border-[#2f3a47] bg-[#141b24]/60 p-5'>
                    <p className='text-2xs font-mono tracking-widest text-[#8d9bab] uppercase'>
                      {translate('why.title').to(locale)}
                    </p>
                    <p className='mt-2 font-sans text-xs leading-relaxed text-[#aab6c2]'>
                      {translate('why.lead').to(locale)}
                      <code className='text-mono-cyan font-mono'>closed</code>
                      {translate('why.separator').to(locale)}
                      <code className='text-mono-cyan font-mono'>opening</code>
                      {translate('why.separator').to(locale)}
                      <code className='text-mono-cyan font-mono'>opened</code>
                      {translate('why.disjunction').to(locale)}
                      <code className='text-mono-cyan font-mono'>closing</code>
                      {translate('why.tail').to(locale)}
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
