/**
 * Helper surface injected into options callbacks.
 *
 * The `Addons` map lives in `./plugins` so the utility package owns
 * the runtime contract of the options helpers. This module only re-exports
 * it for consumers of the options package.
 *
 * @module addons
 */

export type {
  Addons,
  AsyncAddons,
  AsyncGuardUnion,
  Fn,
  SyncAddons,
  SyncGuardUnion,
  ValueDefined,
  ValueIs,
} from './plugins';
