import { createOptions } from '@bemedev/app-options';

import counter from './contracts/counter.fsm';
import filters from './contracts/filters.fsm';
import parallel from './contracts/parallel.fsm';
import parallelAtomic from './contracts/parallelAtomic.fsm';
import pipeline from './contracts/pipeline.fsm';
import queue from './contracts/queue.fsm';
import stairs from './contracts/stairs.fsm';
import toggle from './contracts/toggle.fsm';
import wizard from './contracts/wizard.fsm';
import { interpretContract, machineWithOptions } from './fixtures';

describe('#01 => counter', () => {
  const options = createOptions(counter)(({ assign }) => ({
    actions: {
      increment: assign('count', ({ context }) => context.count + 1),
      reset: assign('count', () => 0),
    },
  }));

  const service = interpretContract(machineWithOptions(counter, options), {
    context: { count: 0 },
  });

  test('#01 => start the service', service.start);
  test('#02 => state is idle', () => expect(service.state.value).toBe('idle'));
  test('#03 => send START', () => service.send('START'));
  test('#04 => state is active', () => expect(service.state.value).toBe('active'));
  test('#05 => first INC', () => service.send('INC'));
  test('#06 => second INC', () => service.send('INC'));
  test('#07 => count is 2', () => expect(service.select('count')).toBe(2));
  test('#08 => send RESET', () => service.send('RESET'));
  test('#09 => count is 0', () => expect(service.select('count')).toBe(0));
  test('#10 => send STOP', () => service.send('STOP'));
  test('#11 => state is idle', () => expect(service.state.value).toBe('idle'));
});

describe('#02 => toggle', () => {
  const options = createOptions(toggle)(({ assign, isValue, isNotValue }) => ({
    actions: {
      enable: assign(['enabled', 'changes'], ({ context }) => [
        true,
        context.changes + 1,
      ]),
      disable: assign(['enabled', 'changes'], ({ context }) => [
        false,
        context.changes + 1,
      ]),
    },
    guards: {
      isOff: isNotValue('context.enabled', true),
      isOn: isValue('context.enabled', true),
    },
  }));

  const service = interpretContract(machineWithOptions(toggle, options), {
    context: { enabled: false, changes: 0 },
  });

  test('#01 => start the service', service.start);
  test('#02 => state is off', () => expect(service.state.value).toBe('off'));
  test('#03 => first TOGGLE', () => service.send('TOGGLE'));
  test('#04 => state is on', () => expect(service.state.value).toBe('on'));
  test('#05 => enabled is true', () => expect(service.select('enabled')).toBe(true));
  test('#06 => second TOGGLE', () => service.send('TOGGLE'));
  test('#07 => state is off', () => expect(service.state.value).toBe('off'));
  test('#08 => not enabled', () => expect(service.select('enabled')).toBe(false));
  test('#09 => changes is 2', () => expect(service.select('changes')).toBe(2));
});

describe('#03 => stairs', () => {
  const options = createOptions(stairs)(() => ({}));
  const service = interpretContract(machineWithOptions(stairs, options));

  test('#01 => start the service', service.start);
  test('#02 => state is ground', () => expect(service.state.value).toBe('ground'));
  test('#03 => first UP', () => service.send('UP'));

  test('#04 => state is the first landing', () => {
    expect(service.state.value).toEqual({ first: 'landing' });
  });

  test('#05 => second UP', () => service.send('UP'));
  test('#06 => state is second', () => expect(service.state.value).toBe('second'));
  test('#07 => first DOWN', () => service.send('DOWN'));

  test('#08 => state is the first landing', () => {
    expect(service.state.value).toEqual({ first: 'landing' });
  });

  test('#09 => second DOWN', () => service.send('DOWN'));
  test('#10 => state is ground', () => expect(service.state.value).toBe('ground'));
});

describe('#04 => wizard', () => {
  const options = createOptions(wizard)(({ assign, guardBatch, isNotValue }) => ({
    actions: {
      setName: assign('name', { SET_NAME: ({ payload }) => payload.name }),
      setAddress: assign('address', {
        SET_ADDRESS: ({ payload }) => payload.address,
      }),
    },
    guards: {
      canGo: isNotValue('context.name', ''),
      canReview: guardBatch(
        isNotValue('context.name', ''),
        isNotValue('context.address', ''),
      ),
    },
  }));

  const service = interpretContract(machineWithOptions(wizard, options), {
    context: { name: '', address: '' },
  });

  test('#01 => start the service', service.start);
  test('#02 => send NEXT', () => service.send('NEXT'));

  test('#03 => state is personal', () =>
    expect(service.state.value).toBe('personal'));

  test('#04 => send SET_NAME', () => {
    service.send({ type: 'SET_NAME', payload: { name: 'bri' } });
  });

  test('#05 => name is bri', () => expect(service.select('name')).toBe('bri'));
  test('#06 => send NEXT', () => service.send('NEXT'));
  test('#07 => state is address', () => expect(service.state.value).toBe('address'));
  test('#08 => send NEXT', () => service.send('NEXT'));
  test('#09 => state is address', () => expect(service.state.value).toBe('address'));

  test('#10 => send SET_ADDRESS', () => {
    service.send({ type: 'SET_ADDRESS', payload: { address: 'paris' } });
  });

  test('#11 => send NEXT', () => service.send('NEXT'));
  test('#12 => state is review', () => expect(service.state.value).toBe('review'));
  test('#13 => send SUBMIT', () => service.send('SUBMIT'));
  test('#14 => state is done', () => expect(service.state.value).toBe('done'));
  test('#15 => send BACK', () => service.send('BACK'));
  test('#16 => state is done', () => expect(service.state.value).toBe('done'));
});

describe('#05 => queue', () => {
  const options = createOptions(queue)(({ assign, batch, _for }) => ({
    actions: {
      push: assign('pending', ({ context }) => context.pending + 1),
      flush: batch(
        _for(
          3,
          assign('processed', ({ context }) => context.processed + 1),
        ),
        assign('pending', () => 0),
      ),
    },
  }));

  const service = interpretContract(machineWithOptions(queue, options), {
    context: { pending: 0, processed: 0 },
  });

  test('#01 => start the service', service.start);
  test('#02 => state is idle', () => expect(service.state.value).toBe('idle'));
  test('#03 => first PUSH', () => service.send('PUSH'));
  test('#04 => second PUSH', () => service.send('PUSH'));
  test('#05 => pending is 2', () => expect(service.select('pending')).toBe(2));
  test('#06 => send FLUSH', () => service.send('FLUSH'));
  test('#07 => processed is 3', () => expect(service.select('processed')).toBe(3));
  test('#08 => pending is 0', () => expect(service.select('pending')).toBe(0));
  test('#09 => state is busy', () => expect(service.state.value).toBe('busy'));
  test('#10 => send DONE', () => service.send('DONE'));
  test('#11 => state is idle', () => expect(service.state.value).toBe('idle'));
});

describe('#06 => pipeline', () => {
  const options = createOptions(pipeline)(({ assign }) => ({
    actions: {
      prepare: assign('steps', ({ context }) => context.steps + 1),
      complete: assign('steps', ({ context }) => context.steps + 1),
    },
  }));

  const service = interpretContract(machineWithOptions(pipeline, options), {
    context: { steps: 0 },
  });

  test('#01 => start the service', service.start);

  test('#02 => state is processing', () =>
    expect(service.state.value).toBe('processing'));

  test('#03 => steps is 1', () => expect(service.select('steps')).toBe(1));
  test('#04 => send FINISH', () => service.send('FINISH'));

  test('#05 => state is completed', () =>
    expect(service.state.value).toBe('completed'));

  test('#06 => steps is 2', () => expect(service.select('steps')).toBe(2));
});

describe('#07 => filters', () => {
  const options = createOptions(filters)(({ erase, filter }) => ({
    actions: {
      filterScores: filter('scores', (score: number) => score > 5),
      eraseScores: erase('scores'),
    },
  }));

  const service = interpretContract(machineWithOptions(filters, options), {
    context: { scores: [1, 7, 3, 9] },
  });

  test('#01 => start the service', service.start);
  test('#02 => state is idle', () => expect(service.state.value).toBe('idle'));
  test('#03 => send FILTER', () => service.send('FILTER'));

  test('#04 => scores are filtered', () => {
    expect(service.select('scores')).toEqual([7, 9]);
  });

  test('#05 => send ERASE', () => service.send('ERASE'));

  test('#06 => scores are erased', () => {
    expect(service.select('scores')).toBeUndefined();
  });
});

describe('#08 => parallel', () => {
  const options = createOptions(parallel)(() => ({}));
  const service = interpretContract(machineWithOptions(parallel, options));

  test('#01 => start the service', service.start);

  test('#02 => both regions start', () => {
    expect(service.state.value).toEqual({ left: 'off', right: 'idle' });
  });

  test('#03 => send TOGGLE', () => service.send('TOGGLE'));

  test('#04 => only the left region toggles', () => {
    expect(service.state.value).toEqual({ left: 'on', right: 'idle' });
  });

  test('#05 => send ADVANCE', () => service.send('ADVANCE'));

  test('#06 => only the right region advances', () => {
    expect(service.state.value).toEqual({ left: 'on', right: 'advanced' });
  });
});

describe('#09 => parallel with an atomic region', () => {
  const options = createOptions(parallelAtomic)(({ assign }) => ({
    actions: { increment: assign('count', ({ context }) => context.count + 1) },
  }));
  const service = interpretContract(machineWithOptions(parallelAtomic, options), {
    context: { count: 0 },
  });

  test('#01 => start the service', service.start);
  test('#02 => state is idle', () => expect(service.state.value).toBe('idle'));
  test('#03 => send NEXT', () => service.send('NEXT'));

  test('#04 => the atomic region stays active', () => {
    expect(service.state.value).toStrictEqual({
      parallel: { atomic: {}, compound: 'idle' },
    });
  });

  test('#05 => send ADVANCE', () => service.send('ADVANCE'));

  test('#06 => the atomic region is preserved', () => {
    expect(service.state.value).toStrictEqual({
      parallel: { atomic: {}, compound: 'advanced' },
    });
  });

  test('#07 => INC is a possible event', () => {
    expect(service.possibleEvents).toContain('INC');
  });

  test('#08 => send INC', () => service.send('INC'));
  test('#09 => count is 1', () => expect(service.select('count')).toBe(1));
});
