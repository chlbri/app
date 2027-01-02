import type {
  PromiseConfig,
  RefineStringArray,
} from '@bemedev/app-contract/internal';
import * as v from 'valibot';

import { ActivityConfig_Schema } from '../states/activity';
import { TransitionConfig_Schema } from '../transitions/config';

/**
 * Internal valibot schema for the fields of a promise actor configuration.
 *
 * @template `T` - Array of valid state path string literals extending `ReadonlyArray<string>`.
 *
 * @param paths - Allowed target state paths.
 *
 * @returns Strict object schema for promise actor fields.
 *
 * @see {@linkcode TransitionConfig_Schema}, {@linkcode ActivityConfig_Schema}
 */
const _PromiseConfigObject_Schema = <T extends ReadonlyArray<string>>(...paths: T) =>
  v.strictObject({
    then: v.optional(TransitionConfig_Schema(...paths)),
    catch: v.optional(TransitionConfig_Schema(...paths)),
    finally: v.optional(ActivityConfig_Schema),
  });

/**
 * Valibot schema builder for promise actor configurations.
 *
 * A promise actor declares at least one of `then`, `catch` or `finally`.
 *
 * @template `T` - Array of valid state path string literals extending `ReadonlyArray<string>`.
 *
 * @param paths - Allowed target state paths.
 *
 * @returns Valibot schema for validating promise actor configuration.
 *
 * @see {@linkcode _PromiseConfigObject_Schema}, {@linkcode TransitionConfig_Schema}, {@linkcode ActivityConfig_Schema}
 */
export const PromiseConfig_Schema = <T extends ReadonlyArray<string>>(
  ...paths: T
): v.BaseSchema<
  PromiseConfig<RefineStringArray<T>>,
  PromiseConfig<RefineStringArray<T>>,
  any
> => {
  return v.pipe(
    _PromiseConfigObject_Schema(...paths),
    v.check(
      value =>
        value.then !== undefined ||
        value.catch !== undefined ||
        value.finally !== undefined,
      'Promise actor must declare at least one of then, catch or finally',
    ),
  ) as any;
};
