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
  test('#01 => executes the cli bin', () => {
    const output = cli(['generate', '--help']);

    expect(output).toContain('generate');
  });
});

describe('#01 => app-cli generate', () => {
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'app-cli-contract-'));
    cpSync(SOURCE, join(dir, 'auth.fsm.ts'));
  });

  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  test('#01 => registers a contract from an *.fsm.ts file', () => {
    cli(['generate', '-c', dir]);

    const output = join(dir, 'app.gen.ts');
    expect(existsSync(output)).toBe(true);
    expect(existsSync(join(dir, 'app.contract.gen.ts'))).toBe(false);

    const content = readFileSync(output, 'utf8');
    expect(content).toContain("declare module '@bemedev/app-contract'");
    expect(content).toMatch(/\bauth'?\s*:/);
  });

  test('#02 => ignores legacy *.contract.ts files', () => {
    writeFileSync(join(dir, 'legacy.contract.ts'), LEGACY_CONTENT);
    cli(['generate', '-c', dir]);

    const content = readFileSync(join(dir, 'app.gen.ts'), 'utf8');

    expect(content).toMatch(/\bauth'?\s*:/);
    expect(content).not.toMatch(/\blegacy'?\s*:/);
  });
});

describe('#02 => committed generated file', () => {
  const content = readFileSync(resolve(HERE, 'app.gen.ts'), 'utf8');

  test('#01 => targets the contract register', () => {
    expect(content).toContain("declare module '@bemedev/app-contract'");
    expect(content).toMatch(/\bauth'?\s*:/);
  });

  test('#02 => emits the registered typing surface', () => {
    expect(content).toContain("events: 'LOGIN'");
    expect(content).toContain('pContext: { token: string }');
    expect(content).toContain('context: { count: number }');
    expect(content).toContain('eventMap: { LOGIN: never }');
    expect(content).toContain('actorsMap: {}');
    expect(content).toContain('promises:');
  });
});
