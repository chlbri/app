import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

import { DEFAULT_REGEX, END_WITHS } from '../constants';
import { hasAppInstalled, produceStarterContent } from './starter';

describe('#01 => produceStarterContent', () => {
  describe('#01 => scaffolds a machine when @bemedev/app is installed', () => {
    test('#01 => imports createMachine from @bemedev/app', () => {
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
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    });

    test('#02 => creates a createMachine call', () => {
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
        expect(content).toContain("createMachine('auth'");
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  describe('#02 => scaffolds a contract without @bemedev/app', () => {
    test('#01 => imports createContract from @bemedev/app-contract', () => {
      const dir = mkdtempSync(join(tmpdir(), 'app-cli-starter-'));
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'consumer' }));

      try {
        const content = produceStarterContent('auth.fsm.ts', dir);
        expect(content).toContain(
          "import { createContract } from '@bemedev/app-contract';",
        );
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    });

    test('#02 => creates a createContract call', () => {
      const dir = mkdtempSync(join(tmpdir(), 'app-cli-starter-'));
      writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'consumer' }));

      try {
        const content = produceStarterContent('auth.fsm.ts', dir);
        expect(content).toContain("createContract('auth'");
      } finally {
        rmSync(dir, { recursive: true, force: true });
      }
    });
  });

  describe('#03 => ignores a monorepo-level @bemedev/app', () => {
    const createMonorepo = () => {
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
      writeFileSync(
        join(child, 'package.json'),
        JSON.stringify({ name: 'consumer' }),
      );
      return { root, child };
    };

    test('#01 => detects @bemedev/app in the monorepo root', () => {
      const { root } = createMonorepo();

      try {
        expect(hasAppInstalled(root)).toBe(true);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });

    test('#02 => ignores @bemedev/app in a nested package', () => {
      const { root, child } = createMonorepo();

      try {
        expect(hasAppInstalled(child)).toBe(false);
      } finally {
        rmSync(root, { recursive: true, force: true });
      }
    });
  });
});

describe('#02 => machine discovery', () => {
  test('#01 => END_WITHS contains .machine.ts', () => {
    expect(END_WITHS).toContain('.machine.ts');
  });

  test('#02 => END_WITHS contains .fsm.ts', () => {
    expect(END_WITHS).toContain('.fsm.ts');
  });

  test('#03 => END_WITHS excludes .contract.ts', () => {
    expect(END_WITHS).not.toContain('.contract.ts');
  });

  test('#04 => DEFAULT_REGEX matches .machine.ts', () => {
    expect(DEFAULT_REGEX.test('auth.machine.ts')).toBe(true);
  });

  test('#05 => DEFAULT_REGEX matches .fsm.ts', () => {
    expect(DEFAULT_REGEX.test('auth.fsm.ts')).toBe(true);
  });

  test('#06 => DEFAULT_REGEX excludes .contract.ts', () => {
    expect(DEFAULT_REGEX.test('auth.contract.ts')).toBe(false);
  });
});
