import type {
  Contract,
  ContractActorsMapOf,
  ContractConfigOf,
  ContractContextOf,
  ContractEventsOf,
  ContractEventsMapOf,
  ContractOptionsOf,
  ContractPContextOf,
  ContractPathsOf,
  ContractTagsOf,
  State,
} from '@bemedev/app-contract';

/**
 * Contract-derived machine types.
 *
 * Every alias reads a single member of the contract so no machine or
 * interpreter class declares its own event, context or tag type parameter.
 */

/** Configuration carried by a contract. */
export type MachineConfigOf<Ct extends Contract> = ContractConfigOf<Ct>;

/** Public context carried by a contract. */
export type MachineContextOf<Ct extends Contract> = ContractContextOf<Ct>;

/** Private context carried by a contract. */
export type MachinePContextOf<Ct extends Contract> = ContractPContextOf<Ct>;

/** Union of typed events carried by a contract. */
export type MachineEventsOf<Ct extends Contract> = ContractEventsOf<Ct>;

/** Raw events map carried by a contract. */
export type MachineEventsMapOf<Ct extends Contract> = ContractEventsMapOf<Ct>;

/** Actors map carried by a contract. */
export type MachineActorsOf<Ct extends Contract> = ContractActorsMapOf<Ct>;

/** Tag union carried by a contract. */
export type MachineTagsOf<Ct extends Contract> = ContractTagsOf<Ct>;

/** State path union carried by a contract. */
export type MachinePathsOf<Ct extends Contract> = ContractPathsOf<Ct>;

/** Options surface carried by a contract. */
export type MachineOptionsOf<Ct extends Contract> = ContractOptionsOf<Ct>;

/** Active state produced by a contract. */
export type MachineStateOf<Ct extends Contract> = State<Ct>;
