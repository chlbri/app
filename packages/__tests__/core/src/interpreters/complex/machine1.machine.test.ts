import { interpret } from '@bemedev/app';
import { constructTests } from '@bemedev/app-vitest';
import { decomposeSV } from '@bemedev/app/utils';

import machine, { BLOCK_IMMO_INTERMEDIARY } from './machine1.machine';
import {
  ASSET_1,
  INTERMEDIARY_1,
  INTERMEDIARY_2,
} from './machine1.machine.fixtures';

vi.useFakeTimers();

describe('Complex machine 1', () => {
  const service = interpret(machine, { context: {} });

  const {
    start,
    wait500,
    wait150,
    send,
    useIntermediariesLength,
    stop,
    useStateValue,
  } = constructTests(service, ({ waiter, contexts }) => ({
    wait500: waiter(500),
    wait50: waiter(50),
    wait150: waiter(150),

    useIntermediariesLength: contexts(
      ({ context }) => context.intermediaries?.length,
    ),
  }));

  afterAll(() => {
    const [, fn] = stop();
    fn();
  });

  test(...useStateValue('idle', 0));
  test(...start(1));
  test(...send({ type: 'START', payload: { asset: ASSET_1 } }, 2));
  test(...useIntermediariesLength(1, 3));
  test(...useStateValue('checking', 4));
  test(...wait150(1, 5));
  test(...useStateValue('checking', 6));

  describe('#07 => Check context', () => {
    test('#01 => the asset is defined', () => {
      expect(service.select('asset')).toEqual(ASSET_1);
    });

    describe('#02 => the intermediaries', () => {
      test(...useIntermediariesLength(1, 1));

      test('#02 => The Block_Immo intermediary is present', () => {
        expect(service.select('intermediaries')).toEqual([BLOCK_IMMO_INTERMEDIARY]);
      });
    });
  });

  test(...wait500(1, 8));

  describe('#09 => state is at "working.idle"', () => {
    test('#01 => the decomposed value contains "working.idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working.idle');
    });

    test('#02 => the decomposed value contains "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working');
    });

    test('#03 => the decomposed value does not contain "working.adding"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working.adding');
    });
  });

  test(...send({ type: 'ADD_INTERMEDIARY', payload: INTERMEDIARY_1 }, 10));

  describe('#11 => state is at "working.adding"', () => {
    test('#01 => the decomposed value contains "working.adding"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working.adding');
    });

    test('#02 => the decomposed value contains "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working');
    });

    test('#03 => the decomposed value does not contain "working.idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working.idle');
    });
  });

  test(...wait150(1, 12));

  describe('#13 => state is at "working.idle"', () => {
    test('#01 => the decomposed value contains "working.idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working.idle');
    });

    test('#02 => the decomposed value contains "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working');
    });

    test('#03 => the decomposed value does not contain "working.adding"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working.adding');
    });
  });

  describe('#14 => Check context', () => {
    test('#01 => the asset is defined', () => {
      expect(service.select('asset')).toEqual(ASSET_1);
    });

    describe('#02 => the intermediaries', () => {
      test('#01 => should have length 3', () => {
        expect(service.select('intermediaries')).toHaveLength(2);
      });

      test('#02 => The Block_Immo intermediary is present', () => {
        expect(service.select('intermediaries')?.[0]).toEqual(
          BLOCK_IMMO_INTERMEDIARY,
        );
      });

      test('#03 => The new intermediary is present', () => {
        expect(service.select('intermediaries')?.[1]).toEqual(INTERMEDIARY_1);
      });
    });
  });

  test(...send('RESET', 15));

  describe('#16 => Check context', () => {
    test('#01 => the asset is undefined', () => {
      expect(service.select('asset')).toBeUndefined();
    });

    test('#02 => the intermediaries are undefined', () => {
      expect(service.select('intermediaries')).toBeUndefined();
    });
  });

  describe('#17 => state is at "idle"', () => {
    test('#01 => the decomposed value contains "idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('idle');
    });

    test('#02 => the decomposed value does not contain "checking"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('checking');
    });

    test('#03 => the decomposed value does not contain "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working');
    });
  });

  test(
    ...send(
      { type: 'START', payload: { asset: ASSET_1, mandatory: INTERMEDIARY_2 } },
      18,
    ),
  );

  describe('#19 => Check context', () => {
    test('#01 => the asset is defined', () => {
      expect(service.select('asset')).toEqual(ASSET_1);
    });

    describe('#02 => the intermediaries', () => {
      test('#01 => should have length 3', () => {
        expect(service.select('intermediaries')).toHaveLength(2);
      });

      test('#02 => The Block_Immo intermediary is present', () => {
        expect(service.select('intermediaries')?.[1]).toEqual(
          BLOCK_IMMO_INTERMEDIARY,
        );
      });

      test('#03 => The mandatory intermediary is present', () => {
        expect(service.select('intermediaries')?.[0]).toEqual(INTERMEDIARY_2);
      });
    });
  });

  test(...wait500(1, 20));

  describe('#21 => state is at "working.idle"', () => {
    test('#01 => the decomposed value contains "working.idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working.idle');
    });

    test('#02 => the decomposed value contains "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working');
    });

    test('#03 => the decomposed value does not contain "working.adding"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working.adding');
    });
  });

  test(...send({ type: 'ADD_INTERMEDIARY', payload: INTERMEDIARY_2 }, 22));

  describe('#23 => state is at "working.idle"', () => {
    test('#01 => the decomposed value contains "working.idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working.idle');
    });

    test('#02 => the decomposed value contains "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working');
    });

    test('#03 => the decomposed value does not contain "working.adding"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working.adding');
    });
  });

  describe('#24 => Check context', () => {
    test('#01 => the asset is defined', () => {
      expect(service.select('asset')).toEqual(ASSET_1);
    });

    describe('#02 => the intermediaries', () => {
      test('#01 => should have length 3', () => {
        expect(service.select('intermediaries')).toHaveLength(2);
      });

      test('#02 => The Block_Immo intermediary is present', () => {
        expect(service.select('intermediaries')?.[1]).toEqual(
          BLOCK_IMMO_INTERMEDIARY,
        );
      });

      test('#03 => The mandatory intermediary is present', () => {
        expect(service.select('intermediaries')?.[0]).toEqual(INTERMEDIARY_2);
      });
    });
  });

  test(...send({ type: 'ADD_INTERMEDIARY', payload: INTERMEDIARY_1 }, 25));

  describe('#26 => state is at "working.adding"', () => {
    test('#01 => the decomposed value contains "working.adding"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working.adding');
    });

    test('#02 => the decomposed value contains "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working');
    });

    test('#03 => the decomposed value does not contain "working.idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working.idle');
    });
  });

  test(...wait150(1, 27));

  describe('#28 => state is at "working.idle"', () => {
    test('#01 => the decomposed value contains "working.idle"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working.idle');
    });

    test('#02 => the decomposed value contains "working"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).toContain('working');
    });

    test('#03 => the decomposed value does not contain "working.adding"', () => {
      const decomposed = decomposeSV(service.state.value);
      expect(decomposed).not.toContain('working.adding');
    });
  });

  describe('#29 => Check context', () => {
    test('#01 => the asset is defined', () => {
      expect(service.select('asset')).toEqual(ASSET_1);
    });

    describe('#02 => the intermediaries', () => {
      test('#01 => should have length 3', () => {
        expect(service.select('intermediaries')).toHaveLength(3);
      });

      test('#02 => The Block_Immo intermediary is present', () => {
        expect(service.select('intermediaries')?.[1]).toEqual(
          BLOCK_IMMO_INTERMEDIARY,
        );
      });

      test('#03 => The mandatory intermediary is present', () => {
        expect(service.select('intermediaries')?.[0]).toEqual(INTERMEDIARY_2);
      });

      test('#04 => The new intermediary is present', () => {
        expect(service.select('intermediaries')?.[2]).toEqual(INTERMEDIARY_1);
      });
    });
  });

  describe('#30 => Coverage', () => {
    test('#01 => tags', () => {
      const tags = machine.tags;
      const expected = ['un', 'deux'];
      expect(tags).toEqual(expected);
    });

    test('#02 => context', () => {
      const context = machine.context;
      expect(context).toBeUndefined();
    });

    test('#03 => pContext', () => {
      const pContext = machine.pContext;
      expect(pContext).toBeUndefined();
    });

    test('#04 => __allPaths', () => {
      const allPaths = machine.__allPaths;
      expect(allPaths).toBeUndefined();
    });
  });
});

afterAll(() => vi.useRealTimers());
