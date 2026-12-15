import { decomposeSV, type StateValue } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { Link } from '@tanstack/react-router';
import {
  ArrowLeft,
  Footprints,
  Heart,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Zap,
} from 'lucide-react';

import { translate } from '#/routes/machines/-i18n/machine-character.i18n';
import { useStartMachine } from '#/ui/helpers';
import { useLocale } from '#locale';
import type { FC } from '#types';

import type { CharacterService } from './-service';

/**
 * Props accepted by {@linkcode CharacterPage}.
 */
type Props = { service: CharacterService };

/**
 * Resolves the deepest dotted state path of a state value.
 *
 * Compound states produce an object value such as `{ alive: 'moving' }`, so
 * `String(value)` would yield `[object Object]`. `decomposeSV` expands it into
 * every active path (`alive`, `alive.moving`); the deepest one names the leaf.
 *
 * @param value - Current machine state value.
 *
 * @returns A dotted path such as `alive.moving` or `dead`.
 */
const statePathOf = (value: StateValue) => {
  const paths = decomposeSV(value);
  return paths.reduce(
    (deepest, path) => (path.length > deepest.length ? path : deepest),
    '',
  );
};

/**
 * Maps a machine state value to the sprite pose label.
 *
 * @param value - Current machine state value.
 *
 * @returns The pose name: `defeated`, `attacking`, `airborne`, `moving` or
 * `idle`.
 */
const poseOf = (value: StateValue) => {
  const state = statePathOf(value);
  return state === 'dead'
    ? 'defeated'
    : state === 'alive.attacking'
      ? 'attacking'
      : state === 'alive.jumping'
        ? 'airborne'
        : state === 'alive.moving'
          ? 'moving'
          : 'idle';
};

/**
 * Interactive RPG combat demo.
 *
 * Renders the animated character, its stats and the action controls, showing
 * how inherited parent-state transitions drive the sprite, all powered by the
 * route-provided {@linkcode CharacterService}.
 *
 * @param props - Component props.
 * @param props.service - Synchronous interpreter supplied by the route.
 */
export const CharacterPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Locale: LocaleC } = useLocale();
  const { Wrapper } = useService(service);

  return (
    <LocaleC>
      {locale => (
        <div className='relative flex flex-1 flex-col justify-center overflow-hidden bg-[#0d0a12] text-[#f4f0ff]'>
          <div
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 opacity-20'
            style={{
              backgroundImage:
                'linear-gradient(rgba(166,226,46,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(166,226,46,0.16) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
            }}
          />
          <div className='relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
            <div className='flex flex-wrap items-center justify-between gap-3'>
              <Link
                to='/machines'
                className='hover:text-mono-green inline-flex items-center gap-2 font-mono text-xs text-[#8b8197] transition-colors'
              >
                <ArrowLeft className='h-3.5 w-3.5' />{' '}
                {translate('nav.allMachines').to(locale)}
              </Link>
              <span className='text-2xs rounded border border-[#3a2f48] bg-[#171120] px-3 py-1 font-mono tracking-widest text-[#c0b4d0] uppercase'>
                {translate('hero.badge').to(locale)}
              </span>
            </div>

            <header className='mt-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
              <div>
                <p className='text-mono-green font-mono text-xs tracking-[0.3em] uppercase'>
                  {translate('hero.kicker').to(locale)}
                </p>
                <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-6xl'>
                  {translate('hero.titleLead').to(locale)}
                  <br />
                  <span className='text-mono-green'>
                    {translate('hero.titleTail').to(locale)}
                  </span>
                </h1>
              </div>
              <div className='grid grid-cols-3 gap-2 text-center font-mono'>
                <div className='rounded-lg border border-[#3a2f48] bg-[#171120] px-3 py-2'>
                  <Heart className='text-mono-red mx-auto h-3.5 w-3.5' />
                  <Wrapper selector={s => s.context.hp}>
                    {hp => <p className='mt-1 text-lg font-bold'>{hp}</p>}
                  </Wrapper>
                  <p className='text-3xs text-[#8b8197] uppercase'>
                    {translate('stats.hp').to(locale)}
                  </p>
                </div>
                <div className='rounded-lg border border-[#3a2f48] bg-[#171120] px-3 py-2'>
                  <Zap className='text-mono-yellow mx-auto h-3.5 w-3.5' />
                  <Wrapper selector={s => s.context.stamina}>
                    {stamina => <p className='mt-1 text-lg font-bold'>{stamina}</p>}
                  </Wrapper>
                  <p className='text-3xs text-[#8b8197] uppercase'>
                    {translate('stats.stamina').to(locale)}
                  </p>
                </div>
                <div className='rounded-lg border border-[#3a2f48] bg-[#171120] px-3 py-2'>
                  <Sparkles className='text-mono-purple mx-auto h-3.5 w-3.5' />
                  <Wrapper selector={s => s.context.xp}>
                    {xp => <p className='mt-1 text-lg font-bold'>{xp}</p>}
                  </Wrapper>
                  <p className='text-3xs text-[#8b8197] uppercase'>
                    {translate('stats.xp').to(locale)}
                  </p>
                </div>
              </div>
            </header>

            <div className='mt-9 grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]'>
              <div className='relative flex min-h-120 flex-col justify-between overflow-hidden rounded-3xl border border-[#3a2f48] bg-[#110d18] p-5'>
                <div className='text-2xs flex items-center justify-between font-mono text-[#8b8197]'>
                  <span>{translate('hero.level').to(locale)}</span>
                  <Wrapper
                    selector={({ value }) => ({
                      pose: poseOf(value),
                      dead: statePathOf(value) === 'dead',
                    })}
                  >
                    {({ pose, dead }) => (
                      <span className={dead ? 'text-mono-red' : 'text-mono-green'}>
                        {pose}
                      </span>
                    )}
                  </Wrapper>
                </div>

                <div className='relative flex flex-1 items-center justify-center'>
                  <Wrapper
                    selector={({ value }) => {
                      const state = statePathOf(value);
                      return {
                        dead: state === 'dead',
                        attacking: state === 'alive.attacking',
                      };
                    }}
                  >
                    {({ dead, attacking }) => (
                      <div
                        aria-hidden='true'
                        className={`absolute h-56 w-56 rounded-full blur-2xl transition-colors ${
                          dead
                            ? 'bg-mono-red/10'
                            : attacking
                              ? 'bg-mono-yellow/15'
                              : 'bg-mono-green/10'
                        }`}
                      />
                    )}
                  </Wrapper>
                  <Wrapper
                    selector={({ value }) => {
                      const state = statePathOf(value);
                      return {
                        jumping: state === 'alive.jumping',
                        moving: state === 'alive.moving',
                        dead: state === 'dead',
                      };
                    }}
                  >
                    {({ jumping, moving, dead }) => (
                      <div
                        className={`relative transition-transform duration-300 ${
                          jumping ? '-translate-y-8' : moving ? 'translate-x-6' : ''
                        } ${dead ? 'rotate-90 opacity-50 grayscale' : ''}`}
                      >
                        <div className='border-mono-yellow mx-auto h-6 w-6 rounded-full border-2 bg-[#2a2038]' />
                        <div className='border-mono-green/70 mx-auto mt-1 h-20 w-16 rounded-lg border-2 bg-linear-to-b from-[#2f4b24] to-[#1d2e17]' />
                        <div className='mx-auto mt-1 flex w-16 justify-between'>
                          <span className='h-14 w-4 rounded-b bg-[#2a2038]' />
                          <span className='h-14 w-4 rounded-b bg-[#2a2038]' />
                        </div>
                        <Wrapper
                          selector={s => statePathOf(s.value) === 'alive.attacking'}
                        >
                          {attacking => (
                            <Swords
                              className={`absolute top-8 -right-9 h-10 w-10 transition-transform ${
                                attacking
                                  ? 'text-mono-yellow rotate-45'
                                  : 'rotate-0 text-[#6b6178]'
                              }`}
                            />
                          )}
                        </Wrapper>
                      </div>
                    )}
                  </Wrapper>
                </div>

                <div className='space-y-2'>
                  <Wrapper selector={s => s.context.hp}>
                    {hp => (
                      <div>
                        <div className='text-2xs flex justify-between font-mono text-[#8b8197]'>
                          <span>{translate('stats.health').to(locale)}</span>
                          <span>{hp}/100</span>
                        </div>
                        <div className='mt-1 h-2.5 overflow-hidden rounded-full bg-[#2a2038]'>
                          <div
                            className='from-mono-red to-mono-orange h-full rounded-full bg-linear-to-r transition-[width]'
                            style={{ width: `${hp}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => s.context.stamina}>
                    {stamina => (
                      <div>
                        <div className='text-2xs flex justify-between font-mono text-[#8b8197]'>
                          <span>{translate('stats.stamina').to(locale)}</span>
                          <span>{stamina}/100</span>
                        </div>
                        <div className='mt-1 h-2 overflow-hidden rounded-full bg-[#2a2038]'>
                          <div
                            className='from-mono-yellow to-mono-green h-full rounded-full bg-linear-to-r transition-[width]'
                            style={{ width: `${stamina}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </Wrapper>
                </div>
              </div>

              <aside className='space-y-4'>
                <div className='rounded-2xl border border-[#3a2f48] bg-[#171120] p-5'>
                  <p className='text-2xs font-mono tracking-widest text-[#8b8197] uppercase'>
                    {translate('actions.title').to(locale)}
                  </p>
                  <div className='mt-3 grid grid-cols-2 gap-2'>
                    <Wrapper selector={s => statePathOf(s.value) !== 'alive.idle'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('MOVE')}
                          disabled={disabled}
                          className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3a2f48] py-2.5 font-mono text-xs transition hover:bg-[#22182f] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Footprints className='text-mono-cyan h-4 w-4' />{' '}
                          {translate('actions.move').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) !== 'alive.moving'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('RETURN')}
                          disabled={disabled}
                          className='cursor-pointer rounded-xl border border-[#3a2f48] py-2.5 font-mono text-xs transition hover:bg-[#22182f] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          {translate('actions.return').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={s => {
                        const state = statePathOf(s.value);
                        return state === 'dead' || state === 'alive.jumping';
                      }}
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('JUMP')}
                          disabled={disabled}
                          className='cursor-pointer rounded-xl border border-[#3a2f48] py-2.5 font-mono text-xs transition hover:bg-[#22182f] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          {translate('actions.jump').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={s => statePathOf(s.value) !== 'alive.jumping'}
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('LAND')}
                          disabled={disabled}
                          className='cursor-pointer rounded-xl border border-[#3a2f48] py-2.5 font-mono text-xs transition hover:bg-[#22182f] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          {translate('actions.land').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={({ value, context }) => {
                        const state = statePathOf(value);
                        return (
                          state === 'dead' ||
                          state === 'alive.attacking' ||
                          context.stamina < 20
                        );
                      }}
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('ATTACK')}
                          disabled={disabled}
                          className='bg-mono-green inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 font-mono text-xs font-bold text-[#0d0a12] transition hover:bg-[#b9f054] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Swords className='h-4 w-4' />{' '}
                          {translate('actions.attack').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper
                      selector={({ value, context }) =>
                        statePathOf(value) === 'dead' || context.stamina >= 100
                      }
                    >
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('REFILL')}
                          disabled={disabled}
                          className='text-mono-yellow inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#4c4a2a] bg-[#242112] py-2.5 font-mono text-xs transition hover:bg-[#2f2b18] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Zap className='h-4 w-4' />{' '}
                          {translate('actions.refill').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) === 'dead'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('HIT')}
                          disabled={disabled}
                          className='text-mono-red inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a2d3a] bg-[#1c0f17] py-2.5 font-mono text-xs transition hover:bg-[#2a1620] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Shield className='h-4 w-4' />{' '}
                          {translate('actions.takeHit').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) === 'dead'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('HEAL')}
                          disabled={disabled}
                          className='text-mono-green cursor-pointer rounded-xl border border-[#4c6b2a] bg-[#1c2a12] py-2.5 font-mono text-xs transition hover:bg-[#263a19] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          {translate('actions.heal').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                    <Wrapper selector={s => statePathOf(s.value) !== 'dead'}>
                      {disabled => (
                        <button
                          type='button'
                          onClick={() => service.send('REVIVE')}
                          disabled={disabled}
                          className='text-mono-red inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a2d3a] bg-[#1c0f17] py-2.5 font-mono text-xs transition hover:bg-[#2a1620] disabled:cursor-not-allowed disabled:opacity-30'
                        >
                          <Skull className='h-4 w-4' />{' '}
                          {translate('actions.revive').to(locale)}
                        </button>
                      )}
                    </Wrapper>
                  </div>
                </div>

                <div className='rounded-2xl border border-[#3a2f48] bg-[#171120] p-5'>
                  <p className='text-2xs font-mono tracking-widest text-[#8b8197] uppercase'>
                    {translate('log.title').to(locale)}
                  </p>
                  <Wrapper selector={s => s.context.message}>
                    {message => (
                      <p className='mt-2 min-h-12 font-sans text-sm leading-relaxed text-[#c8bed8]'>
                        {message}
                      </p>
                    )}
                  </Wrapper>
                  <div className='text-3xs mt-3 flex flex-wrap gap-1.5 font-mono'>
                    <Wrapper selector={s => poseOf(s.value)}>
                      {pose => (
                        <span className='text-mono-green rounded border border-[#3a2f48] px-2 py-1'>
                          alive.{pose === 'defeated' ? '—' : pose}
                        </span>
                      )}
                    </Wrapper>
                    <span className='rounded border border-[#3a2f48] px-2 py-1 text-[#8b8197]'>
                      inherited HIT
                    </span>
                    <span className='rounded border border-[#3a2f48] px-2 py-1 text-[#8b8197]'>
                      entry: spendStamina
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          </div>
        </div>
      )}
    </LocaleC>
  );
};
