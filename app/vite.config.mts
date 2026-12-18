import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// The renderer (React UI). Electron's main and preload are compiled separately with tsc.
export default defineConfig({
  root: 'src/renderer',
  base: './',
  plugins: [react()],
  build: { outDir: '../../dist/renderer', emptyOutDir: true },
  server: { port: 5199, strictPort: true },
});
