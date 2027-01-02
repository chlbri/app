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

describe('#02 => named calls without a third types argument', () => {
  const source = `import { createContract } from '@bemedev/app-contract';
export default createContract('kept', {
  initial: 'idle',
  states: { idle: {} },
});
`;

  test('#01 => preserves the previous register entry', () => {
    const project = createProject();
    const path = '/virtual/kept.fsm.ts';
    project.createSourceFile(path, source);

    const previous = {
      kept: {
        contextType: '{ count: number }',
        pContextType: '{ token: string }',
        eventsMapType: '{ GO: never }',
        actorsMapType: '{ promises: { load: { then: number } } }',
        tagsType: "'tagged'",
      },
    };

    expect(extractMachineInfo(path, project, previous)).toEqual({
      name: 'kept',
      config: { initial: 'idle', states: { idle: {} } },
      contextType: '{ count: number }',
      pContextType: '{ token: string }',
      eventsMapType: '{ GO: never }',
      actorsMapType: '{ promises: { load: { then: number } } }',
      tagsType: "'tagged'",
    });
  });

  test('#02 => uses defaults when no previous entry exists', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const project = createProject();
      const path = '/virtual/fresh.fsm.ts';
      project.createSourceFile(path, source.replace("'kept'", "'fresh'"));

      expect(extractMachineInfo(path, project)).toEqual({
        name: 'fresh',
        config: { initial: 'idle', states: { idle: {} } },
        contextType: 'any',
        pContextType: 'any',
        eventsMapType: '{}',
        actorsMapType: '{}',
      });
    } finally {
      warn.mockRestore();
    }
  });

  test('#03 => warns when no previous entry exists', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const project = createProject();
      const path = '/virtual/fresh.fsm.ts';
      project.createSourceFile(path, source.replace("'kept'", "'fresh'"));

      extractMachineInfo(path, project);

      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining(
          "No third types argument and no previous register entry for 'fresh'",
        ),
      );
    } finally {
      warn.mockRestore();
    }
  });
});

describe('#03 => static config and types evaluation', () => {
  test('#01 => resolves imported config and imported types', () => {
    const project = createProject();
    project.createSourceFile(
      '/virtual/shared.ts',
      `import { type } from '@bemedev/app-contract/typings';
export const config = { initial: 'idle', states: { idle: {} } } as const;
export const types = {
  context: type({ count: 'number' }),
  actorsMap: type({ promises: { load: { then: 'number' } } }),
};
`,
    );
    const path = '/virtual/imported.fsm.ts';
    project.createSourceFile(
      path,
      `import { createContract } from '@bemedev/app-contract';
import { config, types } from './shared';
export default createContract('imported', config, types);
`,
    );

    expect(extractMachineInfo(path, project)).toEqual({
      name: 'imported',
      config: { initial: 'idle', states: { idle: {} } },
      contextType: '{ count: number }',
      pContextType: 'any',
      eventsMapType: '{}',
      actorsMapType: '{ promises: { load: { then: number } } }',
    });
  });

  test('#02 => evaluates a satisfies config expression', () => {
    const project = createProject();
    const path = '/virtual/satisfies.machine.ts';
    project.createSourceFile(
      path,
      `import { createMachine } from '@bemedev/app';
const config = { initial: 'idle', states: { idle: {} } } as const satisfies Record<string, unknown>;
export default createMachine('satisfies', config);
`,
    );

    expect(extractMachineInfo(path, project)).toEqual({
      name: 'satisfies',
      config: { initial: 'idle', states: { idle: {} } },
      contextType: 'any',
      pContextType: 'any',
      eventsMapType: '{}',
      actorsMapType: '{}',
    });
  });

  test('#03 => falls back to defaults on an unresolved types identifier', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const project = createProject();
      const path = '/virtual/unknown.fsm.ts';
      project.createSourceFile(
        path,
        `import { createContract } from '@bemedev/app-contract';
export default createContract('unknown', { initial: 'idle', states: { idle: {} } }, unknownTypes);
`,
      );

      expect(extractMachineInfo(path, project)).toEqual({
        name: 'unknown',
        config: { initial: 'idle', states: { idle: {} } },
        contextType: 'any',
        pContextType: 'any',
        eventsMapType: '{}',
        actorsMapType: '{}',
      });
    } finally {
      warn.mockRestore();
    }
  });

  test('#04 => warns on an unresolved types identifier', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    try {
      const project = createProject();
      const path = '/virtual/unknown.fsm.ts';
      project.createSourceFile(
        path,
        `import { createContract } from '@bemedev/app-contract';
export default createContract('unknown', { initial: 'idle', states: { idle: {} } }, unknownTypes);
`,
      );

      extractMachineInfo(path, project);

      expect(warn).toHaveBeenCalledWith(
        expect.stringContaining('Unresolved types identifier'),
      );
    } finally {
      warn.mockRestore();
    }
  });
});
