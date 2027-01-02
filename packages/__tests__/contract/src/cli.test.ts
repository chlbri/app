import {
  cpSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const HERE = import.meta.dirname;
const PACKAGE = resolve(HERE, '..');

const SOURCE = resolve(HERE, 'auth.fsm.ts');

const LEGACY_CONTENT = `import { createContract } from '@bemedev/app-contract';

export default createContract('legacy', {
  initial: 'idle',
  states: { idle: {} },
});
`;

const BIN = [
  resolve(PACKAGE, 'node_modules/.bin/app-cli'),
  resolve(PACKAGE, '../../../node_modules/.bin/app-cli'),
].find(existsSync);

const cli = (args: string[]) => {
  if (!BIN) throw new Error('app-cli binary not found');

  return execFileSync(BIN, args, { encoding: 'utf8' });
};

describe('#00 => app-cli binary', () => {
  let output: string;

  test('#01 => executes the cli bin', () => {
    output = cli(['generate', '--help']);
  });

  test('#02 => contains generate', () => expect(output).toContain('generate'));
});

describe('#01 => app-cli generate', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'app-cli-contract-'));
    cpSync(SOURCE, join(dir, 'auth.fsm.ts'));
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  describe('#01 => registers a contract from an *.fsm.ts file', () => {
    test('#01 => creates app.gen.ts', () => {
      cli(['generate', '-c', dir]);

      expect(existsSync(join(dir, 'app.gen.ts'))).toBe(true);
    });

    test('#02 => skips app.contract.gen.ts', () => {
      cli(['generate', '-c', dir]);

      expect(existsSync(join(dir, 'app.contract.gen.ts'))).toBe(false);
    });

    test('#03 => declares the contract module', () => {
      cli(['generate', '-c', dir]);
      const output = join(dir, 'app.gen.ts');
      const content = readFileSync(output, 'utf8');

      expect(content).toContain("declare module '@bemedev/app-contract'");
    });

    test('#04 => registers auth', () => {
      cli(['generate', '-c', dir]);
      const content = readFileSync(join(dir, 'app.gen.ts'), 'utf8');

      expect(content).toMatch(/\bauth'?\s*:/);
    });
  });

  describe('#02 => ignores legacy *.contract.ts files', () => {
    test('#01 => registers auth', () => {
      writeFileSync(join(dir, 'legacy.contract.ts'), LEGACY_CONTENT);
      cli(['generate', '-c', dir]);
      const content = readFileSync(join(dir, 'app.gen.ts'), 'utf8');

      expect(content).toMatch(/\bauth'?\s*:/);
    });

    test('#02 => ignores legacy', () => {
      writeFileSync(join(dir, 'legacy.contract.ts'), LEGACY_CONTENT);
      cli(['generate', '-c', dir]);
      const content = readFileSync(join(dir, 'app.gen.ts'), 'utf8');

      expect(content).not.toMatch(/\blegacy'?\s*:/);
    });
  });
});

describe('#02 => committed generated file', () => {
  const content = readFileSync(resolve(HERE, 'app.gen.ts'), 'utf8');

  test('#01 => targets the contract register', () => {
    expect(content).toContain("declare module '@bemedev/app-contract'");
  });

  test('#02 => registers auth', () => {
    expect(content).toMatch(/\bauth'?\s*:/);
  });

  test('#03 => contains LOGIN', () => {
    expect(content).toContain("events: 'LOGIN'");
  });

  test('#04 => contains pContext', () => {
    expect(content).toContain('pContext: { token: string }');
  });

  test('#05 => contains context', () => {
    expect(content).toContain('context: { count: number }');
  });

  test('#06 => contains eventMap', () => {
    expect(content).toContain('eventMap: { LOGIN: never }');
  });

  test('#07 => has actorsMap', () => {
    expect(content).toContain('actorsMap: {}');
  });

  test('#08 => contains promises', () => {
    expect(content).toContain('promises:');
  });
});
