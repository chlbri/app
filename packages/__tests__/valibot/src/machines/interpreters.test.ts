import { validate } from '@bemedev/app-valibot';

import syncInterp_2 from '#machines/core/interpreters/activities/perform.bis.machine';
import syncInterp_3 from '#machines/core/interpreters/activities/perform.machine';
import syncInterp_4 from '#machines/core/interpreters/children.1.machine';
import syncInterp_5 from '#machines/core/interpreters/children.2.machine';
import syncInterp_6 from '#machines/core/interpreters/children.3.machine';
import syncInterp_7 from '#machines/core/interpreters/children.4.machine';
import syncInterp_8 from '#machines/core/interpreters/children.5.machine';
import asyncInterp_9 from '#machines/core/interpreters/composition.1.machine';
import asyncInterp_10 from '#machines/core/interpreters/composition.2.machine';
import asyncInterp_11 from '#machines/core/interpreters/composition.3.machine';
import asyncInterp_12 from '#machines/core/interpreters/composition.4.machine';
import syncInterp_9 from '#machines/core/interpreters/coverage/addOptions-return.1.machine';
import syncInterp_10 from '#machines/core/interpreters/coverage/addOptions-return.2.machine';
import syncInterp_11 from '#machines/core/interpreters/coverage/addOptions-return.3.machine';
import syncInterp_12 from '#machines/core/interpreters/coverage/addOptions-return.4.machine';
import syncInterp_13 from '#machines/core/interpreters/coverage/addOptions-return.5.machine';
import syncInterp_14 from '#machines/core/interpreters/coverage/index.machine';
import { machine1 as syncInterp_15 } from '#machines/core/interpreters/data/machine1.fsm';
import { config2 as syncInterp_16 } from '#machines/core/interpreters/data/machine2.fsm';
import { config3 as asyncInterp_23 } from '#machines/core/interpreters/data/machine3.fsm';
import { config21 as asyncInterp_21 } from '#machines/core/interpreters/data/machine21.fsm';
import asyncInterp_24 from '#machines/core/interpreters/erase.7.machine';
import syncInterp_18 from '#machines/core/interpreters/filter-erase.1.machine';
import syncInterp_19 from '#machines/core/interpreters/filter-erase.2.machine';
import syncInterp_20 from '#machines/core/interpreters/filter-erase.3.machine';
import syncInterp_21 from '#machines/core/interpreters/filter-erase.4.machine';
import syncInterp_22 from '#machines/core/interpreters/filter-erase.5.machine';
import syncInterp_23 from '#machines/core/interpreters/filter-erase.6.machine';
import syncInterp_24 from '#machines/core/interpreters/legacy-options.1.machine';
import syncInterp_30 from '#machines/core/interpreters/legacy-options.2.machine';
import syncInterp_31 from '#machines/core/interpreters/legacy-options.3.machine';
import syncInterp_32 from '#machines/core/interpreters/legacy-options.4.machine';
import syncInterp_33 from '#machines/core/interpreters/legacy-options.5.machine';
import syncInterp_34 from '#machines/core/interpreters/legacy-options.6.machine';
import syncInterp_35 from '#machines/core/interpreters/legacy-options.7.machine';
import syncInterp_36 from '#machines/core/interpreters/legacy-options.8.machine';
import syncInterp_37 from '#machines/core/interpreters/legacy-options.9.machine';
import syncInterp_25 from '#machines/core/interpreters/legacy-options.10.machine';
import syncInterp_26 from '#machines/core/interpreters/legacy-options.11.machine';
import syncInterp_27 from '#machines/core/interpreters/legacy-options.12.machine';
import syncInterp_28 from '#machines/core/interpreters/legacy-options.13.machine';
import syncInterp_29 from '#machines/core/interpreters/legacy-options.14.machine';
import asyncInterp_45 from '#machines/core/interpreters/selftransitions/after.1.machine';
import asyncInterp_46 from '#machines/core/interpreters/selftransitions/after.2.machine';
import asyncInterp_47 from '#machines/core/interpreters/selftransitions/after.3.machine';
import asyncInterp_48 from '#machines/core/interpreters/selftransitions/after.4.machine';
import asyncInterp_49 from '#machines/core/interpreters/selftransitions/after.5.machine';
import asyncInterp_50 from '#machines/core/interpreters/selftransitions/always.1.machine';
import asyncInterp_51 from '#machines/core/interpreters/selftransitions/always.2.machine';
import syncInterp_38 from '#machines/core/interpreters/selftransitions/always.3.machine';
import asyncInterp_53 from '#machines/core/interpreters/selftransitions/index.1.machine';
import syncInterp_39 from '#machines/core/interpreters/selftransitions/index.2.machine';
import syncInterp_40 from '#machines/core/interpreters/tags/tags.machine';

describe('Interpreters machines validation', () => {
  test('#01 => interpreters/activities/perform.bis.machine', () =>
    expect(validate.safe(syncInterp_2.config).success).toBe(true));

  test('#02 => interpreters/activities/perform.machine', () =>
    expect(validate.safe(syncInterp_3.config).success).toBe(true));

  test('#03 => interpreters/children.1.machine', () =>
    expect(validate.safe(syncInterp_4.config).success).toBe(true));

  test('#04 => interpreters/children.2.machine', () =>
    expect(validate.safe(syncInterp_5.config).success).toBe(true));

  test('#05 => interpreters/children.3.machine', () =>
    expect(validate.safe(syncInterp_6.config).success).toBe(true));

  test('#06 => interpreters/children.4.machine', () =>
    expect(validate.safe(syncInterp_7.config).success).toBe(true));

  test('#07 => interpreters/children.5.machine', () =>
    expect(validate.safe(syncInterp_8.config).success).toBe(true));

  test('#08 => interpreters/coverage/addOptions-return.1.machine', () =>
    expect(validate.safe(syncInterp_9.config).success).toBe(true));

  test('#09 => interpreters/coverage/addOptions-return.2.machine', () =>
    expect(validate.safe(syncInterp_10.config).success).toBe(true));

  test('#10 => interpreters/coverage/addOptions-return.3.machine', () =>
    expect(validate.safe(syncInterp_11.config).success).toBe(true));

  test('#11 => interpreters/coverage/addOptions-return.4.machine', () =>
    expect(validate.safe(syncInterp_12.config).success).toBe(true));

  test('#12 => interpreters/coverage/addOptions-return.5.machine', () =>
    expect(validate.safe(syncInterp_13.config).success).toBe(true));

  test('#13 => interpreters/coverage/index.machine', () =>
    expect(validate.safe(syncInterp_14.config).success).toBe(true));

  test('#14 => interpreters/data/machine1.fsm', () =>
    expect(validate.safe(syncInterp_15.config).success).toBe(true));

  test('#15 => interpreters/data/machine2.fsm', () =>
    expect(validate.safe(syncInterp_16).success).toBe(true));

  test('#16 => interpreters/filter-erase.1.machine', () =>
    expect(validate.safe(syncInterp_18.config).success).toBe(true));

  test('#17 => interpreters/filter-erase.2.machine', () =>
    expect(validate.safe(syncInterp_19.config).success).toBe(true));

  test('#18 => interpreters/filter-erase.3.machine', () =>
    expect(validate.safe(syncInterp_20.config).success).toBe(true));

  test('#19 => interpreters/filter-erase.4.machine', () =>
    expect(validate.safe(syncInterp_21.config).success).toBe(true));

  test('#20 => interpreters/filter-erase.5.machine', () =>
    expect(validate.safe(syncInterp_22.config).success).toBe(true));

  test('#21 => interpreters/filter-erase.6.machine', () =>
    expect(validate.safe(syncInterp_23.config).success).toBe(true));

  test('#22 => interpreters/legacy-options.1.machine', () =>
    expect(validate.safe(syncInterp_24.config).success).toBe(true));

  test('#23 => interpreters/legacy-options.2.machine', () =>
    expect(validate.safe(syncInterp_30.config).success).toBe(true));

  test('#24 => interpreters/legacy-options.3.machine', () =>
    expect(validate.safe(syncInterp_31.config).success).toBe(true));

  test('#25 => interpreters/legacy-options.4.machine', () =>
    expect(validate.safe(syncInterp_32.config).success).toBe(true));

  test('#26 => interpreters/legacy-options.5.machine', () =>
    expect(validate.safe(syncInterp_33.config).success).toBe(true));

  test('#27 => interpreters/legacy-options.6.machine', () =>
    expect(validate.safe(syncInterp_34.config).success).toBe(true));

  test('#28 => interpreters/legacy-options.7.machine', () =>
    expect(validate.safe(syncInterp_35.config).success).toBe(true));

  test('#29 => interpreters/legacy-options.8.machine', () =>
    expect(validate.safe(syncInterp_36.config).success).toBe(true));

  test('#30 => interpreters/legacy-options.9.machine', () =>
    expect(validate.safe(syncInterp_37.config).success).toBe(true));

  test('#31 => interpreters/legacy-options.10.machine', () =>
    expect(validate.safe(syncInterp_25.config).success).toBe(true));

  test('#32 => interpreters/legacy-options.11.machine', () =>
    expect(validate.safe(syncInterp_26.config).success).toBe(true));

  test('#33 => interpreters/legacy-options.12.machine', () =>
    expect(validate.safe(syncInterp_27.config).success).toBe(true));

  test('#34 => interpreters/legacy-options.13.machine', () =>
    expect(validate.safe(syncInterp_28.config).success).toBe(true));

  test('#35 => interpreters/legacy-options.14.machine', () =>
    expect(validate.safe(syncInterp_29.config).success).toBe(true));

  test('#36 => interpreters/selftransitions/always.3.machine', () =>
    expect(validate.safe(syncInterp_38.config).success).toBe(true));

  test('#37 => interpreters/selftransitions/index.2.machine', () =>
    expect(validate.safe(syncInterp_39.config).success).toBe(true));

  test('#38 => interpreters/tags/tags.machine', () =>
    expect(validate.safe(syncInterp_40.config).success).toBe(true));

  test('#39 => interpreters/composition.1.machine', () =>
    expect(validate.safe(asyncInterp_9.config).success).toBe(true));

  test('#40 => interpreters/composition.2.machine', () =>
    expect(validate.safe(asyncInterp_10.config).success).toBe(true));

  test('#41 => interpreters/composition.3.machine', () =>
    expect(validate.safe(asyncInterp_11.config).success).toBe(true));

  test('#42 => interpreters/composition.4.machine', () =>
    expect(validate.safe(asyncInterp_12.config).success).toBe(true));

  test('#43 => interpreters/data/machine3.fsm', () =>
    expect(validate.safe(asyncInterp_23).success).toBe(true));

  test('#44 => interpreters/data/machine21.fsm', () =>
    expect(validate.safe(asyncInterp_21).success).toBe(true));

  test('#45 => interpreters/erase.7.machine', () =>
    expect(validate.safe(asyncInterp_24.config).success).toBe(true));

  test('#46 => interpreters/selftransitions/after.1.machine', () =>
    expect(validate.safe(asyncInterp_45.config).success).toBe(true));

  test('#47 => interpreters/selftransitions/after.2.machine', () =>
    expect(validate.safe(asyncInterp_46.config).success).toBe(true));

  test('#48 => interpreters/selftransitions/after.3.machine', () =>
    expect(validate.safe(asyncInterp_47.config).success).toBe(true));

  test('#49 => interpreters/selftransitions/after.4.machine', () =>
    expect(validate.safe(asyncInterp_48.config).success).toBe(true));

  test('#50 => interpreters/selftransitions/after.5.machine', () =>
    expect(validate.safe(asyncInterp_49.config).success).toBe(true));

  test('#51 => interpreters/selftransitions/always.1.machine', () =>
    expect(validate.safe(asyncInterp_50.config).success).toBe(true));

  test('#52 => interpreters/selftransitions/always.2.machine', () =>
    expect(validate.safe(asyncInterp_51.config).success).toBe(true));

  test('#53 => interpreters/selftransitions/index.1.machine', () =>
    expect(validate.safe(asyncInterp_53.config).success).toBe(true));
});
