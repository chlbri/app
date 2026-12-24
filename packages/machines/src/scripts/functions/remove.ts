import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { remove as _remove, getFolderPath } from '@bemedev/codebase';

import { JSON_PATH } from '../constants';
import { getFile, selectMachineNames } from '../helpers';
import type { Options } from './add';

/**
 * Shape of the machines JSON configuration file.
 */
type MachinesConfig = { version?: string; path?: unknown; files?: unknown };

/**
 * Reads the machines JSON configuration from the current working directory.
 *
 * @returns The parsed configuration, or `undefined` when the file is missing or
 * unreadable.
 */
function readConfig(): MachinesConfig | undefined {
  const jsonPath = join(process.cwd(), JSON_PATH);
  if (!existsSync(jsonPath)) return undefined;

  try {
    return JSON.parse(readFileSync(jsonPath, 'utf8')) as MachinesConfig;
  } catch {
    /* v8 ignore next -- @preserve */
    return undefined;
  }
}

/**
 * Lists the file keys currently tracked in the machines configuration.
 *
 * @returns The tracked file keys.
 */
function trackedFiles(): string[] {
  const config = readConfig();
  return Array.isArray(config?.files)
    ? config.files.filter((file): file is string => typeof file === 'string')
    : [];
}

/**
 * Drops tracked keys whose analysed files are absent from the analysis or no
 * longer exist on disk.
 *
 * `@bemedev/codebase` deletes every safe file of a batch but only removes the
 * last deleted key from its JSON configuration. Pruning missing files keeps the
 * configuration accurate so the next removal round can process the remaining
 * files.
 */
function pruneMissing() {
  const config = readConfig();
  if (!config || typeof config.path !== 'string') return;
  if (!Array.isArray(config.files)) return;

  const { CODEBASE_ANALYSIS } = getFile();
  const root = getFolderPath(config.path);
  const files = config.files.filter((file): file is string => {
    if (typeof file !== 'string') return false;
    const analysis = CODEBASE_ANALYSIS[file];
    return analysis ? existsSync(join(root, analysis.relativePath)) : false;
  });

  const jsonPath = join(process.cwd(), JSON_PATH);
  writeFileSync(jsonPath, JSON.stringify({ ...config, files }, null, 2));
}

/**
 * Removes the requested machines from the codebase analysis and deletes them
 * from disk.
 *
 * Reads the validated code analysis file, keeps only known machine folder
 * basenames and delegates to the `remove` helper of `@bemedev/codebase`, which
 * checks that no remaining file imports the targets before deleting them.
 * Because that check also counts files removed in the same request, a whole
 * machine folder is removed in successive rounds until no matching tracked key
 * remains.
 *
 * @param options - Options holding the machine folder basenames to remove.
 *
 * @returns The result of the underlying codebase `remove` operation.
 *
 * @see -- type {@linkcode Options}
 */
export const remove = (options: Options = {}) => {
  const { CODEBASE_ANALYSIS } = getFile();
  const machines = selectMachineNames(options.machines);
  const result = _remove(CODEBASE_ANALYSIS, JSON_PATH, ...machines);

  if (!result || machines.length === 0) return result;

  const matches = (key: string) =>
    machines.some(name => key === name || key.startsWith(`${name}/`));

  for (let round = 0; round < 10; round++) {
    pruneMissing();
    const remaining = trackedFiles().filter(matches);
    if (remaining.length === 0) return result;

    let removed = 0;
    for (const key of remaining) {
      const before = trackedFiles().length;
      _remove(CODEBASE_ANALYSIS, JSON_PATH, key);
      pruneMissing();
      if (trackedFiles().length < before) removed += 1;
    }

    if (removed === 0) return result;
  }
  /* v8 ignore start -- @preserve */
  return result;
  /* v8 ignore stop -- @preserve */
};
