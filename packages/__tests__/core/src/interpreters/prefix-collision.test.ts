import { createMachine, interpret } from '@bemedev/app';
import { getChildren } from '@bemedev/app/states';

describe('Sibling states sharing a name prefix', () => {
  describe('#01 => getChildren', () => {
    test('#01 => does not treat a sibling as a child', () => {
      const actual = getChildren('/open', '/', '/idle', '/open', '/opened');

      expect(actual).toStrictEqual([]);
    });

    test('#02 => keeps real children', () => {
      const actual = getChildren('/open', '/', '/open', '/open/opened', '/opened');

      expect(actual).toStrictEqual(['/open/opened']);
    });
  });

  describe('#02 => interpretation', () => {
    let release!: () => void;

    const gate = new Promise<void>(resolve => {
      release = resolve;
    });

    const machine = createMachine({
      initial: 'idle',
      states: {
        idle: { on: { OPEN: { target: '/open' } } },
        open: { entry: 'openEntry', on: { READY: { target: '/opened' } } },
        opened: {},
      },
    }).provideOptions(({ action }) => ({
      actions: {
        openEntry: action(() => {
          void gate.then(() => undefined);
        }),
      },
    }));

    const service = interpret(machine);

    const values: any[] = [];
    service.subscribe(state => values.push(state.value));

    test('#01 => start', service.start);

    test('#02 => value is "idle"', () => {
      expect(service.value).toBe('idle');
    });

    test('#03 => send OPEN', async () => {
      await service.send('OPEN');
    });

    test('#04 => value is "open"', () => expect(service.value).toBe('open'));

    test('#05 => state.value is "open"', () => {
      expect(service.state.value).toBe('open');
    });

    test('#06 => no emitted value is a multi-state object', () => {
      const objects = values.filter(value => typeof value === 'object');

      expect(objects).toStrictEqual([]);
    });

    test('#07 => stop while the entry action is pending', service.stop);
    test('#08 => release the pending gate', release);
    test('#09 => value is still "open"', () => expect(service.value).toBe('open'));

    test('#10 => state.value is still "open"', () => {
      expect(service.state.value).toBe('open');
    });
  });
});
