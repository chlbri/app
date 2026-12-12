import type { SimpleMachineOptions2 } from './types';

/**
 * Access to previously defined options.
 *
 * @template | {@linkcode SimpleMachineOptions2} `L` - Options type.
 */
export type LegacyOptions<L extends SimpleMachineOptions2 = SimpleMachineOptions2> =
  {
    /** Previously defined options, empty for a freshly built contract. */
    readonly _legacy: L;
  };
