import {
  getCodebase,
  getFile,
  machineNames,
  selectMachineNames,
  toArray,
} from './helpers';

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

  it('selects only known machine folder names', () => {
    expect(selectMachineNames()).toEqual([]);
    expect(selectMachineNames('quiz')).toEqual(['quiz']);
    expect(selectMachineNames(['quiz/index', 'quiz', 'ghost'])).toEqual(['quiz']);
  });

  it('sorts multiple machine names alphabetically', async () => {
    vi.resetModules();
    vi.doMock('../../.codebase.json', () => ({
      default: {
        CODEBASE_ANALYSIS: {
          'zeta/index': { relativePath: 'zeta/index.ts', imports: [], text: '' },
          'alpha/index': { relativePath: 'alpha/index.ts', imports: [], text: '' },
          'app.gen': { relativePath: 'app.gen.ts', imports: [], text: '' },
        },
        STATS: { files: 3, imports: 0, exports: 0 },
      },
    }));

    const { machineNames: mockedMachineNames } = await import('./helpers');
    expect([...mockedMachineNames()]).toEqual(['alpha', 'zeta']);

    vi.doUnmock('../../.codebase.json');
    vi.resetModules();
  });
});
