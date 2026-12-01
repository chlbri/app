import { interpret } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vite-plus/test';

import { docsMachine } from '../machines/docs/docs';
import { roadmapMachine } from '../machines/docs/roadmap';

describe('#01 => docsMachine — the home page playground', () => {
  const service = interpret(docsMachine, {
    context: { attempts: 0, result: '', startedAt: '' },
  });

  const { result } = renderHook(() => {
    const hooks = useService(service);
    return {
      value: hooks.state({ selector: s => s.value }),
      attempts: hooks.state({ selector: s => s.context.attempts }),
      result: hooks.state({ selector: s => s.context.result }),
      canFetch: hooks.can('FETCH'),
      canCancel: hooks.can('CANCEL'),
      canFail: hooks.can('FAIL'),
      canRetry: hooks.can('RETRY'),
      canReset: hooks.can('RESET'),
    };
  });

  test('#00 => initial state is idle, FETCH is allowed', () => {
    expect(result.current.value).toBe('idle');
    expect(result.current.attempts).toBe(0);
    expect(result.current.canFetch).toBe(true);
    expect(result.current.canCancel).toBe(false);
    expect(result.current.canRetry).toBe(false);
  });

  test('#01 => starts the service', () => act(() => service.start()));

  test('#02 => sends FETCH', () => act(() => service.send('FETCH')));

  test('#03 => transitions to loading, attempts increments', () => {
    expect(result.current.value).toBe('loading');
    expect(result.current.attempts).toBe(1);
    expect(result.current.canCancel).toBe(true);
    expect(result.current.canFail).toBe(true);
  });

  test('#04 => sends FAIL — short-circuits the delayed transition', () =>
    act(() => service.send('FAIL')));

  test('#05 => transitions to error', () => {
    expect(result.current.value).toBe('error');
    expect(result.current.canRetry).toBe(true);
    expect(result.current.canReset).toBe(true);
    expect(result.current.canCancel).toBe(false);
  });

  test('#06 => sends RETRY', () => act(() => service.send('RETRY')));

  test('#07 => back to loading, attempts is 2', () => {
    expect(result.current.value).toBe('loading');
    expect(result.current.attempts).toBe(2);
  });

  test('#08 => sends CANCEL — leaves loading, timer discarded', () =>
    act(() => service.send('CANCEL')));

  test('#09 => back to idle, FETCH still allowed', () => {
    expect(result.current.value).toBe('idle');
    expect(result.current.canFetch).toBe(true);
  });

  test('#10 => fetches the last allowed attempt, then cancels', () => {
    act(() => service.send('FETCH'));
    act(() => service.send('CANCEL'));
    expect(result.current.attempts).toBe(3);
  });

  test('#11 => can(FETCH) stays true: can is structural', () => {
    // canEvents only checks that the active state declares the event.
    // Whether the guard lets it fire is decided when the event is sent.
    expect(result.current.canFetch).toBe(true);
  });

  test('#12 => FETCH is refused by the guard, no action runs', () => {
    act(() => service.send('FETCH'));
    expect(result.current.value).toBe('idle');
    expect(result.current.attempts).toBe(3);
  });

  test('#13 => RESET clears the attempts counter', () => {
    act(() => service.send('RESET'));
    expect(result.current.attempts).toBe(0);
    expect(result.current.canFetch).toBe(true);
  });

  test('#14 => after RESOLVE fires automatically once the delay elapses', async () => {
    act(() => service.send('FETCH'));

    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 2000));
    });

    expect(result.current.value).toBe('success');
    expect(result.current.result).toContain('RESOLVE fired');
  });

  test('#15 => RESET from success returns to idle', () => {
    act(() => service.send('RESET'));
    expect(result.current.value).toBe('idle');
    expect(result.current.attempts).toBe(0);
    expect(result.current.result).toBe('');
  });

  test('#16 => stops the service', () => act(() => service.stop()));
});

describe('#02 => roadmapMachine — the roadmap stepper', () => {
  const service = interpret(roadmapMachine, { context: { ticks: 0 } });

  const { result } = renderHook(() => {
    const hooks = useService(service);
    return {
      stage: hooks.state({ selector: s => s.value }),
      ticks: hooks.state({ selector: s => s.context.ticks }),
    };
  });

  test('#00 => initial stage is contract, no transition observed', () => {
    expect(result.current.stage).toBe('contract');
    expect(result.current.ticks).toBe(0);
  });

  test('#01 => starts the service', () => act(() => service.start()));

  test('#02 => NEXT moves to generate', () => act(() => service.send('NEXT')));

  test('#03 => stage is generate, ticks counted', () => {
    expect(result.current.stage).toBe('generate');
    expect(result.current.ticks).toBe(1);
  });

  test('#04 => NEXT moves to options', () => act(() => service.send('NEXT')));

  test('#05 => stage is options', () => {
    expect(result.current.stage).toBe('options');
    expect(result.current.ticks).toBe(2);
  });

  test('#06 => PREV moves back to generate', () => act(() => service.send('PREV')));

  test('#07 => stage is generate again, ticks counted', () => {
    expect(result.current.stage).toBe('generate');
    expect(result.current.ticks).toBe(3);
  });

  test('#08 => PREV twice wraps around to app', () => {
    act(() => service.send('PREV'));
    act(() => service.send('PREV'));
    expect(result.current.stage).toBe('app');
    expect(result.current.ticks).toBe(5);
  });

  test('#09 => PREV from app moves back to service', () => {
    act(() => service.send('PREV'));
    expect(result.current.stage).toBe('service');
    expect(result.current.ticks).toBe(6);
  });

  test('#10 => NEXT returns to app, then wraps to contract', () => {
    act(() => service.send('NEXT'));
    expect(result.current.stage).toBe('app');
    act(() => service.send('NEXT'));
    expect(result.current.stage).toBe('contract');
    expect(result.current.ticks).toBe(8);
  });

  test('#11 => stops the service', () => act(() => service.stop()));
});
