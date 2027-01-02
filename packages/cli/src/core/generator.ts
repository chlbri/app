import { existsSync, readFileSync, unlinkSync } from 'fs';
import { rename, writeFile } from 'fs/promises';
import { relative, resolve } from 'node:path';

import fg from 'fast-glob';
import { Project } from 'ts-morph';

import { parseTree } from '../utils/parseTree';
import {
  CONTRACT_LIB,
  DEFAULT_EXCLUDES,
  DEFAULT_OUTPUT,
  LIB,
  MACHINE_GLOB,
} from './constants';
import {
  emitRegisterEntry,
  extractMachineInfo,
  parseGeneratedEntries,
} from './helpers';

/**
 * Generate machine and contract type declarations.
 *
 * `*.machine.ts` and `*.fsm.ts` files are discovered, their types are emitted
 * into the `@bemedev/app-contract` register, and the result is written to
 * `app.gen.ts`. Both `createMachine` and `createContract` calls are extracted
 * by the same pass, because contracts are now incorporated inside
 * `@bemedev/app` and share a single registry.
 *
 * Main entry point for CLI commands. Orchestrates the entire 4-phase generation pipeline:
 * 1. **Discovery**: Find all machine files matching the glob pattern
 * 2. **Extraction**: Use ts-morph to parse and extract config + typings from each file
 * 3. **Analysis**: Delegate to function {@linkcode parseTree} for symbol set extraction
 * 4. **Emission**: Generate TypeScript type definitions inlined into the output file
 *
 * The resulting file is a single module declaration augmenting
 * `'@bemedev/app-contract'`:
 * ```typescript
 * declare module '@bemedev/app-contract' {
 *   interface Register {
 *     'machine-name': { paths: {...}, events, options, pContext?, tags? }
 *     // ... one entry per machine, sorted alphabetically
 *   }
 * }
 * export {};
 * ```
 *
 * Key features:
 * - **Hermetic**: No runtime imports or side effects
 * - **Deterministic**: Entries sorted alphabetically for stable diffs
 * - **Type-safe**: All string options become exact literal unions
 * - **Timestamped**: Output marked with generation time for tracking
 *
 * @param options - Configuration object.
 * @param options.excludes - Glob patterns to exclude (e.g., `['node_modules', 'dist']`).
 * @param options.cwd - Working directory path.
 * @param options.dryRun - Optional flag. If `true`, outputs content to stdout without writing to file.
 *
 * @returns Generated file lines when `options.dryRun` is enabled, otherwise
 * `void` once the output file is written.
 *
 * @example
 * ```ts
 * // One-time generation
 * await generator({ excludes: [], cwd: process.cwd() });
 * ```
 *
 * @example
 * ```ts
 * // Dry-run for inspection
 * await generator({ excludes: [], cwd: process.cwd(), dryRun: true });
 * ```
 *
 * @example
 * ```ts
 * // With custom excludes
 * await generator({
 *   excludes: ['node_modules', 'dist', 'temp'],
 *   cwd: '/path/to/project'
 * });
 * ```
 *
 * @see {@linkcode extractMachineInfo}, {@linkcode emitRegisterEntry}
 */
export const generator = async (options: {
  excludes: string[];
  cwd: string;
  dryRun?: boolean;
}) => {
  console.warn(
    `[app] Starting generation with options: ${JSON.stringify(options.excludes)}`,
  );
  const EXCLUDES = options.excludes.filter(Boolean);
  const cwd = options.cwd;
  const outputPath = resolve(cwd, DEFAULT_OUTPUT);

  const files = await fg.async(MACHINE_GLOB, {
    cwd,
    ignore: [...EXCLUDES, ...DEFAULT_EXCLUDES],
    dot: true,
    absolute: true,
  });

  if (files.length === 0) {
    if (existsSync(outputPath)) {
      unlinkSync(outputPath);
      console.log(
        `[app] Removed ${relative(cwd, outputPath)} because no machine files were found.`,
      );
    } else console.log('[app] No machine files found.');

    return;
  }

  /** Create a single ts-morph Project for all files */
  const project = new Project({
    tsConfigFilePath: resolve(process.cwd(), 'tsconfig.json'),
    skipAddingFilesFromTsConfig: true,
  });

  /**
   * Files can be removed between discovery and parsing (watch mode deletions,
   * git checkouts), so only keep the ones ts-morph could actually read.
   */
  const sources = files.filter(f => project.addSourceFileAtPathIfExists(f));

  const entries: string[] = [];
  const names = new Set<string>();
  const previous = existsSync(outputPath)
    ? parseGeneratedEntries(readFileSync(outputPath, 'utf-8'))
    : {};

  // #region TS morph work
  /* v8 ignore start -- @preserve */
  for (const f of sources.sort()) {
    const info = extractMachineInfo(f, project, previous);
    if (!info) {
      console.warn(`[app] Skipping: ${relative(cwd, f)}`);
      continue;
    }
    if (names.has(info.name)) {
      console.warn(
        `[app] Warning: Duplicate machine name '${info.name}' found in ${relative(cwd, f)}. Skipping this file.`,
      );
      continue;
    }
    names.add(info.name);

    const tree = parseTree(info.config);
    entries.push(emitRegisterEntry(info.name, tree, info));
  }

  if (entries.length === 0) {
    if (existsSync(outputPath)) {
      unlinkSync(outputPath);
      console.log(
        `[app] Removed ${relative(cwd, outputPath)} because no valid machine entries were generated.`,
      );
    } else {
      console.log('[app] No valid machine entries were found.');
    }
    return;
  }
  /* v8 ignore stop -- @preserve */
  // #endregion

  /** Emit the generated file */
  const contentArray = [
    `/**`,
    ` * This file is auto-generated by the ${LIB} CLI.`,
    ` * Do not edit manually. Re-run \`app generate\` or restart \`app watch\`.`,
    ` *`,
    ` */`,
    ``,
    `declare module '${CONTRACT_LIB}' {`,
    `  interface Register {`,
    entries.join('\n\n'),
    ``,
    `  }`,
    `}`,
    ``,
    `export {};`,
  ];
  const content = contentArray.join('\n');

  /* v8 ignore else -- @preserve */
  if (options.dryRun) {
    process.stdout.write(content);
    return contentArray;
  }

  /* v8 ignore start -- @preserve */
  const temporaryPath = `${outputPath}.${process.pid}.tmp`;
  return writeFile(temporaryPath, content, 'utf-8')
    .then(() => rename(temporaryPath, outputPath))
    .then(() => {
      console.log(
        `[app] Written: ${relative(cwd, outputPath)} (${entries.length} machines)`,
      );
    });
  /* v8 ignore stop -- @preserve */
};
