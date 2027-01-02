import { validate } from '@bemedev/app-valibot';

import syncMachine_1 from '#machines/core/machine/real.1.machine';
import syncMachine_2 from '#machines/core/machine/real.2.machine';
import asyncMachine_10 from '#machines/core/machine/real.3.machine';
import syncMachine_3 from '#machines/core/machine/real.3.sync.machine';

describe('Machine package machines validation', () => {
  test('#01 => machine/real.1.machine', () =>
    expect(validate.safe(syncMachine_1.config).success).toBe(true));

  test('#02 => machine/real.2.machine', () =>
    expect(validate.safe(syncMachine_2.config).success).toBe(true));

  test('#03 => machine/real.3.sync.machine', () =>
    expect(validate.safe(syncMachine_3.config).success).toBe(true));

  test('#04 => machine/real.3.machine', () =>
    expect(validate.safe(asyncMachine_10.config).success).toBe(true));
});
