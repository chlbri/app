import { interpret } from '@bemedev/app';
import { useService } from '@bemedev/app-reactjs';
import { act, render, renderHook, screen } from '@testing-library/react';
import { useState } from 'react';
import { describe, expect, test } from 'vite-plus/test';

import _machine from './common.machine';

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

  const { result, rerender } = renderHook(() => useService(service));
  const first = result.current;
  const delta: { d?: number } = {};

  const Expected = first.wrap.noParams(
    () => 3,
    d => (delta.d = d),
  );

  test('#00 => does not set delta before rendering', () => {
    expect(delta.d).toBeUndefined();
  });

  test('#01 => renders the wrapped component', () => render(<Expected />));
  test('#02 => sets delta after rendering', () => expect(delta.d).toBe(3));
  test('#03 => rerenders the hook', () => rerender());
  test('#04 => keeps delta after rerender', () => expect(delta.d).toBe(3));
});

describe('#03 => useService stability #2', () => {
  const service = interpret(machine, { context: { count: 0 } });

  const { result, rerender } = renderHook(() => useService(service));
  const first = result.current;
  const delta = { d: 0 };

  const Expected = first.wrap.noParams(
    () => 3,
    d => (delta.d += d),
  );

  test('#00 => does not set delta before rendering', () => {
    expect(delta.d).toBe(0);
  });

  test('#01 => renders the wrapped component', () => render(<Expected />));
  test('#02 => sets delta after rendering', () => expect(delta.d).toBe(3));
  test('#03 => rerenders the hook', () => rerender());
  test('#04 => keeps delta after rerender', () => expect(delta.d).toBe(3));
});
