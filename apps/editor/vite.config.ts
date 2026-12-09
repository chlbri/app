import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite-plus';

export default defineConfig({ server: { port: 3013 }, plugins: [tailwindcss()] });
