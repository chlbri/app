import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { DEFAULT_REGEX, END_WITHS } from '../constants';
import { hasAppInstalled, produceStarterContent } from './starter';

describe('#01 => produceStarterContent', () => {
  test('#01 => scaffolds a machine when @bemedev/app is installed', () => {
    const dir = mkdtempSync(join(tmpdir(), 'app-cli-starter-app-'));
    writeFileSync(
      join(dir, 'package.json'),
      JSON.stringify({
        name: 'consumer',
        devDependencies: { '@bemedev/app': '^4.0.0' },
      }),
    );

    try {
      const content = produceStarterContent('auth.machine.ts', dir);

      expect(content).toContain("import { createMachine } from '@bemedev/app';");
      expect(content).toContain("createMachine('auth'");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('#02 => scaffolds a contract without @bemedev/app', () => {
    const dir = mkdtempSync(join(tmpdir(), 'app-cli-starter-'));
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'consumer' }));

    try {
      const content = produceStarterContent('auth.fsm.ts', dir);

      expect(content).toContain(
        "import { createContract } from '@bemedev/app-contract';",
      );
      expect(content).toContain("createContract('auth'");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  test('#03 => ignores a monorepo-level @bemedev/app', () => {
    const root = mkdtempSync(join(tmpdir(), 'app-cli-monorepo-'));
    const child = join(root, 'packages', 'consumer');
    mkdirSync(child, { recursive: true });
    writeFileSync(
      join(root, 'package.json'),
      JSON.stringify({
        name: 'monorepo',
        devDependencies: { '@bemedev/app': '^4.0.0' },
      }),
    );
    writeFileSync(join(child, 'package.json'), JSON.stringify({ name: 'consumer' }));

    try {
      expect(hasAppInstalled(root)).toBe(true);
      expect(hasAppInstalled(child)).toBe(false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});

describe('#02 => machine discovery', () => {
  test('#01 => only machine and fsm extensions are supported', () => {
    expect(END_WITHS).toContain('.machine.ts');
    expect(END_WITHS).toContain('.fsm.ts');
    expect(END_WITHS).not.toContain('.contract.ts');
    expect(DEFAULT_REGEX.test('auth.machine.ts')).toBe(true);
    expect(DEFAULT_REGEX.test('auth.fsm.ts')).toBe(true);
    expect(DEFAULT_REGEX.test('auth.contract.ts')).toBe(false);
  });
});
