import { interpret } from '@bemedev/app';

import { roadmapMachine } from './src/machines/docs/roadmap';

const service = interpret(roadmapMachine, { context: { ticks: 0 } });
service.start();
console.log('value:', JSON.stringify(service.value));
service.send('NEXT');
console.log('value after NEXT:', JSON.stringify(service.value));
console.log('keysOf flat:', Object.keys(service.machine.flat));
console.log(
  'indexOf:',
  Object.keys(service.machine.flat).indexOf(service.value as string),
);
