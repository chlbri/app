import { defineConfig as pack } from '@bemedev/dev-utils/pack';
import { defineConfig } from 'vite-plus';

/**
 * Building the `pack` block reads the tsconfig of `process.cwd()` and walks
 * every directory under it. Vitest loads this config from the workspace root
 * for every run, which scans the whole monorepo (~20s) for nothing: tests
 * never read `pack`. So it is only built outside the test mode.
 */
const buildPack = () =>
  pack.bemedev({
    clean: true,
    dts: { generator: 'tsgo' },
    externals: [
      '@bemedev/app-contract',
      '@bemedev/better-promise',
      '@bemedev/boolean-recursive',
      '@bemedev/decompose',
    ],
  });

export default defineConfig(({ mode }) => ({
  ...(mode !== 'test' && { pack: buildPack() }),
  run: {
    tasks: {
      pack: {
        command: 'vp pack',
        cache: {
          input: [
            'src/**',
            'package.json',
            'tsconfig.json',
            'vite.config.ts',
            '!**/*.gen.ts',
          ],
          output: ['lib/**', '!**/.DS_Store'],
        },
      },
    },
  },
}));
