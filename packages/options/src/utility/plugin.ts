import type { Contract, ContractOptions } from '@bemedev/app-contract';

/**
 * Access to previously defined options.
 *
 * @template | {@linkcode Contract} `Ct` - Contract type.
 */
export type LegacyOptions<Ct extends Contract = Contract> = {
  /** Previously defined options, empty for a freshly built contract. */
  readonly _legacy: ContractOptions<Ct>;
};
