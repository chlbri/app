import { add as _add } from '@bemedev/codebase';

import { JSON_PATH } from '../constants';
import { getFile, toArray } from '../helpers';

/**
 * Options accepted by the `add` and `remove` analysis helpers.
 *
 * The optional `machines` entry holds one or several machine folder basenames
 * to process.
 *
 * @see {@linkcode add}, {@linkcode remove}
 */
export type Options = { machines?: string | string[] };

/**
 * Adds the requested machines and their internal dependencies to the codebase
 * analysis.
 *
 * Reads the validated code analysis file, normalizes `machines` to an array and
 * delegates to the `add` helper of `@bemedev/codebase`, which updates the JSON
 * configuration file and writes the matching analyses to disk.
 *
 * @param options - Options holding the machine folder basenames to add.
 *
 * @returns The result of the underlying codebase `add` operation.
 *
 * @see -- type {@linkcode Options}
 */
export const add = (options: Options = {}) => {
  const { CODEBASE_ANALYSIS } = getFile();
  const machines = toArray(options.machines);
  console.log('Adding files:', machines);

  return _add(CODEBASE_ANALYSIS, JSON_PATH, ...machines);
};
