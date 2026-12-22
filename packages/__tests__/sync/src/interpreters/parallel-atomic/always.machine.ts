import { createMachine } from '@bemedev/app';

export default createMachine(
  'src/__tests__/interpreters/parallel-atomic/always.machine',
  {
    type: 'parallel',
    states: {
      atomic: { always: '/compound/advanced' },
      compound: { initial: 'idle', states: { idle: {}, advanced: {} } },
    },
  },
  { sync: true },
);
