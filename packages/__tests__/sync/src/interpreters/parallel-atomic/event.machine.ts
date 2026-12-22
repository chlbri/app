import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export default createMachine(
  'src/__tests__/interpreters/parallel-atomic/event.machine',
  {
    type: 'parallel',
    states: {
      atomic: { on: { DRIVE: '/compound/advanced' } },
      compound: { initial: 'idle', states: { idle: {}, advanced: {} } },
    },
  },
  { eventsMap: type({ DRIVE: 'never' }), sync: true },
);
