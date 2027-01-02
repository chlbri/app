import * as v from 'valibot';

import { ChildConfig_Schema } from './child';
import { EmitterConfig_Schema } from './emitter';
import { PromiseConfig_Schema } from './promise';

/**
 * Valibot schema builder for actor configurations (child, emitter or promise).
 *
 * @template `T` - Array of valid state path string literals extending `ReadonlyArray<string>`.
 *
 * @param paths - Allowed target state paths.
 *
 * @returns Valibot union schema for child, emitter or promise actor configuration.
 *
 * @see {@linkcode ChildConfig_Schema}, {@linkcode EmitterConfig_Schema}, {@linkcode PromiseConfig_Schema}
 */
export const ActorConfig_Schema = <T extends ReadonlyArray<string>>(...paths: T) => {
  return v.union([
    ChildConfig_Schema(...paths),
    EmitterConfig_Schema(...paths),
    PromiseConfig_Schema(...paths),
  ]);
};
