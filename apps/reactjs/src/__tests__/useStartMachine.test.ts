import { useStartMachine } from '@bemedev/app-reactjs';
import { useStartMachine as useStartMachineSubpath } from '@bemedev/app-reactjs/useStartMachine';
import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

const createService = () => {
  const service = {
    status: 'idle',
    start: vi.fn(() => {
      service.status = 'working';
    }),
    stop: vi.fn(() => {
      service.status = 'stopped';
    }),
  };
  return service;
};

describe('#01 => useStartMachine lifecycle', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  test('#00 => the subpath re-exports the same hook', () => {
    expect(useStartMachineSubpath).toBe(useStartMachine);
  });

  test('#01 => starts on mount and stops after unmount', () => {
    vi.useFakeTimers();
    const service = createService();
    const { unmount } = renderHook(() => useStartMachine(service));

    expect(service.start).toHaveBeenCalledTimes(1);
    expect(service.stop).not.toHaveBeenCalled();

    unmount();
    expect(service.stop).not.toHaveBeenCalled();

    vi.advanceTimersByTime(0);
    expect(service.stop).toHaveBeenCalledTimes(1);
  });

  test('#02 => switching service stops the previous one', () => {
    vi.useFakeTimers();
    const first = createService();
    const second = createService();
    const { rerender, unmount } = renderHook(
      ({ service }) => useStartMachine(service),
      { initialProps: { service: first } },
    );

    rerender({ service: second });
    expect(first.stop).toHaveBeenCalledTimes(1);
    expect(second.start).toHaveBeenCalledTimes(1);

    unmount();
    vi.advanceTimersByTime(0);
    expect(second.stop).toHaveBeenCalledTimes(1);
  });
});
