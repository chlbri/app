vi.mock('../helpers', () => ({ machineNames: () => [] }));

import { list } from './list';

describe('machines list without machines', () => {
  it('logs a fallback message and returns an empty list', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});

    expect(list()).toEqual([]);
    expect(log).toHaveBeenCalledWith('No machines found.');
  });
});
