import { machineNames } from '../helpers';

/**
 * Lists the machine names available in the package.
 *
 * Reads the machine folder basenames from the bundled codebase analysis, prints
 * them and returns them sorted alphabetically.
 *
 * @returns The available machine names, sorted alphabetically.
 */
export function list(): string[] {
  const names = [...machineNames()];

  console.log(names.length ? names.join('\n') : 'No machines found.');
  return names;
}
