import { getCodebase, getFile, machineNames, toArray } from './helpers';

describe('machines helpers', () => {
  it('validates the code analysis file', () => {
    const file = getFile();

    expect(typeof file).toBe('object');
    expect(file.CODEBASE_ANALYSIS).toBeDefined();
    expect(file.STATS).toBeDefined();
  });

  it('exposes the codebase analysis record', () => {
    const codebase = getCodebase();

    expect(codebase).toEqual(getFile().CODEBASE_ANALYSIS);
    expect(codebase['quiz/index'].relativePath).toBe('quiz/index.ts');
  });

  it('normalizes optional values to an array', () => {
    expect(toArray()).toEqual([]);
    expect(toArray('quiz')).toEqual(['quiz']);
    expect(toArray(['quiz', 'other'])).toEqual(['quiz', 'other']);
  });

  it('lists the machine folder basenames from the analysis', () => {
    const names = machineNames();

    expect(names).toContain('quiz');
    expect(names).not.toContain('app.gen');
  });
});
