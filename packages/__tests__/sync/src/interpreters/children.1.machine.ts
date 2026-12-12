import { createMachine } from '@bemedev/app';
import { type } from '@bemedev/app-contract/typings';

export default createMachine(
  'src/__tests__/interpreters/children.1.machine',
  { initial: 'idle', states: { idle: { activities: { DELAY: 'inc' } } } },
  { context: type('number'), sync: true },
);
