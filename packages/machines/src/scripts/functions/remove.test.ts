import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { JSON_PATH } from '../constants';
import { add } from './add';
import { remove } from './remove';

describe('machines remove', () => {
  let cwd: string;
  const originalPath = process.env.PATH;

  const configPath = () => join(cwd, JSON_PATH);

  const readConfig = () =>
    JSON.parse(readFileSync(configPath(), 'utf8')) as { files: string[] };

  const writeConfig = (files: string[] = []) => {
    writeFileSync(
      configPath(),
      JSON.stringify({ version: '1.0.0', path: 'machines', files }),
    );
  };

  beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), 'machines-remove-'));
    mkdirSync(join(cwd, 'src'), { recursive: true });

    const bin = join(cwd, 'bin');
    mkdirSync(bin, { recursive: true });
    const npm = join(bin, 'npm');
    writeFileSync(npm, '#!/bin/sh\nexit 0\n');
    chmodSync(npm, 0o755);
    process.env.PATH = `${bin}:${originalPath}`;

    vi.spyOn(process, 'cwd').mockReturnValue(cwd);
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env.PATH = originalPath;
    rmSync(cwd, { recursive: true, force: true });
  });

  it('returns undefined and warns without files', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(remove()).toBeUndefined();
    expect(warn).toHaveBeenCalledWith('No files specified for removal.');
  });

  it('returns false when the configuration file is missing', () => {
    expect(remove({ machines: 'quiz' })).toBe(false);
  });

  it('returns true when the configuration disappears before pruning', () => {
    writeConfig(['quiz/index']);
    mkdirSync(join(cwd, 'src/machines/quiz'), { recursive: true });
    writeFileSync(join(cwd, 'src/machines/quiz/index.ts'), 'export {};');

    const missing = mkdtempSync(join(tmpdir(), 'machines-remove-missing-'));
    let calls = 0;
    vi.mocked(process.cwd).mockImplementation(() => {
      calls += 1;
      return calls <= 3 ? cwd : missing;
    });

    try {
      expect(remove({ machines: 'quiz' })).toBe(true);
    } finally {
      rmSync(missing, { recursive: true, force: true });
    }
  });

  it('removes an added machine folder and its tracked files', () => {
    writeConfig();
    add({ machines: 'quiz' });

    expect(remove({ machines: 'quiz' })).toBe(true);
    expect(existsSync(join(cwd, 'src/machines/quiz/index.ts'))).toBe(false);
    expect(existsSync(join(cwd, 'src/machines/quiz/quiz.fsm.ts'))).toBe(false);
    expect(readConfig().files).toEqual([]);
  });

  it('rejects file keys and only accepts machine folder names', () => {
    writeConfig();
    add({ machines: 'quiz' });

    expect(remove({ machines: 'quiz/index' })).toBeUndefined();
    expect(existsSync(join(cwd, 'src/machines/quiz/index.ts'))).toBe(true);
    expect(readConfig().files).toContain('quiz/index');
  });

  it('returns undefined when nothing can be removed', () => {
    writeConfig();

    expect(remove({ machines: 'quiz' })).toBeUndefined();
  });

  it('returns true when tracked files is not an array', () => {
    writeFileSync(
      configPath(),
      JSON.stringify({ version: '1.0.0', path: 'machines', files: 'quiz/index' }),
    );
    mkdirSync(join(cwd, 'src/machines/quiz'), { recursive: true });
    writeFileSync(join(cwd, 'src/machines/quiz/index.ts'), 'export {};');

    expect(remove({ machines: 'quiz' })).toBe(true);
  });

  it('drops a tracked key absent from the codebase analysis', () => {
    writeConfig(['quiz/index', 'ghost/missing']);
    mkdirSync(join(cwd, 'src/machines/quiz'), { recursive: true });
    writeFileSync(join(cwd, 'src/machines/quiz/index.ts'), 'export {};');

    expect(remove({ machines: ['quiz', 'ghost'] })).toBe(true);
    expect(readConfig().files).toEqual([]);
  });

  it('drops non-string tracked entries while pruning', () => {
    writeFileSync(
      configPath(),
      JSON.stringify({
        version: '1.0.0',
        path: 'machines',
        files: ['quiz/index', 42],
      }),
    );
    mkdirSync(join(cwd, 'src/machines/quiz'), { recursive: true });
    writeFileSync(join(cwd, 'src/machines/quiz/index.ts'), 'export {};');

    expect(remove({ machines: 'quiz' })).toBe(true);
    expect(readConfig().files).toEqual([]);
  });

  it('returns true when remaining files stay imported by another machine', async () => {
    vi.resetModules();
    vi.doMock('../../../.codebase.json', () => ({
      default: {
        CODEBASE_ANALYSIS: {
          'quiz/index': { relativePath: 'quiz/index.ts', imports: [], text: '' },
          'quiz/types': { relativePath: 'quiz/types.ts', imports: [], text: '' },
          'guard/index': {
            relativePath: 'guard/index.ts',
            imports: [{ moduleSpecifier: '../quiz/types', kind: 'named' }],
            text: '',
          },
        },
        STATS: { files: 3, imports: 1, exports: 0 },
      },
    }));

    try {
      const { remove: mockedRemove } = await import('./remove');

      writeConfig(['quiz/index', 'quiz/types', 'guard/index']);
      mkdirSync(join(cwd, 'src/machines/quiz'), { recursive: true });
      mkdirSync(join(cwd, 'src/machines/guard'), { recursive: true });
      writeFileSync(join(cwd, 'src/machines/quiz/index.ts'), 'export {};');
      writeFileSync(join(cwd, 'src/machines/quiz/types.ts'), 'export {};');
      writeFileSync(join(cwd, 'src/machines/guard/index.ts'), 'export {};');

      expect(mockedRemove({ machines: 'quiz' })).toBe(true);
      expect(existsSync(join(cwd, 'src/machines/quiz/index.ts'))).toBe(false);
      expect(existsSync(join(cwd, 'src/machines/quiz/types.ts'))).toBe(true);
      expect(readConfig().files).toContain('quiz/types');
    } finally {
      vi.doUnmock('../../../.codebase.json');
      vi.resetModules();
    }
  });

  it('removes the whole machine when file keys are mixed into the request', () => {
    writeConfig();
    add({ machines: 'quiz' });

    expect(remove({ machines: ['quiz/index', 'quiz/types', 'quiz'] })).toBe(true);
    expect(existsSync(join(cwd, 'src/machines/quiz/index.ts'))).toBe(false);
    expect(existsSync(join(cwd, 'src/machines/quiz/types.ts'))).toBe(false);
    expect(readConfig().files).toEqual([]);
  });
});
