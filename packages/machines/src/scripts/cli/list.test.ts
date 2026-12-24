import { run } from 'cmd-ts';

const { listHandler } = vi.hoisted(() => ({ listHandler: vi.fn(() => ['quiz']) }));

vi.mock('../functions/list', () => ({ list: listHandler }));

import { list } from './list';

describe('machines CLI list', () => {
  it('exposes the list command metadata', () => {
    expect(list.name).toBe('list');
    expect(list.description).toBe(
      'List the machines available in @bemedev/machines',
    );
  });

  it('forwards to the list handler', async () => {
    const result = await run(list, []);

    expect(listHandler).toHaveBeenCalledTimes(1);
    expect(result).toEqual(['quiz']);
  });
});
