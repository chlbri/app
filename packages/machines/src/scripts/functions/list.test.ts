import { list } from './list';

describe('machines list', () => {
  it('returns the available machines', () => {
    const names = list();

    expect(names).toContain('quiz');
    expect(names).not.toContain('app.gen');
  });
});
