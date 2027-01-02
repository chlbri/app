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

  describe('#01 => transitioning away pauses the invalid cached timeout', () => {
    const service = interpret(timedMachine());

    test('#01 => start', service.start);
    test('#02 => value is idle', () => expect(service.state.value).toBe('idle'));

    test('#03 => send NEXT', async () => {
      await service.send('NEXT');
    });

    test('#04 => value is active', () => expect(service.state.value).toBe('active'));
    test('#05 => stop', service.stop);
  });

  describe('#02 => pause/resume restarts a paused cached timeout', () => {
    const service = interpret(timedMachine());

    test('#01 => start', service.start);

    test('#02 => advance timers by 100', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#03 => pause', service.pause);
    test('#04 => resume', service.resume);

    test('#05 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#06 => value is active', () => expect(service.state.value).toBe('active'));
    test('#07 => stop', service.stop);
  });

  describe('#03 => a non-transitioning event reuses the active timeout', () => {
    const service = interpret(timedMachine());

    test('#01 => start', service.start);

    test('#02 => advance timers by 100', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#03 => send NOOP', async () => {
      await service.send('NOOP');
    });

    test('#04 => value is idle', () => expect(service.state.value).toBe('idle'));
    test('#05 => stop', service.stop);
  });

  describe('#04 => an event sent while paused reuses the paused timeout', () => {
    const service = interpret(timedMachine());

    test('#01 => start', service.start);

    test('#02 => advance timers by 100', async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    test('#03 => pause', service.pause);

    test('#04 => send NOOP', async () => {
      await service.send('NOOP');
    });

    test('#05 => resume', service.resume);
    test('#06 => stop', service.stop);
  });
});

describe('#02 => cached timeout reuse', () => {
  beforeAll(() => vi.useFakeTimers());
  afterAll(() => vi.useRealTimers());

  describe('#01 => re-entering a state reuses its paused cached timeout', () => {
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

    let back: ReturnType<typeof service.send>;

    test('#01 => start', service.start);

    test('#02 => send NEXT', async () => {
      await service.send('NEXT');
    });

    test('#03 => value is active', () => expect(service.state.value).toBe('active'));

    test('#04 => send BACK', () => {
      back = service.send('BACK');
    });

    test('#05 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#06 => await the BACK event', async () => {
      await back;
    });

    test('#07 => value is active', () => expect(service.state.value).toBe('active'));
    test('#08 => stop', service.stop);
  });

  describe('#02 => an inner transition reuses the active parent timeout', () => {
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

    let sent: ReturnType<typeof service.send>;

    test('#01 => start', service.start);

    test('#02 => value is parent a', () =>
      expect(service.state.value).toStrictEqual({ parent: 'a' }));

    test('#03 => send NEXT', () => {
      sent = service.send('NEXT');
    });

    test('#04 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#05 => await the NEXT event', async () => {
      await sent;
    });

    test('#06 => value is done', () => expect(service.state.value).toBe('done'));
    test('#07 => stop', service.stop);
  });

  describe('#03 => re-entering a paused parent rebuilds its cached timeout', () => {
    const pausedConfig = createConfig({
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

    const pausedMachine = createMachine(pausedConfig) as any;

    const service = interpret(
      pausedMachine.provideOptions(() => ({ delays: { DELAY } })),
    );

    let sent: ReturnType<typeof service.send>;

    test('#01 => start', service.start);

    test('#02 => pause', service.pause);

    test('#03 => send NEXT while paused', () => {
      sent = service.send('NEXT');
    });

    test('#04 => value is parent b', () =>
      expect(service.state.value).toStrictEqual({ parent: 'b' }));

    test('#05 => resume', service.resume);

    test('#06 => advance timers by DELAY', async () => {
      await vi.advanceTimersByTimeAsync(DELAY);
    });

    test('#07 => await the NEXT event', async () => {
      await sent;
    });

    test('#08 => value is done', () => expect(service.state.value).toBe('done'));
    test('#09 => stop', service.stop);
  });
});
