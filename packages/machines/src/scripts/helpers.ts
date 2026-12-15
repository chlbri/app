import { CodeAnalysisFileSchema } from '@bemedev/codebase';
import { parse } from 'valibot';

import code from '../../.codebase.json';

/**
 * Normalizes an optional string-or-array value to an array.
 *
 * @param value - Requested value, either a single item or a list.
 *
 * @returns The requested values as an array.
 *
 * @see -- type {@linkcode Options}
 */
export function toArray<T>(value?: T | T[]): T[] {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

/**
 * Validates the statically imported `.codebase.json` payload against
 * {@linkcode CodeAnalysisFileSchema}.
 *
 * @returns The validated code analysis file, including `CODEBASE_ANALYSIS` and
 * its optional `STATS`.
 *
 * @see {@linkcode getCodebase}
 */
export function getFile() {
  return parse(CodeAnalysisFileSchema, code);
}

/**
 * Extracts the codebase analysis record from the validated code analysis file.
 *
 * @returns The analysis record keyed by relative file path.
 *
 * @see {@linkcode getFile}
 */
export function getCodebase() {
  return getFile().CODEBASE_ANALYSIS;
}

/**
 * Lists the machine folder basenames present in the codebase analysis.
 *
 * A machine is the first path segment of an analysed file key that contains a
 * slash, such as `quiz/index` or `quiz/quiz.fsm`. Top-level files such as
 * `app.gen` are ignored.
 *
 * @returns The available machine names, sorted alphabetically.
 */
export function machineNames(): string[] {
  const names = new Set<string>();

  for (const key of Object.keys(getCodebase())) {
    if (!key.includes('/')) continue;
    names.add(key.split('/')[0]);
  }

  return [...names].sort((left, right) => left.localeCompare(right));
}
