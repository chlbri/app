import { entries } from '../helpers';

/**
 * Lists the machine names available in the package.
 *
 * @returns The available machine names, sorted alphabetically.
 */
export function list(): string[] {
  const names = entries().map(entry => entry.name);

  console.log(names.length ? names.join('\n') : 'No machines found.');
  return names;
}
