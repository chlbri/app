import { createMachine, interpret } from '@bemedev/app';
import { describe, expect, test, vi } from 'vite-plus/test';

describe('Child services', () => {
  const start = vi.fn();

  const child = {
    eventsMap: {},
    start,
    pause: vi.fn(),
    resume: vi.fn(),
    stop: vi.fn(),
    dispose: vi.fn(),
    send: vi.fn(),
  } as any;

  const machine = createMachine({
    initial: 'active',
    states: { active: { actors: { child: { on: {} } } } },
  }).provideOptions(() => ({ actors: { children: { child: () => child } } }));

  const service = interpret(machine);

  test('#01 => start', service.start);

  test('#02 => children has length 1', () => {
    expect(service.children).toHaveLength(1);
  });

  test('#03 => first child service is the custom child', () => {
    expect(service.children[0].service).toBe(child);
  });

  test('#04 => child start was called', () => expect(start).toHaveBeenCalled());
});
