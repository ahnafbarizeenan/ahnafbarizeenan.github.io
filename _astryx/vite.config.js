import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  base: '/astryx/',
  plugins: [react()],
  build: {
    outDir: '../astryx',
    emptyOutDir: true,
    modulePreload: {polyfill: false},
    rollupOptions: {
      input: 'src/main.js',
      output: {entryFileNames: 'site.js', chunkFileNames: '[name]-[hash].js', assetFileNames: '[name]-[hash][extname]'},
    },
  },
});
