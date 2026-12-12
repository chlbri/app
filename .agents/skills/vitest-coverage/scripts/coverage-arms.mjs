#!/usr/bin/env node
/**
 * Print exact uncovered statements, functions, and branch arms from a Vitest
 * (istanbul-format) coverage report.
 *
 * Usage:
 *   node coverage-arms.mjs [coverage-final.json] [path-filter]
 *
 * Examples:
 *   node coverage-arms.mjs .coverage/coverage-final.json
 *   node coverage-arms.mjs .coverage-probe/coverage-final.json /src/
 *   node coverage-arms.mjs .coverage/coverage-final.json packages/my-lib/src
 *
 * Defaults:
 *   coverage-final.json path -> .coverage/coverage-final.json
 *   path filter               -> /src/
 *
 * The output is intentionally plain text so it is easy to read and diff.
 */

import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const reportPath = resolve(process.argv[2] ?? '.coverage/coverage-final.json');
const pathFilter = process.argv[3] ?? '/src/';

if (!existsSync(reportPath)) {
  console.error(`Coverage report not found: ${reportPath}`);
  console.error('Run coverage with the `json` reporter first.');
  process.exit(1);
}

const coverage = JSON.parse(readFileSync(reportPath, 'utf8'));
const files = Object.entries(coverage).filter(([file]) => file.includes(pathFilter));

if (files.length === 0) {
  console.error(`No files matched the filter ${JSON.stringify(pathFilter)}.`);
  console.error('Try a broader filter, e.g. "src" or "/".');
  process.exit(1);
}

const lineOf = entry => entry?.start?.line ?? '?';
const locOf = loc =>
  `${lineOf(loc)}:${loc?.start?.column ?? 0}-${loc?.end?.line ?? '?'}:${loc?.end?.column ?? 0}`;
const uniqSorted = arr => [...new Set(arr)].sort((a, b) => a - b);

let totalStatements = 0;
let totalFunctions = 0;
let totalBranches = 0;

for (const [file, data] of files) {
  const statements = Object.entries(data.s ?? {})
    .filter(([, count]) => count === 0)
    .map(([id]) => lineOf(data.statementMap?.[id]));

  const functions = Object.entries(data.f ?? {})
    .filter(([, count]) => count === 0)
    .map(([id]) => {
      const meta = data.fnMap?.[id] ?? {};
      return `${meta.name ?? '<anonymous>'}@${lineOf(meta.loc ?? meta.decl)}`;
    });

  const branches = Object.entries(data.b ?? {})
    .filter(([, counts]) => counts.some(count => count === 0))
    .map(([id, counts]) => {
      const meta = data.branchMap?.[id] ?? {};
      const arms = (meta.locations ?? []).map((loc, index) => ({
        loc: locOf(loc),
        count: counts[index],
      }));
      return {
        type: meta.type ?? 'branch',
        line: lineOf(meta.loc ?? arms[0]?.loc),
        counts,
        arms,
      };
    });

  if (statements.length === 0 && functions.length === 0 && branches.length === 0) {
    continue;
  }

  totalStatements += statements.length;
  totalFunctions += functions.length;
  totalBranches += branches.length;

  console.log(`\n=== ${file}`);
  if (statements.length) {
    console.log(`  statements: ${uniqSorted(statements).join(', ')}`);
  }
  if (functions.length) {
    console.log(`  functions : ${functions.join(', ')}`);
  }
  for (const branch of branches) {
    console.log(
      `  branch    : ${branch.type} @ ${branch.line} counts=${JSON.stringify(branch.counts)}`,
    );
    const zeroArms = branch.arms.filter(arm => arm.count === 0);
    for (const arm of zeroArms) {
      console.log(`      zero arm -> ${arm.loc}`);
    }
  }
}

console.log('\n--- summary ---');
console.log(
  `files=${files.length} statements=${totalStatements} functions=${totalFunctions} branches=${totalBranches}`,
);
if (totalStatements + totalFunctions + totalBranches === 0) {
  console.log('No uncovered statements, functions, or branch arms found. 🎉');
}
