import { validate } from '@bemedev/app-valibot';

import actionBatchCov from '#machines/helpers/actions/action.batch.cov.machine';
import actions1 from '#machines/helpers/actions/actions.1.machine';
import actions2 from '#machines/helpers/actions/actions.2.machine';
import sendToActions1 from '#machines/helpers/actions/sendToActions/sendToActions1.machine';
import sendToActions2 from '#machines/helpers/actions/sendToActions/sendToActions2.machine';

describe('Actions machines validation', () => {
  test('#01 => action.batch.cov.machine', () =>
    expect(validate.safe(actionBatchCov.config).success).toBe(true));

  test('#02 => actions.1.machine', () =>
    expect(validate.safe(actions1.config).success).toBe(true));

  test('#03 => actions.2.machine', () =>
    expect(validate.safe(actions2.config).success).toBe(true));

  test('#12 => sendToActions1.machine', () =>
    expect(validate.safe(sendToActions1.config).success).toBe(true));

  test('#13 => sendToActions2.machine', () =>
    expect(validate.safe(sendToActions2.config).success).toBe(true));
});
