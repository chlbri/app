import { defineConfig } from 'vite-plus';

export default defineConfig(() => ({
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
