import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { add } from './add';

describe('machines add', () => {
  let cwd: string;

  beforeEach(() => {
    cwd = mkdtempSync(join(tmpdir(), 'machines-add-'));
  });

  afterEach(() => {
    rmSync(cwd, { recursive: true, force: true });
  });

  it('copies the quiz machine into src/machines', () => {
    const results = add({ machines: 'quiz', cwd });

    expect(results).toHaveLength(1);
    expect(results[0].name).toBe('quiz');
    expect(existsSync(join(cwd, 'src/machines/quiz/index.ts'))).toBe(true);
    expect(existsSync(join(cwd, 'src/machines/quiz/quiz.fsm.ts'))).toBe(true);
    expect(existsSync(join(cwd, 'src/machines/quiz/plugins.test.ts'))).toBe(false);
  });

  it('copies the machine by its folder basename', () => {
    const results = add({ machines: ['quiz'], cwd });

    expect(results[0].destination).toBe(join(cwd, 'src/machines/quiz'));
  });

  it('rejects a relative path instead of a folder basename', () => {
    expect(() => add({ machines: 'src/machines/quiz', cwd })).toThrow(
      /Unknown machine/,
    );
  });

  it('copies app.gen.ts on the first add', () => {
    add({ machines: 'quiz', cwd });

    expect(existsSync(join(cwd, 'src/machines/app.gen.ts'))).toBe(true);
  });

  it('skips app.gen.ts when it already exists in the target', () => {
    const destination = join(cwd, 'src/machines/app.gen.ts');
    add({ machines: 'quiz', cwd });
    writeFileSync(destination, 'custom');

    add({ machines: 'quiz', cwd, force: true });

    expect(readFileSync(destination, 'utf8')).toBe('custom');
  });

  it('copies every machine when no name is given', () => {
    const results = add({ cwd });

    expect(results.length).toBeGreaterThan(0);
    expect(results.map(result => result.name)).toContain('quiz');
  });

  it('keeps the copied source untouched', () => {
    add({ machines: 'quiz', cwd });

    const copied = readFileSync(join(cwd, 'src/machines/quiz/quiz.fsm.ts'), 'utf8');
    expect(copied).toContain("from '@bemedev/app'");
    expect(copied).not.toContain('@bemedev/machines');
  });

  it('throws on an unknown machine', () => {
    expect(() => add({ machines: 'unknown', cwd })).toThrow(
      /Unknown machine "unknown"/,
    );
  });

  it('refuses to overwrite an existing machine', () => {
    add({ machines: 'quiz', cwd });

    expect(() => add({ machines: 'quiz', cwd })).toThrow(/already exists/);
  });

  it('overwrites an existing machine with force', () => {
    add({ machines: 'quiz', cwd });

    expect(() => add({ machines: 'quiz', cwd, force: true })).not.toThrow();
  });
});
