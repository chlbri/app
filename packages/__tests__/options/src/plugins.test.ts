import { createMachine, interpret } from '@bemedev/app';
import { createContract } from '@bemedev/app-contract';
import { createOptions } from '@bemedev/app-options';
import { same } from '@bemedev/app-options/plugins';

describe('TESTS', () => {
  const config = {
    initial: 'idle',
    states: { idle: { on: { START: '/done' } }, done: {} },
  } as const;

  const syncContract = createContract(config, { sync: true });
  const asyncContract = createContract(config, {});

  const retryPlugin = {
    retry: same((times: number, fn: () => any) => (state: any) => {
      let last: unknown;

      for (let index = 0; index < times; index++) {
        try {
          return { result: fn(), state };
        } catch (error) {
          last = error;
        }
      }

      throw last;
    }),
  };

  const doublePlugin = { double: same((value: number) => value * 2) };

  const state = () => ({ context: {}, pContext: {}, event: { type: 'START' } });

  describe('#01 => createOptions / per call', () => {
    test('#01 => exposes a stable helper surface in both modes', () => {
      const expected = [
        '_doWhile',
        '_for',
        '_while',
        'action',
        'assign',
        'batch',
        'erase',
        'filter',
        'forceSend',
        'guardBatch',
        'isDefined',
        'isNotDefined',
        'isNotValue',
        'isValue',
        'pauseActivity',
        'pauseTimer',
        'resend',
        'resumeActivity',
        'resumeTimer',
        'sendTo',
        'stopActivity',
        'stopTimer',
      ];

      const sync: string[] = [];
      const async: string[] = [];

      createOptions(syncContract)(helpers => {
        sync.push(...Object.keys(helpers));
        return {};
      });

      createOptions(asyncContract)(helpers => {
        async.push(...Object.keys(helpers));
        return {};
      });

      expect(sync.sort()).toStrictEqual(expected);
      expect(async.sort()).toStrictEqual(expected);
    });
  });

  describe('#02 => machine plugins', () => {
    test('#01 => sync machine exposes plugin helpers', () => {
      const machine = createMachine(config, { sync: true, plugins: [doublePlugin] });

      const options = machine.createOptions(({ double }: any) => ({
        actions: { doubled: double(7) as any },
      }));

      expect(options.actions!.doubled).toBe(14);
    });

    test('#02 => async machine exposes plugin helpers', () => {
      const machine = createMachine(config, { plugins: [doublePlugin] });

      const options = machine.createOptions(({ double }: any) => ({
        actions: { doubled: double(8) as any },
      }));

      expect(options.actions!.doubled).toBe(16);
    });

    test('#03 => a later plugin replaces an earlier one with the same name', () => {
      const tripler = { double: same((value: number) => value * 3) };

      const machine = createMachine(config, {
        sync: true,
        plugins: [doublePlugin, tripler],
      });

      const options = machine.createOptions(({ double }: any) => ({
        actions: { doubled: double(2) as any },
      }));

      expect(options.actions!.doubled).toBe(6);
    });

    test('#04 => a plugin cannot override a default addon', () => {
      const assignPlugin = { assign: same(() => undefined) };

      const machine = createMachine(config, { sync: true, plugins: [assignPlugin] });

      expect(() => machine.createOptions(() => ({}))).toThrow(
        'A plugin cannot override the default utility "assign"',
      );
    });

    test('#05 => exposes the retry helper in sync and async', () => {
      const syncMachine = createMachine(config, {
        sync: true,
        plugins: [retryPlugin],
      });
      const asyncMachine = createMachine(config, { plugins: [retryPlugin] });

      const sync = syncMachine.createOptions(({ retry }: any) => ({
        actions: { retried: retry(2, () => 42) as any },
      }));

      const async = asyncMachine.createOptions(({ retry }: any) => ({
        actions: { retried: retry(2, () => 42) as any },
      }));

      expect(sync.actions!.retried!(state() as any)).toStrictEqual({
        result: 42,
        state: state(),
      });
      expect(async.actions!.retried!(state() as any)).toStrictEqual({
        result: 42,
        state: state(),
      });
    });

    test('#06 => the interpreter exposes machine plugin helpers', () => {
      const machine = createMachine(config, { sync: true, plugins: [doublePlugin] });
      const service = interpret(machine);
      service.provideOptions(({ double }: any) => ({
        actions: { doubled: double(9) as any },
      }));

      expect(service.machine.options.actions!.doubled).toBe(18);
    });
  });
});
