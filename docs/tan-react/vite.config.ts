import { fileURLToPath } from 'node:url';

import contentCollections from '@content-collections/vite';
import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig, lazyPlugins } from 'vite-plus';

const src = fileURLToPath(new URL('./src', import.meta.url));

const config = defineConfig({
  server: { port: 3012 },
  resolve: {
    tsconfigPaths: true,
    // Vitest's Vite does not resolve `#` tsconfig aliases on its own.
    alias: {
      '#/': `${src}/`,
      '#locale': `${src}/ui/components/locale.tsx`,
      '#types': `${src}/ui/components/types.ts`,
    },
    dedupe: ['react', 'react-dom'],
  },
  fmt: { ignorePatterns: ['**/*.gen.ts'] },
  ssr: { noExternal: ['@bemedev/app', '@bemedev/app-reactjs', '@bemedev/machines'] },

  plugins: lazyPlugins(() => {
    const isTest = process.env.NODE_ENV === 'test';

    return [
      contentCollections({}),
      devtools(),
      tailwindcss(),
      // TanStack Start enumerates every env var during config resolution, so
      // CI-only vars like ACTIONS_ORCHESTRATION_ID invalidate the task cache.
      ...(isTest
        ? []
        : [tanstackStart({ router: { routeFileIgnorePrefix: '-' } }), nitro()]),
      viteReact(),
    ];
  }),

  test: {
    name: 'docs',
    bail: 100,
    maxConcurrency: 100,
    environment: 'jsdom',
    env: { NODE_ENV: 'test', RTL_SKIP_AUTO_CLEANUP: 'true' },
    testTimeout: 30000,
    clearMocks: false,
    globals: true,
    typecheck: { enabled: true, ignoreSourceErrors: true },
  },
});

export default config;
