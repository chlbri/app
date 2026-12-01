import type { FC } from '#types';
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
import { MachineFooter, useStartMachine } from '../-components/shared';
import type { CharacterService } from './-service';

type Props = { service: CharacterService };

const poseOf = (state: string) =>
  state === 'dead'
    ? 'defeated'
    : state === 'alive.attacking'
      ? 'attacking'
      : state === 'alive.jumping'
        ? 'airborne'
        : state === 'alive.moving'
          ? 'moving'
          : 'idle';

export const CharacterPage: FC<Props> = ({ service }) => {
  useStartMachine(service);
  const { Wrapper } = useService(service);

  return (
    <>
      <div className='relative overflow-hidden bg-[#0d0a12] text-[#f4f0ff]'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute inset-0 opacity-20'
          style={{
            backgroundImage:
              'linear-gradient(rgba(166,226,46,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(166,226,46,0.16) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
          }}
        />
        <div className='relative mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14'>
          <div className='flex flex-wrap items-center justify-between gap-3'>
            <Link
              to='/machines'
              className='inline-flex items-center gap-2 font-mono text-xs text-[#8b8197] transition-colors hover:text-[#a6e22e]'
            >
              <ArrowLeft className='h-3.5 w-3.5' /> All machines
            </Link>
            <span className='text-2xs rounded border border-[#3a2f48] bg-[#171120] px-3 py-1 font-mono tracking-widest text-[#c0b4d0] uppercase'>
              alive is a parent state
            </span>
          </div>

          <header className='mt-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between'>
            <div>
              <p className='font-mono text-xs tracking-[0.3em] text-[#a6e22e] uppercase'>
                // training grounds
              </p>
              <h1 className='mt-2 font-sans text-5xl font-extrabold tracking-tight sm:text-6xl'>
                The hero is a
                <br />
                <span className='text-[#a6e22e]'>tree.</span>
              </h1>
            </div>
            <div className='grid grid-cols-3 gap-2 text-center font-mono'>
              <div className='rounded-lg border border-[#3a2f48] bg-[#171120] px-3 py-2'>
                <Heart className='mx-auto h-3.5 w-3.5 text-[#ff7b9c]' />
                <Wrapper selector={s => s.context.hp}>
                  {hp => <p className='mt-1 text-lg font-bold'>{hp}</p>}
                </Wrapper>
                <p className='text-3xs text-[#8b8197] uppercase'>hp</p>
              </div>
              <div className='rounded-lg border border-[#3a2f48] bg-[#171120] px-3 py-2'>
                <Zap className='mx-auto h-3.5 w-3.5 text-[#e6db74]' />
                <Wrapper selector={s => s.context.stamina}>
                  {stamina => <p className='mt-1 text-lg font-bold'>{stamina}</p>}
                </Wrapper>
                <p className='text-3xs text-[#8b8197] uppercase'>stamina</p>
              </div>
              <div className='rounded-lg border border-[#3a2f48] bg-[#171120] px-3 py-2'>
                <Sparkles className='mx-auto h-3.5 w-3.5 text-[#ae81ff]' />
                <Wrapper selector={s => s.context.xp}>
                  {xp => <p className='mt-1 text-lg font-bold'>{xp}</p>}
                </Wrapper>
                <p className='text-3xs text-[#8b8197] uppercase'>xp</p>
              </div>
            </div>
          </header>

          <div className='mt-9 grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]'>
            <div className='relative flex min-h-[30rem] flex-col justify-between overflow-hidden rounded-3xl border border-[#3a2f48] bg-[#110d18] p-5'>
              <div className='text-2xs flex items-center justify-between font-mono text-[#8b8197]'>
                <span>LV 07 · swordsman</span>
                <Wrapper
                  selector={({ value }) => ({
                    pose: poseOf(String(value)),
                    dead: String(value) === 'dead',
                  })}
                >
                  {({ pose, dead }) => (
                    <span className={dead ? 'text-[#ff7b9c]' : 'text-[#a6e22e]'}>
                      {pose}
                    </span>
                  )}
                </Wrapper>
              </div>

              <div className='relative flex flex-1 items-center justify-center'>
                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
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
                          ? 'bg-[#ff7b9c]/10'
                          : attacking
                            ? 'bg-[#e6db74]/15'
                            : 'bg-[#a6e22e]/10'
                      }`}
                    />
                  )}
                </Wrapper>
                <Wrapper
                  selector={({ value }) => {
                    const state = String(value);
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
                      <div className='mx-auto h-6 w-6 rounded-full border-2 border-[#e6db74] bg-[#2a2038]' />
                      <div className='mx-auto mt-1 h-20 w-16 rounded-lg border-2 border-[#a6e22e]/70 bg-gradient-to-b from-[#2f4b24] to-[#1d2e17]' />
                      <div className='mx-auto mt-1 flex w-16 justify-between'>
                        <span className='h-14 w-4 rounded-b bg-[#2a2038]' />
                        <span className='h-14 w-4 rounded-b bg-[#2a2038]' />
                      </div>
                      <Wrapper selector={s => String(s.value) === 'alive.attacking'}>
                        {attacking => (
                          <Swords
                            className={`absolute top-8 -right-9 h-10 w-10 transition-transform ${
                              attacking
                                ? 'rotate-45 text-[#e6db74]'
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
                        <span>health</span>
                        <span>{hp}/100</span>
                      </div>
                      <div className='mt-1 h-2.5 overflow-hidden rounded-full bg-[#2a2038]'>
                        <div
                          className='h-full rounded-full bg-gradient-to-r from-[#ff7b9c] to-[#fd971f] transition-all'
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
                        <span>stamina</span>
                        <span>{stamina}/100</span>
                      </div>
                      <div className='mt-1 h-2 overflow-hidden rounded-full bg-[#2a2038]'>
                        <div
                          className='h-full rounded-full bg-gradient-to-r from-[#e6db74] to-[#a6e22e] transition-all'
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
                  actions
                </p>
                <div className='mt-3 grid grid-cols-2 gap-2'>
                  <Wrapper selector={s => String(s.value) !== 'alive.idle'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('MOVE')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#3a2f48] py-2.5 font-mono text-xs transition hover:bg-[#22182f] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <Footprints className='h-4 w-4 text-[#66d9ef]' /> MOVE
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'alive.moving'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('STOP')}
                        disabled={disabled}
                        className='cursor-pointer rounded-xl border border-[#3a2f48] py-2.5 font-mono text-xs transition hover:bg-[#22182f] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        STOP
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper
                    selector={s => {
                      const state = String(s.value);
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
                        JUMP
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'alive.jumping'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('LAND')}
                        disabled={disabled}
                        className='cursor-pointer rounded-xl border border-[#3a2f48] py-2.5 font-mono text-xs transition hover:bg-[#22182f] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        LAND
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper
                    selector={({ value, context }) => {
                      const state = String(value);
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
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#a6e22e] py-2.5 font-mono text-xs font-bold text-[#0d0a12] transition hover:bg-[#b9f054] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <Swords className='h-4 w-4' /> ATTACK
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) === 'dead'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('HIT')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a2d3a] bg-[#1c0f17] py-2.5 font-mono text-xs text-[#ff7b9c] transition hover:bg-[#2a1620] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <Shield className='h-4 w-4' /> TAKE HIT
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) === 'dead'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('HEAL')}
                        disabled={disabled}
                        className='cursor-pointer rounded-xl border border-[#4c6b2a] bg-[#1c2a12] py-2.5 font-mono text-xs text-[#a6e22e] transition hover:bg-[#263a19] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        HEAL +30
                      </button>
                    )}
                  </Wrapper>
                  <Wrapper selector={s => String(s.value) !== 'dead'}>
                    {disabled => (
                      <button
                        type='button'
                        onClick={() => service.send('REVIVE')}
                        disabled={disabled}
                        className='inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#5a2d3a] bg-[#1c0f17] py-2.5 font-mono text-xs text-[#ff7b9c] transition hover:bg-[#2a1620] disabled:cursor-not-allowed disabled:opacity-30'
                      >
                        <Skull className='h-4 w-4' /> REVIVE
                      </button>
                    )}
                  </Wrapper>
                </div>
              </div>

              <div className='rounded-2xl border border-[#3a2f48] bg-[#171120] p-5'>
                <p className='text-2xs font-mono tracking-widest text-[#8b8197] uppercase'>
                  combat log
                </p>
                <Wrapper selector={s => s.context.message}>
                  {message => (
                    <p className='mt-2 min-h-12 font-sans text-sm leading-relaxed text-[#c8bed8]'>
                      {message}
                    </p>
                  )}
                </Wrapper>
                <div className='text-3xs mt-3 flex flex-wrap gap-1.5 font-mono'>
                  <Wrapper selector={s => poseOf(String(s.value))}>
                    {pose => (
                      <span className='rounded border border-[#3a2f48] px-2 py-1 text-[#a6e22e]'>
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

      <MachineFooter slug='character' />
    </>
  );
};
