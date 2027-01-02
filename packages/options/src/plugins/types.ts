import type { Fn } from '@bemedev/app-contract/bemedev';

export type * from './addons';

/**
 * @deprecated There is a single runtime now. Kept for one release.
 */
export type UtilityMode = 'sync' | 'async';

/**
 * @deprecated Synchronous and asynchronous helpers are now identical. Kept for
 * one release.
 *
 * @template `T` - Helper type of both variants.
 */
export type UtilityPair<T = Fn> = { sync: T; async: T };

/**
 * @deprecated Use the helper map directly. Kept for one release.
 */
export type ResolveUtilities<U, _M extends UtilityMode = UtilityMode> = U;

/**
 * Map of helper names to their implementations.
 */
export type UtilityMap = Record<string, any>;

/**
 * Key-less object used when a context is absent.
 *
 * `Record<never, never>` is required here: `Record<string, never>` still
 * satisfies `TrueObject`, which makes `KeysMatching` recurse on itself.
 */
export type NoKeys = Record<never, never>;
