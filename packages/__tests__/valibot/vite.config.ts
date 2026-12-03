import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vite-plus';

const machinesDir = (name: string) =>
  fileURLToPath(new URL(`../${name}/src`, import.meta.url));

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
    alias: {
      '#machines/helpers': machinesDir('helpers'),
      '#machines/sync': machinesDir('sync'),
      '#machines/async': machinesDir('async'),
    },
  },

  test: {
    bail: 100,
    maxConcurrency: 100,
    typecheck: { enabled: true, ignoreSourceErrors: true },
    allowOnly: true,
    environment: 'node',
    env: { NODE_ENV: 'test' },
    globals: true,
    logHeapUsage: false,
    clearMocks: false,
    name: 'valibot',
    // Inline dev-utils: it nests its own vitest copy, breaking test collection
    server: { deps: { inline: ['@bemedev/dev-utils'] } },
  },

  run: {
    tasks: {
      'generate:lib': {
        dependsOn: ['@bemedev/app-cli#pretest'],
        command: 'vpx app-cli generate -c ./src',
        cache: { input: ['src/**', '!src/app.gen.ts'], output: ['src/app.gen.ts'] },
      },
    },
  },
});
