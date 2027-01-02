import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { run } from 'cmd-ts';
import fg from 'fast-glob';

import { CONTRACT_LIB, LIB } from '../core/constants';
import { generate } from './generate';

const MACHINE_CONTENT = `import { createMachine } from '${LIB}';

export default createMachine('sample-machine', {
  initial: 'idle',
  states: { idle: {} },
});
`;

const CONTRACT_CONTENT = `import { createContract } from '${CONTRACT_LIB}';

export default createContract('sample-contract', {
  initial: 'idle',
  states: { idle: {} },
});
`;

describe('#01 => generate', () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'app-cli-generate-'));
    writeFileSync(join(dir, 'sample.machine.ts'), MACHINE_CONTENT);
    writeFileSync(join(dir, 'sample.fsm.ts'), CONTRACT_CONTENT);
    writeFileSync(join(dir, 'legacy.contract.ts'), MACHINE_CONTENT);
  });

  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const dryRun = async (args: string[] = []) => {
    const result = await run(generate, ['-c', dir, '--dry-run', ...args]);
    return (result as string[]).join('\n');
  };

  describe('#01 => registers machines and contracts into the shared register', () => {
    let content: string;

    test('#01 => runs generate in dry-run', async () => {
      content = await dryRun();
    });

    test('#02 => registers the module declaration', () => {
      expect(content).toContain("declare module '@bemedev/app-contract'");
    });

    test('#03 => registers sample-machine', () => {
      expect(content).toContain("'sample-machine'");
    });

    test('#04 => registers sample-contract', () => {
      expect(content).toContain("'sample-contract'");
    });
  });

  describe('#02 => ignores legacy *.contract.ts files', () => {
    let content: string;

    test('#01 => runs generate in dry-run', async () => {
      content = await dryRun();
    });

    test('#02 => ignores legacy', () => {
      expect(content).not.toContain("'legacy'");
    });

    test('#03 => ignores the legacy extension', () => {
      expect(content).not.toContain('*.contract.ts');
    });
  });

  describe('#03 => writes every entry to app.gen.ts', () => {
    test('#01 => runs generate', async () => {
      await run(generate, ['-c', dir]);
    });

    test('#02 => writes app.gen.ts', () => {
      expect(existsSync(join(dir, 'app.gen.ts'))).toBe(true);
    });

    test('#03 => does not write app.contract.gen.ts', () => {
      expect(existsSync(join(dir, 'app.contract.gen.ts'))).toBe(false);
    });
  });
});

describe('#02 => stale discovery', () => {
  let content: string;

  describe('#01 => skips files removed between discovery and parsing', () => {
    test('#01 => runs generate in dry-run', async () => {
      const dir = mkdtempSync(join(tmpdir(), 'app-cli-stale-'));
      const kept = join(dir, 'kept.machine.ts');
      const ghost = join(dir, 'ghost.machine.ts');
      writeFileSync(kept, MACHINE_CONTENT);

      const glob = vi.spyOn(fg, 'async');
      glob.mockResolvedValueOnce([kept, ghost]);

      try {
        const result = await run(generate, ['-c', dir, '--dry-run']);
        content = (result as string[]).join('\n');
      } finally {
        glob.mockRestore();
        rmSync(dir, { recursive: true, force: true });
      }
    });

    test('#02 => keeps the discovered machine', () => {
      expect(content).toContain("'sample-machine'");
    });

    test('#03 => skips the removed file', () => {
      expect(content).not.toContain("'ghost'");
    });
  });
});

describe('#03 => previous register entries', () => {
  const registerContent = `declare module '${CONTRACT_LIB}' {
  interface Register {
    'sample-machine': {
      paths: { map: never; all: never };
      events: never;
      options: {
        children: never;
        emitters: never;
        promises: never;
        tags:     'tagged';
        actions:  never;
        delays:   never;
        guards:   never;
      };
      context: { count: number };
      eventMap: { GO: never };
      actorsMap: { promises: { load: { then: number } } };
      tags: 'tagged';
      pContext: { token: string };
    };
  }
}
`;

  let content: string;

  describe('#01 => preserves the typed entry when the third argument is absent', () => {
    test('#01 => runs generate in dry-run', async () => {
      const dir = mkdtempSync(join(tmpdir(), 'app-cli-preserve-'));
      writeFileSync(join(dir, 'sample.machine.ts'), MACHINE_CONTENT);
      writeFileSync(join(dir, 'app.gen.ts'), registerContent);

      try {
        const result = await run(generate, ['-c', dir, '--dry-run']);
        content = (result as string[]).join('\n');
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    });

    test('#02 => preserves context', () => {
      expect(content).toContain('context: { count: number };');
    });

    test('#03 => preserves eventMap', () => {
      expect(content).toContain('eventMap: { GO: never };');
    });

    test('#04 => preserves actorsMap', () => {
      expect(content).toContain(
        'actorsMap: { promises: { load: { then: number } } };',
      );
    });

    test('#05 => preserves tags', () => {
      expect(content).toContain("tags: 'tagged';");
    });

    test('#06 => preserves pContext', () => {
      expect(content).toContain('pContext: { token: string };');
    });
  });
});
