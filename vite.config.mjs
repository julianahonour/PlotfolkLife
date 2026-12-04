import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  build: {
    outDir: 'dist/client',
    rollupOptions: { input: { splash: resolve('index.html'), game: resolve('game.html') } },
  },
  server: { proxy: { '/api': 'http://127.0.0.1:4173' } },
});
