import { existsSync, readdirSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { GENERATED_FILE, SOURCE_DIR, TEST_FILE } from './constants';

/**
 * One machine entry discovered under `src/machines` of the package.
 */
export type MachineEntry = {
  /** Basename of the folder-machine used on the command line. */
  name: string;

  /** Absolute path of the folder `index.ts` entry file. */
  path: string;

  /** Absolute path of the folder-machine. */
  folder: string;
};

/**
 * Resolves the package root from the location of this module.
 *
 * The helper lives in `src/scripts` or `lib/scripts` depending on whether the
 * package is run from source or from its build output, so two parent segments
 * always reach the package root.
 *
 * @returns The absolute path of the `@bemedev/machines` package root.
 */
export function packageRoot(): string {
  const directory = dirname(fileURLToPath(import.meta.url));
  return resolve(directory, '../..');
}

/**
 * Resolves the folder holding the source machines shipped with the package.
 *
 * @returns The absolute path of the source `src/machines` folder.
 */
export function machinesRoot(): string {
  return join(packageRoot(), SOURCE_DIR);
}

/**
 * Checks whether a file should be skipped when copying a machine.
 *
 * Generated files, TypeScript declarations, test files and OS metadata are
 * excluded so the copied machine stays a clean, runnable source module.
 *
 * @param path - Absolute or relative path of the file being considered.
 *
 * @returns `true` when the file must be skipped, `false` otherwise.
 */
export function isIgnored(path: string): boolean {
  const name = basename(path);
  if (name === '.DS_Store') return true;
  if (TEST_FILE.test(name)) return true;
  return GENERATED_FILE.test(name);
}

/**
 * Lists the machine entries available under `src/machines`.
 *
 * A machine is a folder inside `src/machines` that exposes an `index.ts` entry
 * file, such as `quiz/index.ts`. The machine name is the plain basename of that
 * folder; top-level files and folders without an `index.ts` are ignored.
 *
 * @returns The available machines sorted by name, or an empty array when the
 * source folder does not exist.
 */
export function entries(): MachineEntry[] {
  const root = machinesRoot();
  if (!existsSync(root)) return [];

  return readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && !entry.name.startsWith('.'))
    .map(entry => {
      const folder = join(root, entry.name);

      return { name: entry.name, path: join(folder, 'index.ts'), folder };
    })
    .filter(entry => existsSync(entry.path))
    .sort((left, right) => left.name.localeCompare(right.name));
}
