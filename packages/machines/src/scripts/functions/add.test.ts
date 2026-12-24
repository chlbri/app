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

describe('machines add', () => {
  let cwd: string;
  const originalPath = process.env.PATH;

  const configPath = () => join(cwd, JSON_PATH);
  const readConfigFiles = () =>
    (JSON.parse(readFileSync(configPath(), 'utf8')) as { files: string[] }).files;

  const writeConfig = (files: string[] = []) => {
    writeFileSync(
      configPath(),
      JSON.stringify({ version: '1.0.0', path: 'machines', files }),
    );
  };

  beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), 'machines-add-'));
    mkdirSync(join(cwd, 'src'), { recursive: true });

    const bin = join(cwd, 'bin');
    mkdirSync(bin, { recursive: true });
    const npm = join(bin, 'npm');
    writeFileSync(npm, '#!/bin/sh\nexit 0\n');
    chmodSync(npm, 0o755);
    process.env.PATH = `${bin}:${originalPath}`;

    vi.spyOn(process, 'cwd').mockReturnValue(cwd);
    vi.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    process.env.PATH = originalPath;
    rmSync(cwd, { recursive: true, force: true });
  });

  it('returns undefined and warns without files', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(add()).toBeUndefined();
    expect(warn).toHaveBeenCalledWith('No files specified for addition.');
  });

  it('returns false when the configuration file is missing', () => {
    expect(add({ machines: 'quiz' })).toBe(false);
  });

  it('copies the quiz machine into src/machines', () => {
    writeConfig();

    expect(add({ machines: 'quiz' })).toBe(true);
    expect(existsSync(join(cwd, 'src/machines/quiz/index.ts'))).toBe(true);
    expect(existsSync(join(cwd, 'src/machines/quiz/quiz.fsm.ts'))).toBe(true);
    expect(existsSync(join(cwd, 'src/machines/quiz/plugins.test.ts'))).toBe(false);
  });

  it('records the added file keys in the configuration', () => {
    writeConfig();

    add({ machines: 'quiz' });

    const config = JSON.parse(readFileSync(configPath(), 'utf8')) as {
      files: string[];
    };
    expect(config.files).toContain('quiz/index');
    expect(config.files).toContain('quiz/quiz.fsm');
  });

  it('accepts an array of machine names', () => {
    writeConfig();

    expect(add({ machines: ['quiz'] })).toBe(true);
  });

  it('rejects file keys and only accepts machine folder names', () => {
    writeConfig();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    expect(add({ machines: 'quiz/index' })).toBeUndefined();
    expect(existsSync(join(cwd, 'src/machines/quiz/index.ts'))).toBe(false);
    expect(readConfigFiles()).toEqual([]);
    expect(warn).toHaveBeenCalledWith('No files specified for addition.');
  });

  it('keeps the copied source independent from @bemedev/machines', () => {
    writeConfig();

    add({ machines: 'quiz' });

    const copied = readFileSync(join(cwd, 'src/machines/quiz/quiz.fsm.ts'), 'utf8');
    expect(copied).toContain("from '@bemedev/app'");
    expect(copied).not.toContain('@bemedev/machines');
  });
});
