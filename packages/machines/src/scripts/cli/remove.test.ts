import { run } from 'cmd-ts';

const { removeHandler } = vi.hoisted(() => ({
  removeHandler: vi.fn(() => undefined),
}));

vi.mock('../functions/remove', () => ({ remove: removeHandler }));

import { remove } from './remove';

describe('machines CLI remove', () => {
  beforeEach(() => {
    removeHandler.mockClear();
  });

  it('exposes the remove command metadata', () => {
    expect(remove.name).toBe('remove');
    expect(remove.description).toBe('Remove machines from the codebase analysis');
  });

  it('forwards the machine basenames to the remove handler', async () => {
    await run(remove, ['quiz', 'other']);

    expect(removeHandler).toHaveBeenCalledTimes(1);
    expect(removeHandler).toHaveBeenCalledWith({ machines: ['quiz', 'other'] });
  });
});
