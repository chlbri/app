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
                    <div
                      aria-hidden='true'
                      className='mx-auto h-2 w-24 rounded-full bg-[#3a4654] shadow-[0_0_28px_rgba(102,217,239,0.35)]'
                    />

                    <div className='relative mt-3 h-64 overflow-hidden rounded-t-2xl border border-[#3a4654] bg-[#080b10]'>
                      <div
                        aria-hidden='true'
                        className='absolute inset-0 bg-linear-to-b from-[#101820] via-[#0d141b] to-[#121b24]'
                      />

                      <div
                        aria-hidden='true'
                        className='absolute bottom-0 left-1/2 w-52 -translate-x-1/2'
                      >
                        <div className='mx-auto h-9 w-32 rounded-t-2xl bg-[#2b3947]' />
                        <div className='mx-auto -mt-1 h-2 w-40 rounded bg-[#26323f]' />
                        <div className='h-10 w-52 rounded-t-lg bg-[#1f2a36]' />
                      </div>

                      <div
                        aria-hidden='true'
                        className='absolute inset-x-0 bottom-0 h-2 bg-[#232e3a]'
                      />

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
                              {SLATS.map(slat => (
                                <div
                                  key={slat}
                                  className='flex-1 border-b border-[#2a3440] bg-linear-to-b from-[#323d4a] to-[#252f3a]'
                                />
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
                            <div className='absolute top-3 left-3 z-20 flex items-center gap-2'>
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
