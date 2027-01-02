import { defineConfig as pack } from '@bemedev/dev-utils/pack';
import { defineConfig } from 'vite-plus';

/**
 * Building the `pack` block reads the tsconfig of `process.cwd()` and walks
 * every directory under it. Vitest loads this config from the workspace root
 * for every run, which scans the whole package for nothing: tests never read
 * `pack`. So it is only built outside the test mode.
 */
const buildPack = () =>
  pack.bemedev({
    clean: true,
    dts: { generator: 'tsgo' },
    externals: [
      '@bemedev/app',
      '@bemedev/app-options',
      '@bemedev/codebase',
      'cmd-ts',
      'valibot',
    ],
  });

export default defineConfig(({ mode }) => ({
  ...(mode !== 'test' && { pack: buildPack() }),

  resolve: { tsconfigPaths: true },

  test: {
    bail: 100,
    maxConcurrency: 100,
    environment: 'node',
    passWithNoTests: true,
    testTimeout: 30000,
    env: { NODE_ENV: 'test' },
    globals: true,
    clearMocks: false,
    name: 'machines',
    typecheck: { enabled: true, ignoreSourceErrors: true },
    // Inline dev-utils: it nests its own vitest copy, breaking test collection
    server: { deps: { inline: ['@bemedev/dev-utils'] } },
  },

  run: {
    tasks: {
      pack: {
        command: 'vp pack',
        dependsOn: ['codegen'],

        cache: {
          input: [
            'src/**',
            'package.json',
            'tsconfig.json',
            'vite.config.ts',
            '!**/*.test.ts',
            '!**/*.test-d.ts',
            '!**/*.gen.ts',
            '!**/.DS_Store',
          ],

          output: ['lib/**', '!**/.DS_Store'],
        },
      },

      codegen: {
        command: 'vpx ./src/scripts/codegen.ts',
        dependsOn: ['@bemedev/app-cli#pretest'],
        cache: {
          input: ['src/**', '!**/*.test.ts', '!**/*.test-d.ts', '!**/.DS_Store'],
          output: ['.codebase.json'],
        },
      },
    },
  },
}));
