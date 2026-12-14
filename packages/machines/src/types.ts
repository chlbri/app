import type { AnyMachine } from '@bemedev/app-options/plugins';

/**
 * A machine that can be registered in the store.
 *
 * Any machine created with `@bemedev/app` satisfies this type, whatever its
 * contract and its sync or async flavor.
 */
export type StoredMachine = AnyMachine;

/**
 * Registry mapping a machine name to the machine stored under it.
 *
 * The registry is readonly: entries are authored statically in
 * `src/machines.ts` and consumers cannot replace them at runtime.
 */
export type MachineRegistry = Readonly<Record<string, StoredMachine>>;
