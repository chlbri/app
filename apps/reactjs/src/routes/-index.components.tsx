import { expandFn } from '@bemedev/app-contract/bemedev';
import { useService } from '@bemedev/app-reactjs';
import { wrap } from '@bemedev/hook-wrapper';
import {
  ChevronDown,
  Code2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

import type { Service } from '#/machines/counter';
import { TEST_LOGS } from '#/machines/counter.fixtures';
import { cn } from '#/ui/cn';

import { Button } from '../ui/components/button';
import { Expand } from '../ui/components/Expand';

export const useComponents = expandFn(
  (service: Service) => {
    const hooks = useService(service);

    const FullStateWrapper: React.FC<{
      defaultOpen?: boolean;
      className?: string;
    }> = ({ defaultOpen = false, className }) => {
      const getJSon = () => JSON.stringify(service.state, null, 2);
      const [json, _setJson] = useState(getJSon);
      const setJson = () => _setJson(getJSon);

      return (
        <Expand
          id='full-state-json'
          defaultOpen={defaultOpen}
          className={cn('border-slate-800 bg-slate-900/60 shadow-lg', className)}
          title={({ isOpen }) => (
            <div className='flex w-full cursor-pointer items-center justify-between bg-slate-900 px-4 py-3 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/80'>
              <div className='flex items-center space-x-2.5'>
                <Code2 className='size-4 text-yellow-700' />
                <h2 className='font-semibold text-slate-200'>Full State JSON</h2>
              </div>

              <div className='flex items-center space-x-2'>
                <span className='text-xs font-medium text-slate-400'>
                  {isOpen ? 'Hide State' : 'Show State'}
                </span>

                <ChevronDown
                  className={cn(
                    'size-4 text-slate-400 transition-transform duration-300',
                    { 'rotate-180': isOpen },
                  )}
                />
              </div>
            </div>
          )}

          content={
            <div className='group relative border-t border-slate-800 bg-slate-950 p-4'>
              <button
                type='button'
                onClick={e => {
                  e.stopPropagation();
                  setJson();
                }}
                className='absolute top-3 right-3 z-10 flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 font-sans text-xs text-slate-300 transition-all hover:bg-slate-700'
                title='Fetch current machine state'
              >
                <RefreshCw className='h-3.5 w-3.5 text-yellow-700' />
                <span>Refresh</span>
              </button>
              <pre className='max-h-64 overflow-x-auto p-2 font-mono text-xs leading-relaxed text-yellow-200/90 selection:bg-yellow-200/30'>
                {json}
              </pre>
            </div>
          }
        />
      );
    };

    const Status = hooks.wrap.noParams(
      s => s.status,
      value => <span className='font-semibold text-white capitalize'>{value}</span>,
    );

    const Count = hooks.wrap.noParams(
      s => s.context.count,
      value => value,
    );

    const Speed = hooks.wrap.noParams(
      s => s.context.speed,
      value => value,
    );

    const StateValue = hooks.wrap(s => JSON.stringify(s.value, null, 2));

    const StateIdle = hooks.wrap.noParams(
      s => {
        const isIdle = s.value === 'idle';
        const isReady = s.status !== 'idle' && s.status !== 'stopped';
        return isReady && isIdle;
      },
      open => (
        <div
          className={cn(
            `rounded-xl border p-4 transition-all`,
            open
              ? 'bg-cyan-950/40 border-cyan-500/50 shadow-md shadow-cyan-500/10'
              : 'bg-slate-900/40 border-slate-800 opacity-60',
          )}
        >
          <div className='mb-1 text-xs text-slate-400'>State 1</div>
          <div className='text-lg font-bold text-cyan-400'>idle</div>
          <div className='mt-2 text-xs text-slate-500'>Initial State</div>
        </div>
      ),
    );

    const StateActive = hooks.wrap.noParams(
      s => {
        const isIdle = s.value === 'active';
        const isReady = s.status !== 'idle' && s.status !== 'stopped';
        return isReady && isIdle;
      },
      open => (
        <div
          className={cn(
            'p-4 rounded-xl border transition-all',
            open
              ? 'bg-teal-950/40 border-teal-500/50 shadow-md shadow-teal-500/10'
              : 'bg-slate-900/40 border-slate-800 opacity-60',
          )}
        >
          <div className='mb-1 text-xs text-slate-400'>State 2 (Nested)</div>
          <div className='text-lg font-bold text-teal-400'>active</div>
          <StateValue
            children={stateValue => (
              <div className='mt-2 truncate text-xs text-slate-400'>
                {stateValue}
              </div>
            )}
          />
        </div>
      ),
    );

    const StateFinal = hooks.wrap.noParams(
      s => {
        const isFinal = s.value === 'final';
        const isReady = s.status !== 'idle' && s.status !== 'stopped';
        return isReady && isFinal;
      },
      open => (
        <div
          className={cn(
            `rounded-xl border p-4 transition-all`,
            open
              ? 'bg-rose-950/40 border-rose-500/50 shadow-md shadow-rose-500/10'
              : 'bg-slate-900/40 border-slate-800 opacity-60',
          )}
        >
          <div className='mb-1 text-xs text-slate-400'>State 3</div>
          <div className='text-lg font-bold text-rose-400'>final</div>
          <div className='mt-2 text-xs text-slate-500'>Terminal State</div>
        </div>
      ),
    );

    const StartStop = hooks.wrap.noParams(
      s => s.status !== 'idle' && s.status !== 'stopped',
      isReady =>
        isReady ? (
          <Button
            variant='destructive'
            size='sm'
            onClick={service.stop}
            className='gap-1.5'
          >
            <Square className='size-4' /> Stop
          </Button>
        ) : (
          <Button
            variant='default'
            size='sm'
            onClick={service.start}
            className='gap-1.5'
          >
            <Play className='size-4' /> Start
          </Button>
        ),
    );

    const ActivateCounters = hooks.wrap.noParams(
      s => {
        const canStart = service.canEvents('START');
        const isReady = s.status !== 'idle' && s.status !== 'stopped';
        return !isReady || !canStart;
      },
      disabled => (
        <Button
          variant='default'
          onClick={sendEvent('START')}
          disabled={disabled}
          className='flex min-w-max space-x-2'
        >
          <Play className='size-4' /> ACTIVATE COUNTERS
        </Button>
      ),
    );

    const CanStop = hooks.wrap(s => {
      const canStop = service.canEvents('STOP');
      const isReady = s.status !== 'idle' && s.status !== 'stopped';
      return !isReady || !canStop;
    });

    const Reset = hooks.wrap.noParams(
      s => {
        const isReady = s.status !== 'idle' && s.status !== 'stopped';
        const canReset = service.canEvents('RESET');
        return isReady && canReset;
      },
      canReset =>
        canReset && (
          <div className='mt-4 flex justify-end border-t border-slate-800 pt-4'>
            <Button
              variant='outline'
              onClick={sendEvent('RESET')}
              className='gap-2 border-emerald-500/30 text-emerald-400'
            >
              <RotateCcw className='size-4' /> Reset Machine to Idle
            </Button>
          </div>
        ),
    );

    const sendEvent = (event: Parameters<typeof service.send>[0]) => {
      return () => service.send(event);
    };

    return {
      FullStateWrapper,
      Status,
      Count,
      Speed,
      StateValue,
      StateIdle,
      StateActive,
      StateFinal,
      StartStop,
      ActivateCounters,
      CanStop,
      Reset,
      sendEvent,
      service,
    };
  },
  {
    test: (service: Service) => {
      const all = useComponents(service);
      const tests = TEST_LOGS(service, 350);

      const StartStopTests = wrap.noParams(
        () => {
          const [state, setState] = useState(tests.state);
          useEffect(() => tests.pause as any, []);
          tests.subscribe(setState);
          const isRunning = state === 'active';

          const onClick = useCallback(() => {
            if (isRunning) tests.pause();
            else tests.resume();
          }, [isRunning]);

          return { isRunning, onClick };
        },
        ({ isRunning, onClick }) => {
          return (
            <button
              type='button'
              onClick={onClick}
              className={cn(
                'group relative inline-flex items-center justify-center overflow-hidden rounded-xl p-0.5 font-medium text-white shadow-lg transition-all duration-300 hover:scale-[1.03] active:scale-[0.97] cursor-pointer',
                isRunning
                  ? 'bg-linear-to-r from-emerald-500 via-teal-500 to-cyan-500 shadow-emerald-500/25 hover:shadow-emerald-500/40'
                  : 'bg-linear-to-r from-indigo-600 via-blue-600 to-cyan-600 shadow-indigo-500/25 hover:shadow-indigo-500/40',
              )}
            >
              <span className='absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100' />
              <div className='relative flex items-center gap-2.5 rounded-[10px] bg-slate-950/60 px-3.5 py-1.5 backdrop-blur-md transition-colors group-hover:bg-transparent'>
                {isRunning ? (
                  <>
                    <div className='relative flex h-2.5 w-2.5 items-center justify-center'>
                      <span className='absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75' />
                      <span className='relative inline-flex h-2 w-2 rounded-full bg-emerald-400' />
                    </div>
                    <Pause className='h-3.5 w-3.5 fill-emerald-300 text-emerald-300 transition-transform group-hover:scale-110' />
                    <div className='flex flex-col text-left'>
                      <span className='text-[9px] leading-none font-bold tracking-wider text-emerald-300 uppercase'>
                        Tests Running
                      </span>
                      <span className='text-xs leading-tight font-extrabold text-white'>
                        Pause Tests
                      </span>
                    </div>
                  </>
                ) : (
                  <>
                    <Play className='h-3.5 w-3.5 animate-pulse text-cyan-300' />
                    <div className='flex flex-col text-left'>
                      <span className='text-[9px] leading-none font-bold tracking-wider text-cyan-300 uppercase'>
                        Tests Stopped
                      </span>
                      <span className='text-xs leading-tight font-extrabold text-white'>
                        Start Tests
                      </span>
                    </div>
                  </>
                )}
              </div>
            </button>
          );
        },
      );

      const FullStateWrapper: React.FC<{
        defaultOpen?: boolean;
        className?: string;
      }> = ({ defaultOpen = false, className }) => {
        const json = useService(service).state({
          selector: s => JSON.stringify(s, null, 2),
        });

        return (
          <Expand
            id='full-state-json'
            defaultOpen={defaultOpen}
            className={cn('border-slate-800 bg-slate-900/60 shadow-lg', className)}
            title={({ isOpen }) => (
              <div className='flex w-full cursor-pointer items-center justify-between bg-slate-900 px-4 py-3 text-sm font-medium text-slate-300 transition-colors hover:bg-slate-800/80'>
                <div className='flex items-center space-x-2.5'>
                  <Code2 className='size-4 text-yellow-700' />
                  <h2 className='font-semibold text-slate-200'>Full State JSON</h2>
                </div>

                <div className='flex items-center space-x-2'>
                  <span className='text-xs font-medium text-slate-400'>
                    {isOpen ? 'Hide State' : 'Show State'}
                  </span>

                  <ChevronDown
                    className={cn(
                      'size-4 text-slate-400 transition-transform duration-300',
                      { 'rotate-180': isOpen },
                    )}
                  />
                </div>
              </div>
            )}

            content={
              <div className='group relative border-t border-slate-800 bg-slate-950 p-4'>
                <pre className='max-h-64 overflow-x-auto p-2 font-mono text-xs leading-relaxed text-yellow-200/90 selection:bg-yellow-200/30'>
                  {json}
                </pre>
              </div>
            }
          />
        );
      };

      useEffect(service.resume, []);
      return { ...all, FullStateWrapper, StartStopTests };
    },
  },
);
