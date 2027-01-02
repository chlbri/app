import { interpret } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { act, renderHook } from '@testing-library/react';
import { describe, expect, test } from 'vite-plus/test';

import { docsMachine } from '../machines/docs';
import { roadmapMachine } from '../machines/roadmap';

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

  test('#00 => initial value is idle', () =>
    expect(result.current.value).toBe('idle'));

  test('#01 => initial attempts is 0', () =>
    expect(result.current.attempts).toBe(0));

  test('#02 => initial canFetch is true', () =>
    expect(result.current.canFetch).toBe(true));

  test('#03 => initial canCancel is false', () =>
    expect(result.current.canCancel).toBe(false));

  test('#04 => initial canRetry is false', () =>
    expect(result.current.canRetry).toBe(false));

  test('#05 => starts the service', () => act(() => service.start()));
  test('#06 => sends FETCH', () => act(() => service.send('FETCH')));

  test('#07 => value is loading', () =>
    expect(result.current.value).toBe('loading'));

  test('#08 => attempts is 1', () => expect(result.current.attempts).toBe(1));

  test('#09 => canCancel is true', () =>
    expect(result.current.canCancel).toBe(true));

  test('#10 => canFail is true', () => expect(result.current.canFail).toBe(true));
  test('#11 => sends FAIL', () => act(() => service.send('FAIL')));
  test('#12 => value is error', () => expect(result.current.value).toBe('error'));
  test('#13 => canRetry is true', () => expect(result.current.canRetry).toBe(true));
  test('#14 => canReset is true', () => expect(result.current.canReset).toBe(true));

  test('#15 => canCancel is false', () =>
    expect(result.current.canCancel).toBe(false));

  test('#16 => sends RETRY', () => act(() => service.send('RETRY')));

  test('#17 => value is loading again', () =>
    expect(result.current.value).toBe('loading'));

  test('#18 => attempts is 2', () => expect(result.current.attempts).toBe(2));
  test('#19 => sends CANCEL', () => act(() => service.send('CANCEL')));

  test('#20 => value is idle again', () =>
    expect(result.current.value).toBe('idle'));

  test('#21 => canFetch is still true', () =>
    expect(result.current.canFetch).toBe(true));

  test('#22 => sends FETCH for the last allowed attempt', () =>
    act(() => service.send('FETCH')));

  test('#23 => sends CANCEL after the last allowed attempt', () =>
    act(() => service.send('CANCEL')));

  test('#24 => attempts is 3', () => expect(result.current.attempts).toBe(3));

  test('#25 => canFetch stays true', () =>
    expect(result.current.canFetch).toBe(true));

  test('#26 => sends FETCH while refused', () => act(() => service.send('FETCH')));
  test('#27 => value stays idle', () => expect(result.current.value).toBe('idle'));
  test('#28 => attempts stays 3', () => expect(result.current.attempts).toBe(3));
  test('#29 => sends RESET', () => act(() => service.send('RESET')));
  test('#30 => attempts is cleared', () => expect(result.current.attempts).toBe(0));

  test('#31 => canFetch is true after reset', () =>
    expect(result.current.canFetch).toBe(true));

  test('#32 => sends FETCH before the delay', () =>
    act(() => service.send('FETCH')));

  test('#33 => waits for the RESOLVE delay', async () => {
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 5_200));
    });
  });

  test('#34 => value is success', () =>
    expect(result.current.value).toBe('success'));

  test('#35 => result contains RESOLVE fired', () =>
    expect(result.current.result).toContain('RESOLVE fired'));

  test('#36 => sends RESET from success', () => act(() => service.send('RESET')));

  test('#37 => value returns to idle', () =>
    expect(result.current.value).toBe('idle'));

  test('#38 => attempts is 0 again', () => expect(result.current.attempts).toBe(0));
  test('#39 => result is cleared', () => expect(result.current.result).toBe(''));
  test('#40 => stops the service', () => act(() => service.stop()));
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

  test('#00 => initial stage is contract', () =>
    expect(result.current.stage).toBe('contract'));

  test('#01 => initial ticks is 0', () => expect(result.current.ticks).toBe(0));
  test('#02 => starts the service', () => act(() => service.start()));
  test('#03 => sends NEXT', () => act(() => service.send('NEXT')));

  test('#04 => stage is generate', () =>
    expect(result.current.stage).toBe('generate'));

  test('#05 => ticks is 1', () => expect(result.current.ticks).toBe(1));
  test('#06 => sends second NEXT', () => act(() => service.send('NEXT')));

  test('#07 => stage is options', () =>
    expect(result.current.stage).toBe('options'));

  test('#08 => ticks is 2', () => expect(result.current.ticks).toBe(2));
  test('#09 => sends PREV', () => act(() => service.send('PREV')));

  test('#10 => stage is generate again', () =>
    expect(result.current.stage).toBe('generate'));

  test('#11 => ticks is 3', () => expect(result.current.ticks).toBe(3));
  test('#12 => sends first PREV', () => act(() => service.send('PREV')));
  test('#13 => sends second PREV', () => act(() => service.send('PREV')));
  test('#14 => stage wraps to app', () => expect(result.current.stage).toBe('app'));
  test('#15 => ticks is 5', () => expect(result.current.ticks).toBe(5));
  test('#16 => sends PREV from app', () => act(() => service.send('PREV')));

  test('#17 => stage is service', () =>
    expect(result.current.stage).toBe('service'));

  test('#18 => ticks is 6', () => expect(result.current.ticks).toBe(6));
  test('#19 => sends NEXT from service', () => act(() => service.send('NEXT')));
  test('#20 => stage is app again', () => expect(result.current.stage).toBe('app'));
  test('#21 => sends NEXT from app', () => act(() => service.send('NEXT')));

  test('#22 => stage wraps to contract', () =>
    expect(result.current.stage).toBe('contract'));

  test('#23 => ticks is 8', () => expect(result.current.ticks).toBe(8));
  test('#24 => stops the service', () => act(() => service.stop()));
});
