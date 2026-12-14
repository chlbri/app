/**
 * Public entry point of `@bemedev/machines`.
 *
 * The package is a store: it collects the custom machines built with
 * `@bemedev/app` and exposes them behind a single, typed registry.
 */
export { getMachine, machines } from './all';
export type { MachineName, MachineOf } from './all';
export type { MachineRegistry, StoredMachine } from './types';
