import { DEFAULT_MAX_TIME_PROMISE } from '@bemedev/app/constants';

import { hook } from './fixtures';

vi.useFakeTimers();

describe('TESTS', () => {
  const { service, useIterator, useNext, waiter, start } = hook();
  it(...start());
  it(...waiter(10));
  it(...useIterator(10));
  it(...useNext());
  it(...useIterator(10));
  it(...waiter(10));
  it(...useIterator(10));
  it(...useNext());
  it(...waiter(10));
  it(...useIterator(20));
  it(...useNext());

  it('#11 => Change DELAY', () => {
    service.provideOptions(() => ({
      delays: { DELAY: DEFAULT_MAX_TIME_PROMISE / 2 },
    }));
  });

  it(...useNext());
  it(...waiter(10));
  it(...useIterator(20));
});

afterAll(() => vi.useRealTimers());
