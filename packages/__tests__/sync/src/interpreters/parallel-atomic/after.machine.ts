import { createMachine } from '@bemedev/app';

export default createMachine(
  'src/__tests__/interpreters/parallel-atomic/after.machine',
  {
    type: 'parallel',
    states: {
      atomic: { after: { DELAY: '/compound/advanced' } },
      compound: { initial: 'idle', states: { idle: {}, advanced: {} } },
    },
  },
  { sync: true },
);
