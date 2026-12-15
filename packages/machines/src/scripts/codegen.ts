import { generate } from '@bemedev/codebase';

/**
 * Generates the machines codebase analysis from `src/machines`.
 *
 * Keys in `.codebase.json` are relative to `src/machines`, so `quiz/index`
 * maps directly to the `quiz` machine folder.
 */
generate({
  src: 'src/machines',
  output: '.codebase.json',
  excludes: ['src/machines/**/*.test-d.ts'],
});
