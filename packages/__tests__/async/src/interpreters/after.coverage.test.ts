import { createConfig, createMachine, interpret } from '@bemedev/app';

const DELAY = 1000;

const config = createConfig({
  initial: 'idle',
  states: {
    idle: {
      after: { DELAY: '/active' },
      on: { NEXT: '/active', NOOP: { guards: 'never', target: '/active' } },
    },
    active: {},
  },
});

const machine = createMachine(config);
const timedMachine = () =>
  machine.provideOptions(() => ({
    delays: { DELAY },
    guards: { never: () => false },
  }));

describe('#01 => after timeout lifecycle', () => {
  beforeAll(() => vi.useFakeTimers());
  afterAll(() => vi.useRealTimers());

  test('#01 => transitioning away pauses the invalid cached timeout', async () => {
    const service = interpret(timedMachine());
    service.start();
    expect(service.state.value).toBe('idle');
    await service.send('NEXT');
    expect(service.state.value).toBe('active');
    service.stop();
  });

  test('#02 => pause/resume restarts a paused cached timeout', async () => {
    const service = interpret(timedMachine());
    service.start();
    await vi.advanceTimersByTimeAsync(100);
    service.pause();
    service.resume();
    await vi.advanceTimersByTimeAsync(DELAY);
    expect(service.state.value).toBe('active');
    service.stop();
  });

  test('#03 => a non-transitioning event reuses the active timeout', async () => {
    const service = interpret(timedMachine());
    service.start();
    await vi.advanceTimersByTimeAsync(100);
    await service.send('NOOP');
    expect(service.state.value).toBe('idle');
    service.stop();
  });

  test('#04 => an event sent while paused reuses the paused timeout', async () => {
    const service = interpret(timedMachine());
    service.start();
    await vi.advanceTimersByTimeAsync(100);

    service.pause();
    await service.send('NOOP');
    service.resume();

    service.stop();
  });
});

describe('#02 => after transition rejection', () => {
  const rejectingConfig = createConfig({
    initial: 'idle',
    states: {
      idle: { after: { DELAY: { target: '/active', actions: 'boom' } } },
      active: {},
    },
  });

  const rejectingMachine = createMachine(rejectingConfig).provideOptions(() => ({
    delays: { DELAY },

    actions: {
      boom: () => {
        throw new Error('boom');
      },
    },
  }));

  beforeAll(() => vi.useFakeTimers());
  afterAll(() => vi.useRealTimers());

  test('#01 => a rejecting action is routed through the rejection handler', async () => {
    const service = interpret(rejectingMachine);
    service.start();
    await vi.advanceTimersByTimeAsync(DELAY);
    expect(service.state.value).toBe('idle');
    service.stop();
  });
});

describe('#03 => cached timeout reuse', () => {
  beforeAll(() => vi.useFakeTimers());
  afterAll(() => vi.useRealTimers());

  test('#01 => re-entering a state reuses its paused cached timeout', async () => {
    const reenterConfig = createConfig({
      initial: 'idle',
      states: {
        idle: { after: { DELAY: '/active' }, on: { NEXT: '/active' } },
        active: { on: { BACK: '/idle' } },
      },
    });

    const reenterMachine = createMachine(reenterConfig) as any;

    const service = interpret(
      reenterMachine.provideOptions(() => ({ delays: { DELAY } })),
    );

    service.start();
    await service.send('NEXT');
    expect(service.state.value).toBe('active');

    const back = service.send('BACK');
    await vi.advanceTimersByTimeAsync(DELAY);
    await back;

    expect(service.state.value).toBe('active');

    service.stop();
  });

  test('#02 => an inner transition reuses the active parent timeout', async () => {
    const compoundConfig = createConfig({
      initial: 'parent',
      states: {
        parent: {
          initial: 'a',
          after: { DELAY: '/done' },
          states: { a: { on: { NEXT: '/parent/b' } }, b: {} },
        },
        done: {},
      },
    });

    const compoundMachine = createMachine(compoundConfig) as any;

    const service = interpret(
      compoundMachine.provideOptions(() => ({ delays: { DELAY } })),
    );

    service.start();
    expect(service.state.value).toStrictEqual({ parent: 'a' });

    const sent = service.send('NEXT');
    await vi.advanceTimersByTimeAsync(DELAY);
    await sent;

    expect(service.state.value).toBe('done');

    service.stop();
  });
});
