import { Project } from 'ts-morph';

import { extractMachineInfo } from './extract';

const createProject = () => new Project({ useInMemoryFileSystem: true });

describe('#01 => extractMachineInfo', () => {
  test('#01 => extracts a createMachine call', () => {
    const project = createProject();
    const path = '/virtual/sample.machine.ts';

    project.createSourceFile(
      path,
      `import { createMachine } from '@bemedev/app';
export default createMachine('sample', {
  initial: 'idle',
  states: { idle: {} },
});
`,
    );

    expect(extractMachineInfo(path, project)).toEqual({
      name: 'sample',
      config: { initial: 'idle', states: { idle: {} } },
      contextType: 'any',
      pContextType: 'any',
      eventsMapType: '{}',
      actorsMapType: '{}',
    });
  });

  test('#02 => extracts a createContract call', () => {
    const project = createProject();
    const path = '/virtual/sample.fsm.ts';

    project.createSourceFile(
      path,
      `import { createContract } from '@bemedev/app-contract';
export default createContract(
  'sample',
  { initial: 'idle', states: { idle: {} } },
  { pContext: type({ count: 'number' }) },
);
`,
    );

    expect(extractMachineInfo(path, project)).toEqual({
      name: 'sample',
      config: { initial: 'idle', states: { idle: {} } },
      contextType: 'any',
      pContextType: '{ count: number }',
      eventsMapType: '{}',
      actorsMapType: '{}',
    });
  });

  test('#03 => ignores unrelated factory calls', () => {
    const project = createProject();
    const path = '/virtual/sample.ts';

    project.createSourceFile(
      path,
      `export default somethingElse('sample', { initial: 'idle', states: {} });`,
    );

    expect(extractMachineInfo(path, project)).toBeNull();
  });

  test('#04 => resolves an identifier types argument including promises', () => {
    const project = createProject();
    const path = '/virtual/auth.fsm.ts';

    project.createSourceFile(
      path,
      `import { createContract } from '@bemedev/app-contract';
import { type } from '@bemedev/app-contract/typings';
const config = { initial: 'idle', states: { idle: {} } } as const;
export const types = {
  context: type({ count: 'number' }),
  pContext: type({ token: 'string' }),
  eventsMap: type({ LOGIN: 'never' }),
  actorsMap: type({ promises: { fetch: { then: 'number', catch: 'string' } } }),
} satisfies Record<string, unknown>;
export default createContract('auth', config, types);
`,
    );

    expect(extractMachineInfo(path, project)).toEqual({
      name: 'auth',
      config: { initial: 'idle', states: { idle: {} } },
      contextType: '{ count: number }',
      pContextType: '{ token: string }',
      eventsMapType: '{ LOGIN: never }',
      actorsMapType: '{ promises: { fetch: { then: number; catch: string } } }',
    });
  });
});
