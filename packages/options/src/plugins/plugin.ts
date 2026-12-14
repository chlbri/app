import { AnyMachineOptions } from '@bemedev/app-contract';

/**
 * Access to previously defined options.
 *
 * @template | {@linkcode AnyMachineOptions} `L` - Options type.
 */
export type LegacyOptions<L extends AnyMachineOptions = AnyMachineOptions> = {
  /** Previously defined options, empty for a freshly built contract. */
  readonly _legacy: L;
};
