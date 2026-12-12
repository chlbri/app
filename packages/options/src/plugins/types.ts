import type { UtilityPair } from './addons/types';
export type * from './addons';

/** Execution mode a utility can be resolved for. */
export type UtilityMode = 'sync' | 'async';

/**
 * Projects a descriptor map to one execution mode.
 *
 * @template `U` - Descriptor map to project.
 * @template | {@linkcode UtilityMode} `M` - Execution mode to project on.
 */
export type ResolveUtilities<U, M extends UtilityMode> = {
  [K in keyof U]: U[K] extends Record<M, infer R> ? R : never;
};

/**
 * Map of utility names to their synchronous and asynchronous implementations.
 *
 * @see -- type {@linkcode UtilityPair}
 */
export type UtilityMap = Record<string, UtilityPair>;

/**
 * Key-less object used when a context is absent.
 *
 * `Record<never, never>` is required here: `Record<string, never>` still
 * satisfies `TrueObject`, which makes `KeysMatching` recurse on itself.
 */
export type NoKeys = Record<never, never>;
