import { existsSync, readFileSync } from 'fs';
import { readFile, writeFile } from 'fs/promises';
import { basename, dirname, resolve } from 'path';

import { CONTRACT_LIB, LIB } from '../constants';

/** Manifest fields that can declare a dependency on `@bemedev/app`. */
const DEPENDENCY_FIELDS = [
  'dependencies',
  'devDependencies',
  'peerDependencies',
] as const;

/**
 * Resolves the nearest `package.json` starting from `cwd`.
 *
 * Only the package that owns the file is considered: the walk stops at the
 * first `package.json` and never inspects the monorepo root, so a hoisted
 * `@bemedev/app` in the workspace cannot leak into the decision.
 *
 * @param cwd - Directory to start from.
 *
 * @returns Parsed nearest `package.json`, or `undefined` when none exists.
 */
const nearestPackage = (cwd: string) => {
  let current = resolve(cwd);

  for (;;) {
    const manifest = resolve(current, 'package.json');
    if (existsSync(manifest)) {
      try {
        return JSON.parse(readFileSync(manifest, 'utf8'));
      } catch {
        return undefined;
      }
    }

    const parent = dirname(current);
    if (parent === current) return undefined;
    current = parent;
  }
};

/**
 * Checks whether `@bemedev/app` is installed in the package owning `cwd`.
 *
 * @param cwd - Directory inside the package to inspect.
 *
 * @returns `true` when the nearest `package.json` declares `@bemedev/app`.
 */
export const hasAppInstalled = (cwd = process.cwd()) => {
  const manifest = nearestPackage(cwd);
  if (!manifest) return false;

  return DEPENDENCY_FIELDS.some(field => {
    const dependencies = manifest[field];
    return (
      dependencies != null && typeof dependencies === 'object' && LIB in dependencies
    );
  });
};

/**
 * Checks whether a given file path is a machine file (`.machine.ts` or
 * `.fsm.ts`).
 *
 * @param filePath - File path string.
 *
 * @returns `true` if machine file, otherwise `false`.
 */
const isMachineFile = (filePath: string) =>
  filePath.endsWith('.machine.ts') || filePath.endsWith('.fsm.ts');

/**
 * Extracts default machine name from file path basename.
 *
 * @param filePath - File path string.
 *
 * @returns Extracted machine name string.
 */
const getMachineName = (filePath: string) => {
  const filename = basename(filePath);
  return filename.replace(/\.machine\.ts$|\.fsm\.ts$/i, '') || 'machine';
};

/**
 * Produces default starter code content for a machine file.
 *
 * When `@bemedev/app` is installed in the current package, the file is
 * scaffolded with `createMachine`. Otherwise it is scaffolded with
 * `createContract`, which only requires `@bemedev/app-contract`.
 *
 * @param filePath - Target machine file path.
 * @param cwd - Directory of the owning package (defaults to `process.cwd()`).
 *
 * @returns Starter TypeScript code string.
 */
export const produceStarterContent = (filePath: string, cwd = process.cwd()) => {
  const name = getMachineName(filePath);

  if (hasAppInstalled(cwd)) {
    return `import { createMachine } from '${LIB}';

export default createMachine('${name}', { initial: 'idle', states: { idle: {} } })
`;
  }

  return `import { createContract } from '${CONTRACT_LIB}';

export default createContract('${name}', { initial: 'idle', states: { idle: {} } })
`;
};

/**
 * Creates starter file content if the specified machine file is newly created and empty.
 *
 * @param filePath - Target machine file path.
 * @param cwd - Working directory of the package (defaults to `process.cwd()`).
 */
export const createStarter = async (filePath: string, cwd = process.cwd()) => {
  if (!isMachineFile(filePath)) return;
  const absolutePath = resolve(cwd, filePath);
  let existing = '';

  try {
    existing = await readFile(absolutePath, 'utf8');
  } catch (err: any) {
    if (err?.code !== 'ENOENT') {
      console.error(`Failed to inspect created file ${filePath}:`, err);
    }

    return;
  }

  if (existing.trim().length > 0) return;
  const defaultContent = produceStarterContent(filePath, cwd);
  await writeFile(absolutePath, defaultContent, 'utf8');
  console.log(`Created starter machine file: ${filePath}`);
};
