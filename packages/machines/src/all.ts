import type { MachineRegistry } from './types';

/**
 * Store of every custom machine shipped by `@bemedev/machines`.
 *
 * Add an entry as soon as a machine is authored:
 *
 * ```ts
 * import { toggleMachine } from './toggle';
 *
 * export const machines = {
 *   toggle: toggleMachine,
 * } as const satisfies MachineRegistry;
 * ```
 *
 * Keeping the object literal `as const` preserves the exact keys, so
 * {@linkcode MachineName} and {@linkcode MachineOf} narrow to the registered
 * entries.
 */
export const machines = {} as const satisfies MachineRegistry;

/**
 * Name of every machine registered in {@linkcode machines}.
 */
export type MachineName = keyof typeof machines;

/**
 * Machine registered under a given name.
 *
 * @template Name - Registered machine name.
 */
export type MachineOf<Name extends MachineName> = (typeof machines)[Name];

/**
 * Returns a machine registered in {@linkcode machines}.
 *
 * @template Name - Registered machine name.
 * @param name - Name of the machine to retrieve.
 * @returns The machine stored under `name`.
 */
export const getMachine = <Name extends MachineName>(name: Name): MachineOf<Name> =>
  machines[name];
