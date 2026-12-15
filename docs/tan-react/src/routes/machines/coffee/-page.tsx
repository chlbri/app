import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Coffee, Droplets, Power, Sparkles, X } from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-coffee.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { CoffeeService } from './-service';

/**
 * Props accepted by {@linkcode CoffeePage}: the shared coffee machine service
 * of type {@linkcode CoffeeService}.
 */
type Props = { service: CoffeeService };

/**
 * Literal liquid gradients for the cup. Tailwind only sees class names that
 * appear whole in source, so each tone keeps its complete gradient string and
 * the machine's `cupTone` selects one. `light` is the latte, `dark` the
 * espresso.
 */
const CUP_LIQUID = {
  dark: 'bg-linear-to-t from-[#2f1a0d] to-[#7a4526]',
  light: 'bg-linear-to-t from-[#b9825a] to-[#ecd2b0]',
} as const;

/**
 * Barista station page that renders the espresso machine, water and bean
 * gauges, recipe controls and the live brewing pipeline.
 *
 * @param props - Page props; `props.service` is the coffee machine service
 * to bind.
 */
export const CoffeePage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);
  const { Locale: LocaleC } = useLocale();

  return (
    <LocaleC>
      {locale => (
        <>
          <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#f2e7d5] text-[#2a1d14]'>
            <div
              aria-hidden='true'
              className='pointer-events-none absolute -top-24 -right-24 h-96 w-96 rounded-full bg-[#c98b58]/25 blur-3xl'
            />
            <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
              <div className='flex flex-wrap items-center justify-between gap-3'>
                <Link
                  to='/machines'
                  className='inline-flex items-center gap-2 font-mono text-xs text-[#7a6453] transition-colors hover:text-[#2a1d14]'
                >
                  <ArrowLeft className='h-3.5 w-3.5' />{' '}
                  {translate('nav.allMachines').to(locale)}
                </Link>
                <span className='text-2xs rounded-full border border-[#b99a7c] bg-white/40 px-3 py-1 font-mono tracking-widest text-[#7a6453] uppercase'>
                  {translate('hero.badge').to(locale)}
                </span>
              </div>

              <header className='mt-10 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between'>
                <div>
                  <p className='font-mono text-xs tracking-[0.3em] text-[#7a3f1c] uppercase'>
                    {translate('hero.kicker').to(locale)}
                  </p>
                  <h1 className='mt-2 font-serif text-5xl font-bold tracking-tight sm:text-7xl'>
                    {translate('hero.titleLead').to(locale)}
                    <br />
                    <span className='text-[#7a3f1c] italic'>
                      {translate('hero.titleAccent').to(locale)}
                    </span>
                    {translate('hero.titleTail').to(locale)}
                  </h1>
                  <p className='mt-3 max-w-xl font-sans text-sm leading-relaxed text-[#6b5546]'>
                    {translate('hero.description').to(locale)}
                  </p>
                </div>
                <div className='rounded-2xl border border-[#d6c0a5] bg-white/50 px-5 py-4 text-center'>
                  <p className='text-2xs font-mono tracking-widest text-[#5f4c3c] uppercase'>
                    {translate('stats.cupsPulled').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.cups}>
                    {cups => (
                      <p className='font-serif text-4xl font-bold text-[#7a3f1c]'>
                        {cups}
                      </p>
                    )}
                  </Wrapper>
                </div>
              </header>

              <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]'>
                <div className='relative rounded-[2.5rem] border border-[#c8ad8e] bg-linear-to-b from-[#e7d5bd] to-[#d8c1a2] p-5 shadow-2xl shadow-[#6b4a2a]/20 sm:p-8'>
                  <Wrapper
                    selector={({ value }) => {
                      const state = String(value);
                      return {
                        brewing: state.startsWith('brewing'),
                        drinking: state === 'drinking',
                        off: state === 'off',
                        cleaning: state === 'cleaning',
                        maintenance: state === 'maintenance',
                      };
                    }}
                  >
                    {({ brewing, drinking, off, cleaning, maintenance }) => (
                      <div className='absolute top-5 right-6 flex items-center gap-2'>
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${
                            brewing
                              ? 'bg-[#b6452c] motion-safe:animate-pulse'
                              : drinking
                                ? 'bg-[#c9a227] motion-safe:animate-pulse'
                                : off
                                  ? 'bg-[#9d8b78]'
                                  : 'bg-[#5c8a4a]'
                          }`}
                        />
                        <span className='text-2xs font-mono tracking-wider text-[#6f5743] uppercase'>
                          {off
                            ? translate('status.off').to(locale)
                            : cleaning
                              ? translate('status.descaling').to(locale)
                              : maintenance
                                ? translate('status.needsStock').to(locale)
                                : drinking
                                  ? translate('status.sipping').to(locale)
                                  : brewing
                                    ? translate('status.brewing').to(locale)
                                    : translate('status.ready').to(locale)}
                        </span>
                      </div>
                    )}
                  </Wrapper>

                  <div className='mx-auto mt-8 flex max-w-sm flex-col items-center'>
                    <div className='relative h-44 w-36 rounded-t-2xl rounded-b-lg border-4 border-[#4b3526] bg-[#2d1f17] p-3 shadow-inner'>
                      <div className='flex h-full flex-col justify-between rounded-md bg-[#1a110c] p-2'>
                        <div className='flex justify-between'>
                          <span className='h-2 w-2 rounded-full bg-[#d8653f]' />
                          <span className='h-2 w-2 rounded-full bg-[#c9a227]' />
                        </div>
                        <div className='self-center text-center'>
                          <Coffee className='mx-auto h-8 w-8 text-[#d8b18b]' />
                          <p className='text-3xs mt-1 font-mono tracking-widest text-[#bda282] uppercase'>
                            {translate('machine.groupHead').to(locale)}
                          </p>
                        </div>
                        <div className='h-1.5 rounded bg-[#6b4a33]' />
                      </div>
                    </div>

                    <div className='h-7 w-10 bg-[#4b3526]' />

                    <Wrapper
                      selector={({ context }) => ({
                        cup: context.cup,
                        shakes: context.shakes,
                      })}
                    >
                      {({ cup, shakes }) => (
                        <div
                          key={shakes}
                          data-cup={cup}
                          className={`relative mt-1 transition-[transform,opacity] duration-500 ease-out ${
                            cup === 'none'
                              ? 'translate-y-3 scale-90 opacity-0'
                              : 'translate-y-0 scale-100 opacity-100'
                          } ${shakes > 0 ? 'motion-safe:animate-cup-shake' : ''}`}
                        >
                          <div className='relative mx-auto w-28'>
                            <div
                              aria-hidden='true'
                              className='absolute top-1/2 -right-3 h-9 w-6 -translate-y-1/2 rounded-r-full border-4 border-l-0 border-[#4b3526]'
                            />
                            <div className='relative z-10 h-20 w-full overflow-hidden rounded-b-3xl border-4 border-[#4b3526] bg-[#f4eadc]'>
                              <Wrapper
                                selector={({ value, context }) => {
                                  const state = String(value);
                                  const fill =
                                    state === 'brewing.pouring'
                                      ? 78
                                      : state === 'brewing.extracting'
                                        ? 44
                                        : state === 'brewing.grinding'
                                          ? 16
                                          : context.cup === 'full'
                                            ? 72
                                            : 0;
                                  const liquid =
                                    context.cupTone === 'light'
                                      ? CUP_LIQUID.light
                                      : CUP_LIQUID.dark;
                                  return { fill, liquid };
                                }}
                              >
                                {({ fill, liquid }) => (
                                  <div
                                    className={`absolute inset-x-0 bottom-0 transition-[height] duration-700 ${liquid}`}
                                    style={{ height: `${fill}%` }}
                                  />
                                )}
                              </Wrapper>
                              <div className='absolute inset-x-0 bottom-0 h-2 bg-[#2d1f17]' />
                              <Wrapper selector={s => s.context.recipe}>
                                {recipe => (
                                  <div className='text-3xs absolute inset-x-0 top-2 text-center font-mono tracking-[0.3em] text-[#6b5546] uppercase'>
                                    {recipe === 'none'
                                      ? translate('recipe.empty').to(locale)
                                      : recipe}
                                  </div>
                                )}
                              </Wrapper>
                            </div>
                          </div>
                          <div className='mx-auto mt-1 h-2 w-36 rounded-full border border-[#c8ad8e] bg-[#e9dac6]' />
                        </div>
                      )}
                    </Wrapper>

                    <Wrapper
                      selector={({ value, context }) => {
                        const state = String(value);
                        return {
                          brewing: state.startsWith('brewing'),
                          grinding: state === 'brewing.grinding',
                          extracting: state === 'brewing.extracting',
                          pouring: state === 'brewing.pouring',
                          message: context.message,
                        };
                      }}
                    >
                      {({ brewing, grinding, extracting, pouring, message }) =>
                        brewing ? (
                          <div className='text-2xs mt-4 flex gap-2 font-mono text-[#7a3f1c]'>
                            <span
                              className={grinding ? 'font-bold' : 'text-[#5f4c3c]'}
                            >
                              {translate('pipeline.grind').to(locale)}
                            </span>
                            <span aria-hidden='true'>→</span>
                            <span
                              className={extracting ? 'font-bold' : 'text-[#5f4c3c]'}
                            >
                              {translate('pipeline.extract').to(locale)}
                            </span>
                            <span aria-hidden='true'>→</span>
                            <span
                              className={pouring ? 'font-bold' : 'text-[#5f4c3c]'}
                            >
                              {translate('pipeline.pour').to(locale)}
                            </span>
                          </div>
                        ) : (
                          <div className='text-2xs mt-4 font-mono text-[#5f4c3c]'>
                            {message}
                          </div>
                        )
                      }
                    </Wrapper>
                  </div>
                </div>

                <div className='space-y-4'>
                  <div className='rounded-2xl border border-[#d6c0a5] bg-white/50 p-5'>
                    <div className='flex items-center gap-2 text-[#7a3f1c]'>
                      <Sparkles className='h-4 w-4' />
                      <span className='text-2xs font-mono tracking-widest uppercase'>
                        {translate('recipe.label').to(locale)}
                      </span>
                    </div>
                    <Wrapper
                      selector={({ value }) =>
                        ['off', 'cleaning'].includes(String(value))
                      }
                    >
                      {disabled => (
                        <div className='mt-3 grid grid-cols-2 gap-2'>
                          <button
                            type='button'
                            disabled={disabled}
                            onClick={() => service.send('ESPRESSO')}
                            className='cursor-pointer rounded-xl bg-[#3b2a1f] px-4 py-3 font-sans text-sm font-semibold text-[#f4eadc] transition hover:bg-[#5b402d] disabled:opacity-40'
                          >
                            {translate('recipe.espresso').to(locale)}
                          </button>
                          <button
                            type='button'
                            disabled={disabled}
                            onClick={() => service.send('LATTE')}
                            className='cursor-pointer rounded-xl border border-[#b99a7c] bg-[#eadbc6] px-4 py-3 font-sans text-sm font-semibold text-[#3b2a1f] transition hover:bg-[#f4eadc] disabled:opacity-40'
                          >
                            {translate('recipe.latte').to(locale)}
                          </button>
                        </div>
                      )}
                    </Wrapper>

                    <div className='mt-4 flex gap-2'>
                      <button
                        type='button'
                        onClick={() => service.send('CANCEL')}
                        className='inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#cbb49a] px-3 py-2 font-mono text-xs text-[#6b5546] transition hover:bg-white/60'
                      >
                        <X className='h-3.5 w-3.5' />{' '}
                        {translate('controls.cancelBrew').to(locale)}
                      </button>
                      <button
                        type='button'
                        onClick={() => service.send('CLEAN')}
                        className='cursor-pointer rounded-xl border border-[#cbb49a] px-3 py-2 font-mono text-xs text-[#6b5546] transition hover:bg-white/60'
                      >
                        {translate('controls.clean').to(locale)}
                      </button>
                    </div>

                    <Wrapper
                      selector={({ value, context }) => ({
                        full: context.cup === 'full',
                        drinking: String(value) === 'drinking',
                      })}
                    >
                      {({ full, drinking }) => (
                        <button
                          type='button'
                          disabled={!full}
                          onClick={() => service.send('DRINK')}
                          className='mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#6f4e37] px-4 py-2.5 font-mono text-xs font-bold text-[#f8ecdc] transition hover:bg-[#835c42] disabled:cursor-not-allowed disabled:opacity-40'
                        >
                          <Coffee className='h-3.5 w-3.5' />
                          {drinking
                            ? translate('controls.sipping').to(locale)
                            : full
                              ? translate('controls.drink').to(locale)
                              : translate('controls.drinkDisabled').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                  </div>

                  <div className='rounded-2xl border border-[#d6c0a5] bg-white/50 p-5'>
                    <Wrapper selector={s => s.context.water}>
                      {water => (
                        <>
                          <div className='flex items-center justify-between'>
                            <span className='text-2xs inline-flex items-center gap-2 font-mono tracking-widest text-[#5f4c3c] uppercase'>
                              <Droplets className='h-4 w-4' />{' '}
                              {translate('tanks.water').to(locale)}
                            </span>
                            <span className='font-mono text-sm font-bold text-[#3b2a1f]'>
                              {water}/6
                            </span>
                          </div>
                          <div className='mt-2 h-2 overflow-hidden rounded-full bg-[#d8c1a2]'>
                            <div
                              className='h-full rounded-full bg-[#6f97b5] transition-[width]'
                              style={{ width: `${(water / 6) * 100}%` }}
                            />
                          </div>
                        </>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => s.context.beans}>
                      {beans => (
                        <>
                          <div className='mt-4 flex items-center justify-between'>
                            <span className='text-2xs font-mono tracking-widest text-[#5f4c3c] uppercase'>
                              {translate('tanks.beans').to(locale)}
                            </span>
                            <span className='font-mono text-sm font-bold text-[#3b2a1f]'>
                              {beans}/6
                            </span>
                          </div>
                          <div className='mt-2 h-2 overflow-hidden rounded-full bg-[#d8c1a2]'>
                            <div
                              className='h-full rounded-full bg-[#8a4b2a] transition-[width]'
                              style={{ width: `${(beans / 6) * 100}%` }}
                            />
                          </div>
                        </>
                      )}
                    </Wrapper>
                    <button
                      type='button'
                      onClick={() => service.send('RESTOCK')}
                      className='mt-4 w-full cursor-pointer rounded-xl bg-[#7a3f1c] px-4 py-2.5 font-mono text-xs font-bold text-[#f8ecdc] transition hover:bg-[#8a4a23]'
                    >
                      {translate('tanks.restock').to(locale)}
                    </button>
                  </div>

                  <div className='flex items-center justify-between rounded-2xl border border-[#d6c0a5] bg-white/30 p-4'>
                    <Wrapper selector={s => s.context.message}>
                      {message => (
                        <p className='max-w-xs font-sans text-xs leading-relaxed text-[#6b5546]'>
                          {message}
                        </p>
                      )}
                    </Wrapper>
                    <button
                      type='button'
                      onClick={() => service.send('POWER')}
                      className='inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#cbb49a] p-2.5 text-[#6b5546] transition hover:bg-white/60'
                      aria-label={translate('controls.togglePowerAria').to(locale)}
                    >
                      <Power className='h-4 w-4' />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </LocaleC>
  );
};
