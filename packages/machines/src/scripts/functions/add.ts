import { cpSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { GEN_FILE, TARGET_DIR } from '../constants';
import { type MachineEntry, entries, isIgnored, machinesRoot } from '../helpers';

/**
 * Options accepted by the `add` helper to copy machines into a project.
 */
export type AddOptions = {
  /** Machine folder basenames to copy. When omitted, every machine is copied. */
  machines?: string | string[];

  /** Target project root. Defaults to `process.cwd()`. */
  cwd?: string;

  /** Overwrite machines already present in the target project. */
  force?: boolean;
};

/**
 * One machine copied into the target project.
 */
export type AddResult = {
  /** Canonical name of the copied machine. */
  name: string;

  /** Absolute path of the machine inside the package. */
  source: string;

  /** Absolute path of the copied machine inside the target project. */
  destination: string;
};

/**
 * Normalizes an optional string-or-array option to an array.
 *
 * @param value - Requested machine names, either a single name or a list.
 *
 * @returns The requested names as an array.
 */
function toArray(value: string | string[] | undefined): string[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

/**
 * Finds one available machine by its folder basename.
 *
 * @param available - Machines discovered in the package.
 * @param name - Requested machine folder basename.
 *
 * @returns The matching machine entry, or `undefined` when none matches.
 */
function findEntry(
  available: MachineEntry[],
  name: string,
): MachineEntry | undefined {
  return available.find(entry => entry.name === name);
}

/**
 * Copies one or more machine sources from the package into a consumer project.
 *
 * Machines are requested by the basename of their folder only. Each machine
 * folder is placed under `<cwd>/src/machines/<basename>`. Test files and
 * declarations are skipped. The package `app.gen.ts` declaration is copied into
 * `<cwd>/src/machines` on the first call only; when the target file already
 * exists it is left untouched, even with `force`. The copied machine depends
 * only on `@bemedev/app` and `@bemedev/app-options`, so the target project
 * does not need `@bemedev/machines` as a dependency.
 *
 * @param options - Copy options such as machine basenames, target root and force.
 *
 * @returns The list of machines copied to the target project.
 */
export function add(options: AddOptions = {}): AddResult[] {
  const { cwd = process.cwd(), force = false } = options;
  const available = entries();
  const requested = toArray(options.machines);
  const names = requested.length ? requested : available.map(entry => entry.name);

  if (names.length === 0) {
    console.log('No machines found in the package.');
    return [];
  }

  const selected = names.map(name => {
    const entry = findEntry(available, name);

    if (!entry) {
      const known = available.map(item => item.name).join(', ');
      throw new Error(
        `Unknown machine "${name}". Available machines: ${known || '(none)'}.`,
      );
    }

    return entry;
  });

  const targetRoot = resolve(cwd, TARGET_DIR);
  const results: AddResult[] = [];

  const genSource = join(machinesRoot(), GEN_FILE);
  const genDestination = join(targetRoot, GEN_FILE);

  if (existsSync(genSource) && !existsSync(genDestination)) {
    mkdirSync(dirname(genDestination), { recursive: true });
    cpSync(genSource, genDestination);
    console.log(`${GEN_FILE} => ${genDestination}`);
  }

  for (const entry of selected) {
    const destination = join(targetRoot, entry.name);

    if (!force && existsSync(destination)) {
      throw new Error(
        `Machine "${entry.name}" already exists at "${destination}". Use --force to overwrite it.`,
      );
    }

    mkdirSync(dirname(destination), { recursive: true });
    cpSync(entry.folder, destination, {
      recursive: true,
      force: true,
      filter: path => !isIgnored(path),
    });

    console.log(`${entry.name} => ${destination}`);
    results.push({ name: entry.name, source: entry.folder, destination });
  }

  return results;
}
