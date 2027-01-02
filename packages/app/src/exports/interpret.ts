import { interpret as run } from '../interpreter';
import type { CreateInterpreter_F } from './types.types';

export type { CreateInterpreter_F } from './types.types';

/**
 * Creates and starts an interpreter instance for a given machine.
 *
 * @param machine - The state machine instance to interpret.
 * @param config - Options and implementations required by the interpreter.
 *
 * @returns Running interpreter instance.
 *
 * @see -- type {@linkcode CreateInterpreter_F}
 */
const interpretImpl = (machine: any, config?: any) => {
  return run(machine, config ?? {}) as any;
};

/**
 * Creates and starts an interpreter instance for a given machine.
 *
 * Typed entry point aliasing the internal implementation to the
 * {@linkcode CreateInterpreter_F} signature.
 *
 * @see -- type {@linkcode CreateInterpreter_F}
 */
export const interpret = interpretImpl as CreateInterpreter_F;
