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

  test('#01 => registers machines and contracts into the shared register', async () => {
    const content = await dryRun();

    expect(content).toContain("declare module '@bemedev/app-contract'");
    expect(content).toContain("'sample-machine'");
    expect(content).toContain("'sample-contract'");
  });

  test('#02 => ignores legacy *.contract.ts files', async () => {
    const content = await dryRun();

    expect(content).not.toContain("'legacy'");
    expect(content).not.toContain('*.contract.ts');
  });

  test('#03 => writes every entry to app.gen.ts', async () => {
    await run(generate, ['-c', dir]);

    expect(existsSync(join(dir, 'app.gen.ts'))).toBe(true);
    expect(existsSync(join(dir, 'app.contract.gen.ts'))).toBe(false);
  });
});

describe('#02 => stale discovery', () => {
  test('#01 => skips files removed between discovery and parsing', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'app-cli-stale-'));
    const kept = join(dir, 'kept.machine.ts');
    const ghost = join(dir, 'ghost.machine.ts');
    writeFileSync(kept, MACHINE_CONTENT);

    /** Simulates a file deleted after `fast-glob` listed it (watch mode) */
    const glob = vi.spyOn(fg, 'async');
    glob.mockResolvedValueOnce([kept, ghost]);

    try {
      const result = await run(generate, ['-c', dir, '--dry-run']);
      const content = (result as string[]).join('\n');

      expect(content).toContain("'sample-machine'");
      expect(content).not.toContain("'ghost'");
    } finally {
      glob.mockRestore();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('#03 => previous register entries', () => {
  test('#01 => preserves the typed entry when the third argument is absent', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'app-cli-preserve-'));
    writeFileSync(join(dir, 'sample.machine.ts'), MACHINE_CONTENT);
    writeFileSync(
      join(dir, 'app.gen.ts'),
      `declare module '${CONTRACT_LIB}' {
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
`,
    );

    try {
      const result = await run(generate, ['-c', dir, '--dry-run']);
      const content = (result as string[]).join('\n');

      expect(content).toContain('context: { count: number };');
      expect(content).toContain('eventMap: { GO: never };');
      expect(content).toContain(
        'actorsMap: { promises: { load: { then: number } } };',
      );
      expect(content).toContain("tags: 'tagged';");
      expect(content).toContain('pContext: { token: string };');
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
