import { interpret } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, test } from 'vite-plus/test';
import _machine from './common.machine';

afterEach(cleanup);

const machine = _machine.provideOptions(({ assign }) => ({
  actions: { increment: assign('count', ({ context }) => context.count + 1) },
}));

describe('#01 => Wrapper hook option', () => {
  const service = interpret(machine, { context: { count: 0 } });

  function Demo() {
    const hooks = useService(service);

    return hooks.Wrapper({
      selector: s => s.context.count,
      hook: () => {
        const [offset] = useState(100);
        return offset;
      },
      children: (count, offset) => <span>{`wrapper:${count + offset}`}</span>,
    });
  }

  test('#00 => renders the selection with the hook output and updates', () => {
    render(<Demo />);

    expect(screen.getByText('wrapper:100')).toBeTruthy();

    act(() => service.start());
    act(() => service.send('START'));
    act(() => service.send('INC'));

    expect(screen.getByText('wrapper:101')).toBeTruthy();

    act(() => service.stop());
  });
});

describe('#02 => useService stability', () => {
  const service = interpret(machine, { context: { count: 0 } });

  test('#00 => keeps wrap and Wrapper identities across renders', () => {
    const { result, rerender } = renderHook(() => useService(service));
    const first = result.current;

    rerender();

    expect(result.current.wrap).toBe(first.wrap);
    expect(result.current.Wrapper).toBe(first.Wrapper);
  });
});
