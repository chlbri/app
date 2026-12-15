import { join } from 'node:path';

import { entries, isIgnored, machinesRoot } from './helpers';

describe('machines helpers', () => {
  it('resolves the package src/machines folder', () => {
    expect(
      machinesRoot().endsWith(join('packages', 'machines', 'src', 'machines')),
    ).toBe(true);
  });

  it('ignores tests, generated files and OS metadata', () => {
    expect(isIgnored('quiz/plugins.test.ts')).toBe(true);
    expect(isIgnored('types.test-d.ts')).toBe(true);
    expect(isIgnored('app.gen.ts')).toBe(true);
    expect(isIgnored('types.d.ts')).toBe(true);
    expect(isIgnored('.DS_Store')).toBe(true);
    expect(isIgnored('quiz.fsm.ts')).toBe(false);
  });

  it('lists only index.ts entry files of machine folders', () => {
    const found = entries();

    expect(found.map(entry => entry.name)).toContain('quiz');
    expect(found.map(entry => entry.name)).not.toContain('app.gen');
    expect(found.every(entry => entry.path.endsWith(join('index.ts')))).toBe(true);
    expect(found.every(entry => entry.folder.endsWith(entry.name))).toBe(true);
  });
});
