import { validate } from '@bemedev/app-valibot';

import syncEmitter1 from '#machines/core/emitters/emitter1.machine';
import syncEmitter3 from '#machines/core/emitters/emitter3.machine';
import syncErrorEmitter from '#machines/core/emitters/error.machine';
import syncChildren1 from '#machines/core/interpreters/children.1.machine';
import syncChildren2 from '#machines/core/interpreters/children.2.machine';
import syncChildren3 from '#machines/core/interpreters/children.3.machine';
import syncChildren4 from '#machines/core/interpreters/children.4.machine';
import syncChildren5 from '#machines/core/interpreters/children.5.machine';
import syncActors2ids1 from '#machines/core/interpreters/coverage/actors/2ids.1.machine';
import syncActors2ids2 from '#machines/core/interpreters/coverage/actors/2ids.2.machine';
import syncActorsChild1 from '#machines/core/interpreters/coverage/actors/child.1.machine';
import syncActorsChild2 from '#machines/core/interpreters/coverage/actors/child.2.machine';
import syncActorsEmitter from '#machines/core/interpreters/coverage/actors/emitter.machine';

describe('Actors machines validation', () => {
  test('#01 => emitters/emitter1.machine', () =>
    expect(validate.safe(syncEmitter1.config).success).toBe(true));

  test('#02 => emitters/emitter3.machine', () =>
    expect(validate.safe(syncEmitter3.config).success).toBe(true));

  test('#03 => emitters/error.machine', () =>
    expect(validate.safe(syncErrorEmitter.config).success).toBe(true));

  test('#04 => interpreters/children.1.machine', () =>
    expect(validate.safe(syncChildren1.config).success).toBe(true));

  test('#05 => interpreters/children.2.machine', () =>
    expect(validate.safe(syncChildren2.config).success).toBe(true));

  test('#06 => interpreters/children.3.machine', () =>
    expect(validate.safe(syncChildren3.config).success).toBe(true));

  test('#07 => interpreters/children.4.machine', () =>
    expect(validate.safe(syncChildren4.config).success).toBe(true));

  test('#08 => interpreters/children.5.machine', () =>
    expect(validate.safe(syncChildren5.config).success).toBe(true));

  test('#09 => interpreters/coverage/actors/2ids.1.machine', () =>
    expect(validate.safe(syncActors2ids1.config).success).toBe(true));

  test('#10 => interpreters/coverage/actors/2ids.2.machine', () =>
    expect(validate.safe(syncActors2ids2.config).success).toBe(true));

  test('#11 => interpreters/coverage/actors/child.1.machine', () =>
    expect(validate.safe(syncActorsChild1.config).success).toBe(true));

  test('#12 => interpreters/coverage/actors/child.2.machine', () =>
    expect(validate.safe(syncActorsChild2.config).success).toBe(true));

  test('#13 => interpreters/coverage/actors/emitter.machine', () =>
    expect(validate.safe(syncActorsEmitter.config).success).toBe(true));
});
